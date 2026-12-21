"use client";

import React, { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { CalculatorForm } from "@/components/CalculatorForm";
import { MetricsDisplay } from "@/components/MetricsDisplay";
import { AmbientBackground } from "@/components/AmbientBackground";
import {
  UserProfile,
  SexoBiologico,
  NivelActividad,
  ObjetivoCalorico,
  MetodoTMB,
  CalculationReport,
} from "@/lib/types";
import { generateReport } from "@/lib/calculator";
import { useTheme } from "@/lib/useTheme";
import { ChevronDown } from "lucide-react";

const PROFILE_STORAGE_KEY = "bodyindex_profile";

const VALID_SEXOS: SexoBiologico[] = ["masculino", "femenino"];
const VALID_ACTIVIDADES: NivelActividad[] = [
  "sedentario",
  "ligero",
  "moderado",
  "fuerte",
  "muy_fuerte",
];
const VALID_OBJETIVOS: ObjetivoCalorico[] = [
  "deficit_agresivo",
  "deficit_moderado",
  "mantenimiento",
  "superavit_ligero",
  "superavit_volumen",
];
const VALID_METODOS: MetodoTMB[] = [
  "auto",
  "mifflin_st_jeor",
  "katch_mc_ardle",
  "oxford_henry",
];

function loadSavedProfile(): Partial<UserProfile> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;

    const clean: Partial<UserProfile> = {};

    if (typeof parsed.edad === "number" && Number.isFinite(parsed.edad) && parsed.edad >= 14 && parsed.edad <= 95) {
      clean.edad = Math.round(parsed.edad);
    }
    if (typeof parsed.peso_kg === "number" && Number.isFinite(parsed.peso_kg) && parsed.peso_kg >= 30 && parsed.peso_kg <= 250) {
      clean.peso_kg = Number(parsed.peso_kg.toFixed(1));
    }
    if (typeof parsed.estatura_m === "number" && Number.isFinite(parsed.estatura_m) && parsed.estatura_m >= 1.3 && parsed.estatura_m <= 2.3) {
      clean.estatura_m = Number(parsed.estatura_m.toFixed(2));
    }
    if (typeof parsed.sexo === "string" && VALID_SEXOS.includes(parsed.sexo as SexoBiologico)) {
      clean.sexo = parsed.sexo as SexoBiologico;
    }
    if (typeof parsed.nivel_actividad === "string" && VALID_ACTIVIDADES.includes(parsed.nivel_actividad as NivelActividad)) {
      clean.nivel_actividad = parsed.nivel_actividad as NivelActividad;
    }
    if (typeof parsed.objetivo === "string" && VALID_OBJETIVOS.includes(parsed.objetivo as ObjetivoCalorico)) {
      clean.objetivo = parsed.objetivo as ObjetivoCalorico;
    }
    if (
      typeof parsed.cintura_cm === "number" &&
      Number.isFinite(parsed.cintura_cm) &&
      parsed.cintura_cm >= 50 &&
      parsed.cintura_cm <= 160
    ) {
      clean.cintura_cm = Math.round(parsed.cintura_cm);
    }
    if (
      typeof parsed.porcentaje_grasa === "number" &&
      Number.isFinite(parsed.porcentaje_grasa) &&
      parsed.porcentaje_grasa >= 4 &&
      parsed.porcentaje_grasa <= 55
    ) {
      clean.porcentaje_grasa = Number(parsed.porcentaje_grasa.toFixed(1));
    }
    if (
      typeof parsed.metodo_tmb_preferido === "string" &&
      VALID_METODOS.includes(parsed.metodo_tmb_preferido as MetodoTMB)
    ) {
      clean.metodo_tmb_preferido = parsed.metodo_tmb_preferido as MetodoTMB;
    }

    return Object.keys(clean).length > 0 ? clean : null;
  } catch {
    return null;
  }
}

const ACTIVITY_LABELS: Record<NivelActividad, string> = {
  sedentario: "Sedentario",
  ligero: "Ligero",
  moderado: "Moderado",
  fuerte: "Activo",
  muy_fuerte: "Atleta",
};

