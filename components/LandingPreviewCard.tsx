"use client";

import React, { useState, useEffect, useRef } from "react";
import { generateReport } from "@/lib/calculator";
import { ObjetivoCalorico, UserProfile } from "@/lib/types";

interface PreviewPreset {
  id: string;
  label: string;
  objetivoLabel: string;
  profile: UserProfile;
}

const PREVIEW_PRESETS: PreviewPreset[] = [
  {
    id: "bajar-suave",
    label: "Hombre · 26 años · 74 kg · 176 cm",
    objetivoLabel: "Bajar peso · Suave",
    profile: {
      edad: 26,
      peso_kg: 74,
      estatura_m: 1.76,
      sexo: "masculino",
      nivel_actividad: "moderado",
      objetivo: "deficit_moderado",
      metodo_tmb_preferido: "auto",
    },
  },
  {
    id: "mantener",
    label: "Mujer · 31 años · 60 kg · 165 cm",
    objetivoLabel: "Mantenerme",
    profile: {
      edad: 31,
      peso_kg: 60,
      estatura_m: 1.65,
      sexo: "femenino",
      nivel_actividad: "ligero",
      objetivo: "mantenimiento",
      metodo_tmb_preferido: "auto",
    },
  },
  {
    id: "ganar-musculo",
    label: "Hombre · 23 años · 68 kg · 178 cm",
    objetivoLabel: "Ganar músculo · Suave",
    profile: {
      edad: 23,
      peso_kg: 68,
      estatura_m: 1.78,
      sexo: "masculino",
      nivel_actividad: "fuerte",
      objetivo: "superavit_ligero",
      metodo_tmb_preferido: "auto",
    },
  },
  {
    id: "bajar-rapido",
    label: "Mujer · 38 años · 76 kg · 162 cm",
    objetivoLabel: "Bajar peso · Rápido",
    profile: {
      edad: 38,
      peso_kg: 76,
      estatura_m: 1.62,
      sexo: "femenino",
      nivel_actividad: "moderado",
      objetivo: "deficit_agresivo",
      metodo_tmb_preferido: "auto",
    },
  },
];

const PREVIEW_REPORTS = PREVIEW_PRESETS.map((preset) => ({
  ...preset,
  report: generateReport(preset.profile),
}));

function formatNumberEs(value: number): string {
  return Math.round(value).toLocaleString("es-ES");
}

function formatImcLabel(clasificacion: string): string {
  const raw = clasificacion.toLowerCase();
  if (raw.includes("bajo")) return "Bajo peso";
  if (raw.includes("normal")) return "Peso saludable";
  if (raw.includes("sobrepeso")) return "Sobrepeso";
  if (raw.includes("grado 1")) return "Obesidad I";
  if (raw.includes("grado 2")) return "Obesidad II";
  if (raw.includes("grado 3")) return "Obesidad III";
  return clasificacion.split(" (")[0];
}

function getPaceNote(objetivo: ObjetivoCalorico): string {
  switch (objetivo) {
    case "deficit_agresivo":
      return "Ritmo rápido: bajarás entre 0,6 y 0,8 kg por semana.";
    case "deficit_moderado":
      return "Ritmo suave: bajarás unos 0,35 a 0,5 kg a la semana de forma constante.";
    case "superavit_ligero":
      return "Ritmo suave: ganancia muscular progresiva y limpia (~0,25 kg/semana).";
    case "superavit_volumen":
      return "Ritmo rápido: superávit mayor para subir fuerza y masa muscular.";
    default:
      return "Para mantener tu peso actual con energía estable.";
  }
}

function useAnimatedNumber(target: number, durationMs = 550): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const from = currentRef.current;
    const diff = target - from;
    if (Math.abs(diff) < 0.01) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + diff * eased;
      currentRef.current = next;
      setDisplay(next);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

export function LandingPreviewCard() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || isPaused) return;

    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PREVIEW_REPORTS.length);
    }, 4500);

    return () => window.clearInterval(id);
  }, [isPaused]);

  const current = PREVIEW_REPORTS[activeIndex];
  const { imc, tmb, get } = current.report;

  const animKcal = useAnimatedNumber(get.calorias_objetivo_kcal);
  const animProt = useAnimatedNumber(get.macronutrientes.proteinas_g);
  const animFat = useAnimatedNumber(get.macronutrientes.grasas_g);
  const animCarbs = useAnimatedNumber(get.macronutrientes.carbohidratos_g);
  const animImc = useAnimatedNumber(imc.imc_estandar);
  const animMinKg = useAnimatedNumber(imc.peso_minimo_saludable_kg);
  const animMaxKg = useAnimatedNumber(imc.peso_maximo_saludable_kg);
  const animTmb = useAnimatedNumber(tmb.tmb_kcal);

  const totalMacroKcal =
    get.macronutrientes.proteinas_kcal +
    get.macronutrientes.grasas_kcal +
    get.macronutrientes.carbohidratos_kcal;

  const pctProt =
    totalMacroKcal > 0 ? (get.macronutrientes.proteinas_kcal / totalMacroKcal) * 100 : 30;
  const pctGrasa =
    totalMacroKcal > 0 ? (get.macronutrientes.grasas_kcal / totalMacroKcal) * 100 : 25;
  const pctCarbs =
    totalMacroKcal > 0 ? (get.macronutrientes.carbohidratos_kcal / totalMacroKcal) * 100 : 45;

  return (
    <article
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="rounded-[24px] sm:rounded-[28px] bg-white/95 dark:bg-[#121214]/90 backdrop-blur-[2px] border border-zinc-200/70 dark:border-zinc-800/70 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-5 sm:p-10 flex flex-col gap-5 sm:gap-6"
    >
      {/* Cabecera de ejemplo + selector de perfiles */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
            Tu plan diario
          </span>
          <span
            key={current.id}
            className="animate-soft-enter inline-flex items-center px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-[#1c1c1f] border border-zinc-200/70 dark:border-zinc-800/80 text-[11px] font-medium text-zinc-600 dark:text-[#a1a1aa] num-tabular"
          >
            {current.label}
          </span>
        </div>

        <div
          className="flex items-center"
          role="tablist"
          aria-label="Cambiar perfil de ejemplo"
        >
          {PREVIEW_REPORTS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Ver ejemplo: ${item.label} (${item.objetivoLabel})`}
                title={`${item.objetivoLabel} · ${item.label}`}
                onClick={() => setActiveIndex(idx)}
                className="py-2 px-1 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006c49] dark:focus-visible:ring-[#4edea3]"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ease-out ${
                    isSelected
                      ? "w-6 bg-[#006c49] dark:bg-[#4edea3]"
                      : "w-1.5 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400 dark:hover:bg-zinc-500"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido principal en 2 columnas */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="md:col-span-6 flex flex-col gap-2">
          <span className="font-display text-[34px] sm:text-[52px] font-bold tracking-tight leading-none text-[#006c49] dark:text-[#4edea3] num-tabular">
            {formatNumberEs(animKcal)} kcal/día
          </span>
          <p
            key={`pace-${current.id}`}
            className="animate-soft-enter text-sm text-zinc-600 dark:text-[#a1a1aa] leading-relaxed pt-1 sm:min-h-[2.5rem]"
          >
            {getPaceNote(get.objetivo_seleccionado)}
          </p>
          <div className="pt-3 flex flex-wrap items-center gap-6 text-sm">
            <div className="flex flex-col">
              <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">IMC</span>
              <span className="font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular">
                {animImc.toFixed(1)} ·{" "}
                <span className="transition-colors duration-300" style={{ color: imc.color_semaforo }}>
                  {formatImcLabel(imc.clasificacion_oms)}
                </span>
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                Rango saludable
              </span>
              <span className="font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular">
                {animMinKg.toFixed(1)} – {animMaxKg.toFixed(1)} kg
              </span>
            </div>
          </div>
        </div>

        <div className="md:col-span-6 flex flex-col gap-4 md:pl-8 md:border-l border-zinc-200/70 dark:border-zinc-800/70">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-zinc-900 dark:text-[#f4f4f5]">
              Macronutrientes diarios
            </span>
            <span
              key={`obj-${current.id}`}
              className="animate-soft-enter text-[11px] font-medium text-[#006c49] dark:text-[#4edea3]"
            >
              {current.objetivoLabel}
            </span>
          </div>

          <div
            className="w-full h-3 rounded-full overflow-hidden flex gap-1 bg-zinc-100 dark:bg-zinc-900"
            role="img"
            aria-label={`Proporción de macronutrientes: ${PCT_PROT_LABEL(pctProt)} proteínas, ${PCT_PROT_LABEL(pctGrasa)} grasas, ${PCT_PROT_LABEL(pctCarbs)} carbohidratos`}
          >
            <div
              className="h-full bg-macro-protein rounded-l-full transition-all duration-700 ease-out"
              style={{ width: `${pctProt}%` }}
            />
            <div
              className="h-full bg-macro-fat transition-all duration-700 ease-out"
              style={{ width: `${pctGrasa}%` }}
            />
            <div
              className="h-full bg-macro-carbs rounded-r-full transition-all duration-700 ease-out"
              style={{ width: `${pctCarbs}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-1">
            <div className="flex flex-col min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                <span className="w-2 h-2 rounded-full bg-macro-protein shrink-0" />
                <span className="truncate">Proteínas</span>
              </span>
              <span className="font-display text-lg sm:text-[22px] font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular whitespace-nowrap">
                {Math.round(animProt)} g
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                <span className="w-2 h-2 rounded-full bg-macro-fat shrink-0" />
                <span className="truncate">Grasas</span>
              </span>
              <span className="font-display text-lg sm:text-[22px] font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular whitespace-nowrap">
                {Math.round(animFat)} g
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                <span className="w-2 h-2 rounded-full bg-macro-carbs shrink-0" />
                <span className="truncate">
                  <span className="sm:hidden">Carbs</span>
                  <span className="hidden sm:inline">Carbohidratos</span>
                </span>
              </span>
              <span className="font-display text-lg sm:text-[22px] font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular whitespace-nowrap">
                {Math.round(animCarbs)} g
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-between gap-2 text-sm">
            <span className="text-zinc-500 dark:text-[#a1a1aa]">Calorías en reposo (TMB)</span>
            <span className="font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular">
              {formatNumberEs(animTmb)} kcal/día
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

function PCT_PROT_LABEL(value: number): string {
  return `${Math.round(value)}%`;
}