export default function CalculadoraPage() {
  const { theme, toggleTheme } = useTheme();
  const [showReferences, setShowReferences] = useState(false);
  const [hasCalculated, setHasCalculated] = useState(false);
  const [hasEverCalculated, setHasEverCalculated] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const switchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  const switchView = (action: () => void) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      action();
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
    }

    setIsSwitching(true);
    switchTimerRef.current = window.setTimeout(() => {
      action();
      setIsSwitching(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      switchTimerRef.current = null;
    }, 180);
  };

  const handleShowResults = () => {
    switchView(() => {
      setHasCalculated(true);
      setHasEverCalculated(true);
    });
  };

  const handleEditData = () => {
    switchView(() => {
      setHasCalculated(false);
      setStep(1);
    });
  };

  const handleReset = () => {
    switchView(() => {
      setHasCalculated(false);
      setHasEverCalculated(false);
      setStep(1);
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", window.location.pathname);
      }
    });
  };

  const [profile, setProfile] = useState<UserProfile>({
    edad: 26,
    peso_kg: 74.0,
    estatura_m: 1.76,
    sexo: "masculino",
    nivel_actividad: "moderado",
    objetivo: "deficit_moderado",
    cintura_cm: undefined,
    porcentaje_grasa: undefined,
    metodo_tmb_preferido: "auto",
  });

  // Leer parámetros de la URL para enlaces directos compartibles
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const updates: Partial<UserProfile> = {};

    if (params.get("peso")) updates.peso_kg = Number(params.get("peso"));
    if (params.get("estatura")) updates.estatura_m = Number(params.get("estatura"));
    if (params.get("edad")) updates.edad = Number(params.get("edad"));
    if (params.get("sexo")) updates.sexo = params.get("sexo") as SexoBiologico;
    if (params.get("act")) updates.nivel_actividad = params.get("act") as NivelActividad;
    if (params.get("obj")) updates.objetivo = params.get("obj") as ObjetivoCalorico;
    if (params.get("cintura")) updates.cintura_cm = Number(params.get("cintura"));
    if (params.get("grasa")) updates.porcentaje_grasa = Number(params.get("grasa"));
    if (params.get("metodo")) updates.metodo_tmb_preferido = params.get("metodo") as MetodoTMB;

    if (Object.keys(updates).length > 0) {
      setProfile((prev) => ({ ...prev, ...updates }));
      setHasCalculated(true);
      setHasEverCalculated(true);
      setStep(3);
      return;
    }

    const saved = loadSavedProfile();
    if (saved) {
      setProfile((prev) => ({ ...prev, ...saved }));
    }
  }, []);

  // Guardar solo los datos del perfil en localStorage (sin persistir paso ni resultados)
  const handleProfileChange = (newProfile: UserProfile) => {
    setProfile(newProfile);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(newProfile));
      } catch {
        // Ignorar si localStorage no está disponible
      }
    }
  };

  // Cálculo local inmediato + sincronización con el motor Python (FastAPI / src.core)
  const [report, setReport] = useState<CalculationReport>(() => generateReport(profile));

  useEffect(() => {
    setReport(generateReport(profile));

    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/v1/analisis-completo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profile),
        });
        if (res.ok && active) {
          const data = await res.json();
          setReport(data);
        }
      } catch {
        // Mantiene el cálculo local inmediato si el backend no está disponible
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [profile]);

  return (
    <div className="relative isolate min-h-screen w-full overflow-x-hidden bg-[#f9fafb] dark:bg-[#09090b] text-zinc-900 dark:text-[#f4f4f5] flex flex-col justify-between">
      <AmbientBackground variant="calculator" emphasized={hasCalculated} />

      <div className="relative z-10 flex flex-col flex-1 animate-soft-enter">
        <Header theme={theme} onToggleTheme={toggleTheme} logoHref="/" />

        <main className="w-full mx-auto px-4 sm:px-10 py-6 sm:py-12 flex flex-col justify-center flex-1">
          <div
            className={`w-full mx-auto transition-all duration-200 ease-out ${
              isSwitching
                ? "opacity-0 translate-y-2 scale-[0.99]"
                : "opacity-100 translate-y-0 scale-100"
            } ${hasCalculated ? "max-w-4xl" : "max-w-xl"}`}
          >
            {!hasCalculated ? (
              <CalculatorForm
                profile={profile}
                onChange={handleProfileChange}
                step={step}
                onStepChange={setStep}
                hasCalculated={hasCalculated}
                canReturnToResults={hasEverCalculated}
                onShowResults={handleShowResults}
                onReset={handleReset}
              />
            ) : (
              <div id="resultados">
                <MetricsDisplay
                  report={report}
                  profileSummary={`${
                    profile.sexo === "masculino" ? "Masculino" : "Femenino"
                  } · ${profile.edad} años · ${profile.peso_kg} kg · ${Math.round(
                    profile.estatura_m * 100
                  )} cm · ${ACTIVITY_LABELS[profile.nivel_actividad]}`}
                  onEdit={handleEditData}
                  onReset={handleReset}
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Pie de página limpio + referencias científicas con despliegue simple */}
      <footer className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-10 pt-6 pb-8">
        {showReferences && (
          <div className="animate-soft-enter mb-4 p-4 sm:p-5 rounded-[14px] bg-white/95 dark:bg-[#121214]/90 backdrop-blur-[2px] border border-zinc-200/70 dark:border-zinc-800/70 space-y-2.5 text-xs text-zinc-600 dark:text-[#a1a1aa]">
            <p className="font-medium text-zinc-900 dark:text-[#f4f4f5]">
              Ecuaciones científicas utilizadas por BodyIndex
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] leading-relaxed">
              <li>
                <strong className="text-zinc-900 dark:text-[#f4f4f5]">Mifflin-St Jeor (1990):</strong>{" "}
                Referencia recomendada para población general.
              </li>
              <li>
                <strong className="text-zinc-900 dark:text-[#f4f4f5]">Katch-McArdle (1996):</strong>{" "}
                Estimación por masa libre de grasa (FFM).
              </li>
              <li>
                <strong className="text-zinc-900 dark:text-[#f4f4f5]">Oxford / Henry (FAO/OMS 2005):</strong>{" "}
                Base multinacional por rangos de edad.
              </li>
              <li>
                <strong className="text-zinc-900 dark:text-[#f4f4f5]">Nuevo IMC de Oxford (2013):</strong>{" "}
                Ajuste exponencial para tallas fuera de la mediana.
              </li>
              <li>
                <strong className="text-zinc-900 dark:text-[#f4f4f5]">RFM Cedars-Sinai (2018):</strong>{" "}
                Estimador de % graso por cintura y estatura.
              </li>
              <li>
                <strong className="text-zinc-900 dark:text-[#f4f4f5]">Macronutrientes (ISSN 2017):</strong>{" "}
                Pautas para conservar y ganar masa muscular.
              </li>
            </ul>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500 dark:text-[#a1a1aa] text-center sm:text-left">
          <span>Sin registro · Tus datos se guardan solo en tu navegador</span>
          <button
            type="button"
            onClick={() => setShowReferences((prev) => !prev)}
            aria-expanded={showReferences}
            className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-[#f4f4f5] transition-colors"
          >
            <span>Referencias científicas</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                showReferences ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </footer>
    </div>
  );
}
