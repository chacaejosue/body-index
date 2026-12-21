"use client";

import React, { useState, useEffect } from "react";
import {
  UserProfile,
  NivelActividad,
  ObjetivoCalorico,
  MetodoTMB,
} from "@/lib/types";
import {
  CheckCircle2,
  Pencil,
  ArrowRight,
  TrendingDown,
  Scale,
  TrendingUp,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  RotateCcw,
} from "lucide-react";

type StepNumber = 1 | 2 | 3;

interface Props {
  profile: UserProfile;
  onChange: (profile: UserProfile) => void;
  step: StepNumber;
  onStepChange: (step: StepNumber) => void;
  hasCalculated: boolean;
  canReturnToResults?: boolean;
  onShowResults: () => void;
  onReset?: () => void;
}

interface CleanNumberFieldProps {
  id: string;
  label: string;
  value: number | undefined;
  onChange: (val: number | undefined) => void;
  min: number;
  max: number;
  isDecimal?: boolean;
  unit: string;
  placeholder?: string;
  allowEmpty?: boolean;
  onClear?: () => void;
  compact?: boolean;
}

function CleanNumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  isDecimal = false,
  unit,
  placeholder,
  allowEmpty = false,
  onClear,
  compact = false,
}: CleanNumberFieldProps) {
  const [text, setText] = useState<string>(() => (value !== undefined ? String(value) : ""));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setText(value !== undefined ? String(value) : "");
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(",", ".");

    if (raw.trim() === "") {
      setText("");
      if (allowEmpty) onChange(undefined);
      return;
    }

    if (isDecimal) {
      if (!/^\d*\.?\d*$/.test(raw)) return;
    } else {
      if (!/^\d*$/.test(raw)) return;
    }

    setText(raw);
    if (raw.endsWith(".")) return;

    const num = isDecimal ? parseFloat(raw) : parseInt(raw, 10);
    if (!isNaN(num) && num >= min && num <= max) {
      onChange(num);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (text.trim() === "") {
      if (allowEmpty) {
        onChange(undefined);
        setText("");
      } else {
        const fallback = value ?? min;
        onChange(fallback);
        setText(String(fallback));
      }
      return;
    }

    const num = isDecimal ? parseFloat(text) : parseInt(text, 10);
    if (isNaN(num)) {
      if (allowEmpty) {
        onChange(undefined);
        setText("");
      } else {
        const fallback = value ?? min;
        onChange(fallback);
        setText(String(fallback));
      }
      return;
    }

    const clamped = Math.min(max, Math.max(min, num));
    const finalVal = isDecimal ? Number(clamped.toFixed(1)) : Math.round(clamped);
    onChange(finalVal);
    setText(String(finalVal));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <div className="flex items-center justify-between gap-1">
        <label
          htmlFor={id}
          className="text-xs font-medium text-zinc-600 dark:text-[#a1a1aa] truncate"
        >
          {label}
        </label>
        {allowEmpty && value !== undefined && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-[11px] text-zinc-400 hover:text-rose-500 transition-colors shrink-0"
          >
            quitar
          </button>
        )}
      </div>
      <div
        className={`relative flex items-center rounded-[10px] bg-white dark:bg-[#121214] border border-zinc-200/80 dark:border-zinc-800/80 focus-within:border-[#006c49] dark:focus-within:border-[#4edea3] focus-within:ring-2 focus-within:ring-[#006c49]/15 dark:focus-within:ring-[#4edea3]/15 transition-colors`}
      >
        <input
          id={id}
          type="text"
          inputMode={isDecimal ? "decimal" : "numeric"}
          value={text}
          placeholder={placeholder}
          onFocus={() => setIsFocused(true)}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={`w-full bg-transparent ${
            compact ? "pl-3 pr-8 py-2 text-base sm:text-sm" : "pl-3.5 pr-11 py-3 text-base"
          } font-medium text-zinc-900 dark:text-[#f4f4f5] placeholder:text-zinc-400 dark:placeholder:text-zinc-500 placeholder:font-normal num-tabular focus:outline-none`}
        />
        <span
          className={`absolute ${
            compact ? "right-2.5 text-[11px]" : "right-3 text-xs"
          } font-medium text-zinc-400 dark:text-[#a1a1aa] pointer-events-none select-none`}
        >
          {unit}
        </span>
      </div>
    </div>
  );
}

type CategoriaObjetivo = "bajar" | "mantener" | "subir";

const NIVELES_ACTIVIDAD: {
  key: NivelActividad;
  label: string;
  desc: string;
}[] = [
  { key: "sedentario", label: "Sedentario", desc: "Trabajo de oficina, poco movimiento" },
  { key: "ligero", label: "Ligero", desc: "Caminatas o ejercicio 1–2 días" },
  { key: "moderado", label: "Moderado", desc: "Ejercicio 3–4 días por semana" },
  { key: "fuerte", label: "Activo", desc: "Entrenamiento intenso 5–6 días" },
  { key: "muy_fuerte", label: "Atleta", desc: "Doble sesión o trabajo muy físico" },
];

export function CalculatorForm({
  profile,
  onChange,
  step,
  onStepChange,
  hasCalculated,
  canReturnToResults = false,
  onShowResults,
  onReset,
}: Props) {
  const hasOptionalActive =
    profile.cintura_cm !== undefined ||
    profile.porcentaje_grasa !== undefined ||
    (profile.metodo_tmb_preferido !== undefined && profile.metodo_tmb_preferido !== "auto");

  const [showOptional, setShowOptional] = useState(hasOptionalActive);

  const update = <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => {
    onChange({
      ...profile,
      [field]: value,
    });
  };

  const categoriaActiva: CategoriaObjetivo =
    profile.objetivo === "deficit_agresivo" || profile.objetivo === "deficit_moderado"
      ? "bajar"
      : profile.objetivo === "superavit_ligero" || profile.objetivo === "superavit_volumen"
      ? "subir"
      : "mantener";

  const isFastPace =
    profile.objetivo === "deficit_agresivo" || profile.objetivo === "superavit_volumen";

  const handleSelectCategoria = (cat: CategoriaObjetivo) => {
    if (cat === "bajar") {
      update("objetivo", isFastPace ? "deficit_agresivo" : "deficit_moderado");
    } else if (cat === "subir") {
      update("objetivo", isFastPace ? "superavit_volumen" : "superavit_ligero");
    } else {
      update("objetivo", "mantenimiento");
    }
  };

  const handleSelectPace = (pace: "suave" | "rapido") => {
    if (categoriaActiva === "bajar") {
      update("objetivo", pace === "suave" ? "deficit_moderado" : "deficit_agresivo");
    } else if (categoriaActiva === "subir") {
      update("objetivo", pace === "suave" ? "superavit_ligero" : "superavit_volumen");
    }
  };

  const activityLabel =
    NIVELES_ACTIVIDAD.find((n) => n.key === profile.nivel_actividad)?.label ?? "Moderado";

  const activePillClass =
    "bg-[#b7ebce] text-[#1b4332] dark:bg-[#21523c] dark:text-[#91c4a8]";
  const inactiveSurfaceClass =
    "bg-white dark:bg-[#121214] text-zinc-700 dark:text-[#f4f4f5] border border-zinc-200/70 dark:border-zinc-800/70 hover:bg-zinc-100/80 dark:hover:bg-[#1c1c1f]";

  const steps: { num: StepNumber; label: string }[] = [
    { num: 1, label: "1. Datos básicos" },
    { num: 2, label: "2. Actividad" },
    { num: 3, label: "3. Tu objetivo" },
  ];

  return (
    <section aria-label="Asistente paso a paso" className="flex flex-col gap-6">
      {/* Indicador de pasos clicable */}
      <nav aria-label="Pasos del cálculo" className="flex items-center gap-2 flex-wrap">
        {steps.map((s) => {
          const isActive = step === s.num;
          const isCompleted = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => onStepChange(s.num)}
              aria-current={isActive ? "step" : undefined}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                isActive
                  ? `${activePillClass} font-semibold`
                  : "bg-white dark:bg-[#121214] text-zinc-500 dark:text-[#a1a1aa] border border-zinc-200/70 dark:border-zinc-800/70 hover:text-zinc-900 dark:hover:text-[#f4f4f5]"
              }`}
            >
              {isCompleted && (
                <CheckCircle2
                  className="w-3.5 h-3.5 text-[#006c49] dark:text-[#4edea3] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{s.label}</span>
            </button>
          );
        })}

        {canReturnToResults && (
          <button
            type="button"
            onClick={onShowResults}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#006c49] dark:text-[#4edea3] hover:bg-[#b7ebce]/40 dark:hover:bg-[#21523c]/60 transition-colors"
            title="Volver a ver tus resultados"
          >
            <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Ver resultados</span>
          </button>
        )}

        {hasCalculated && !canReturnToResults && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors"
            title="Empezar un nuevo cálculo desde el paso 1"
          >
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Nuevo cálculo</span>
          </button>
        )}
      </nav>

      {/* Chips de resumen editables con 1 clic */}
      {step > 1 && (
        <div className="flex flex-wrap items-center gap-2 animate-soft-enter">
          <button
            type="button"
            onClick={() => onStepChange(1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white dark:bg-[#121214] border border-zinc-200/70 dark:border-zinc-800/70 hover:bg-zinc-100 dark:hover:bg-[#1c1c1f] text-xs text-zinc-800 dark:text-[#f4f4f5] transition-colors"
            title="Editar datos básicos"
          >
            <span className="num-tabular">
              {profile.sexo === "masculino" ? "Masculino" : "Femenino"} · {profile.edad} años ·{" "}
              {profile.peso_kg} kg · {Math.round(profile.estatura_m * 100)} cm
            </span>
            <Pencil className="w-3 h-3 text-zinc-400 dark:text-[#a1a1aa] shrink-0" />
          </button>

          {step === 3 && (
            <button
              type="button"
              onClick={() => onStepChange(2)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white dark:bg-[#121214] border border-zinc-200/70 dark:border-zinc-800/70 hover:bg-zinc-100 dark:hover:bg-[#1c1c1f] text-xs text-zinc-800 dark:text-[#f4f4f5] transition-colors"
              title="Editar nivel de actividad"
            >
              <span>Actividad: {activityLabel}</span>
              <Pencil className="w-3 h-3 text-zinc-400 dark:text-[#a1a1aa] shrink-0" />
            </button>
          )}
        </div>
      )}

      {/* PASO 1: Datos básicos */}
      {step === 1 && (
        <div key="step-1" className="flex flex-col gap-6 pt-1 animate-soft-enter">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-[28px] sm:text-[32px] font-semibold leading-tight tracking-tight text-zinc-900 dark:text-[#f4f4f5]">
              Cuéntanos lo básico
            </h1>
            <p className="text-sm text-zinc-600 dark:text-[#a1a1aa]">
              Solo cuatro datos para estimar tu gasto diario base.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-zinc-600 dark:text-[#a1a1aa]">Sexo</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={profile.sexo === "masculino"}
                onClick={() => update("sexo", "masculino")}
                className={`px-4 py-3 rounded-[10px] text-sm font-semibold transition-all duration-200 ease-out ${
                  profile.sexo === "masculino" ? activePillClass : inactiveSurfaceClass
                }`}
              >
                Masculino
              </button>
              <button
                type="button"
                aria-pressed={profile.sexo === "femenino"}
                onClick={() => update("sexo", "femenino")}
                className={`px-4 py-3 rounded-[10px] text-sm font-semibold transition-all duration-200 ease-out ${
                  profile.sexo === "femenino" ? activePillClass : inactiveSurfaceClass
                }`}
              >
                Femenino
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <CleanNumberField
              id="input-edad"
              label="Edad"
              value={profile.edad}
              onChange={(val) => val !== undefined && update("edad", val)}
              min={14}
              max={95}
              unit="años"
            />
            <CleanNumberField
              id="input-peso"
              label="Peso"
              value={profile.peso_kg}
              onChange={(val) => val !== undefined && update("peso_kg", val)}
              min={30}
              max={250}
              isDecimal
              unit="kg"
            />
            <CleanNumberField
              id="input-estatura"
              label="Estatura"
              value={Math.round(profile.estatura_m * 100)}
              onChange={(val) =>
                val !== undefined && update("estatura_m", Number((val / 100).toFixed(2)))
              }
              min={130}
              max={230}
              unit="cm"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => onStepChange(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#006c49] dark:bg-[#4edea3] text-white dark:text-[#003824] text-sm font-semibold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out"
            >
              <span>Continuar a actividad</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* PASO 2: Actividad física */}
      {step === 2 && (
        <div key="step-2" className="flex flex-col gap-6 pt-1 animate-soft-enter">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-[28px] sm:text-[32px] font-semibold leading-tight tracking-tight text-zinc-900 dark:text-[#f4f4f5]">
              ¿Cuánto te mueves en tu semana?
            </h1>
            <p className="text-sm text-zinc-600 dark:text-[#a1a1aa]">
              Elige la opción que mejor describa tu rutina habitual.
            </p>
          </div>

          <div className="flex flex-col gap-2" role="group" aria-label="Nivel de actividad física">
            {NIVELES_ACTIVIDAD.map((n) => {
              const isSelected = profile.nivel_actividad === n.key;
              return (
                <button
                  key={n.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => update("nivel_actividad", n.key)}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-4 px-4 py-3 rounded-[10px] text-left transition-all duration-200 ease-out ${
                    isSelected ? activePillClass : inactiveSurfaceClass
                  }`}
                >
                  <span className="text-sm font-semibold shrink-0">{n.label}</span>
                  <span
                    className={`text-xs sm:text-sm ${
                      isSelected
                        ? "text-[#1b4332]/85 dark:text-[#91c4a8]/90"
                        : "text-zinc-500 dark:text-[#a1a1aa]"
                    }`}
                  >
                    {n.desc}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => onStepChange(1)}
              className="px-4 py-2 rounded-full text-sm font-medium text-zinc-600 dark:text-[#a1a1aa] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-[#f4f4f5] transition-colors"
            >
              Volver
            </button>
            <button
              type="button"
              onClick={() => onStepChange(3)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#006c49] dark:bg-[#4edea3] text-white dark:text-[#003824] text-sm font-semibold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out"
            >
              <span>Elegir objetivo</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* PASO 3: Objetivo y ritmo + datos opcionales */}
      {step === 3 && (
        <div key="step-3" className="flex flex-col gap-6 pt-1 animate-soft-enter">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-[28px] sm:text-[32px] font-semibold leading-tight tracking-tight text-zinc-900 dark:text-[#f4f4f5]">
              ¿Qué te gustaría lograr?
            </h1>
            <p className="text-sm text-zinc-600 dark:text-[#a1a1aa]">
              Elige tu meta y el ritmo que mejor encaje con tu día a día.
            </p>
          </div>

          <div className="flex flex-col gap-2.5" role="group" aria-label="Objetivo">
            {(
              [
                {
                  key: "bajar",
                  title: "Bajar peso",
                  desc: "Déficit calórico sostenible sin privaciones",
                  Icon: TrendingDown,
                },
                {
                  key: "mantener",
                  title: "Mantenerme",
                  desc: "Estabilidad y energía para tu rutina",
                  Icon: Scale,
                },
                {
                  key: "subir",
                  title: "Ganar músculo",
                  desc: "Superávit controlado para progresar",
                  Icon: TrendingUp,
                },
              ] as {
                key: CategoriaObjetivo;
                title: string;
                desc: string;
                Icon: React.ComponentType<{ className?: string }>;
              }[]
            ).map(({ key, title, desc, Icon }) => {
              const isSelected = categoriaActiva === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectCategoria(key)}
                  className={`flex items-center justify-between gap-4 px-5 py-3.5 rounded-[14px] text-left transition-all duration-200 ease-out ${
                    isSelected ? activePillClass : inactiveSurfaceClass
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-[15px] font-semibold">{title}</span>
                    <span
                      className={`text-xs sm:text-sm ${
                        isSelected
                          ? "text-[#1b4332]/85 dark:text-[#91c4a8]/90"
                          : "text-zinc-500 dark:text-[#a1a1aa]"
                      }`}
                    >
                      {desc}
                    </span>
                  </div>
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      isSelected
                        ? "text-[#1b4332] dark:text-[#91c4a8]"
                        : "text-zinc-400 dark:text-[#a1a1aa]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Ritmo suave o rápido */}
          {categoriaActiva !== "mantener" && (
            <div className="flex items-center justify-between gap-3 py-1 animate-soft-enter">
              <span className="text-sm font-semibold text-zinc-900 dark:text-[#f4f4f5]">
                Ritmo preferido
              </span>
              <div className="inline-flex rounded-full bg-white dark:bg-[#121214] border border-zinc-200/70 dark:border-zinc-800/70 p-1 gap-1">
                <button
                  type="button"
                  aria-pressed={!isFastPace}
                  onClick={() => handleSelectPace("suave")}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    !isFastPace
                      ? "bg-zinc-200/90 dark:bg-[#27272a] text-zinc-900 dark:text-[#f4f4f5] font-semibold"
                      : "text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5]"
                  }`}
                >
                  Suave
                </button>
                <button
                  type="button"
                  aria-pressed={isFastPace}
                  onClick={() => handleSelectPace("rapido")}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    isFastPace
                      ? "bg-zinc-200/90 dark:bg-[#27272a] text-zinc-900 dark:text-[#f4f4f5] font-semibold"
                      : "text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5]"
                  }`}
                >
                  Rápido
                </button>
              </div>
            </div>
          )}

          {/* Datos opcionales: renderizado condicional simple para despliegue 100% fiable */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowOptional((prev) => !prev)}
              aria-expanded={showOptional}
              className="inline-flex items-center gap-1.5 text-left text-xs font-medium text-zinc-500 dark:text-[#a1a1aa] hover:text-[#006c49] dark:hover:text-[#4edea3] transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Ajustar datos opcionales (Cintura, % Grasa, Fórmula TMB)</span>
              {hasOptionalActive && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] bg-[#b7ebce]/70 dark:bg-[#21523c] text-[#1b4332] dark:text-[#91c4a8] font-medium">
                  activo
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                  showOptional ? "rotate-180" : ""
                }`}
              />
            </button>

            {showOptional && (
              <div className="mt-3 pt-4 border-t border-zinc-200/70 dark:border-zinc-800/70 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-soft-enter">
                <CleanNumberField
                  id="input-cintura"
                  label="Cintura"
                  value={profile.cintura_cm}
                  onChange={(val) => update("cintura_cm", val)}
                  min={50}
                  max={160}
                  unit="cm"
                  placeholder="Ej. 82"
                  allowEmpty
                  onClear={() => update("cintura_cm", undefined)}
                  compact
                />
                <CleanNumberField
                  id="input-grasa"
                  label="% Grasa"
                  value={profile.porcentaje_grasa}
                  onChange={(val) => update("porcentaje_grasa", val)}
                  min={4}
                  max={55}
                  isDecimal
                  unit="%"
                  placeholder="Ej. 16"
                  allowEmpty
                  onClear={() => update("porcentaje_grasa", undefined)}
                  compact
                />
                <div className="flex flex-col gap-1.5 min-w-0">
                  <label
                    htmlFor="select-metodo"
                    className="text-xs font-medium text-zinc-600 dark:text-[#a1a1aa] truncate"
                  >
                    Fórmula TMB
                  </label>
                  <select
                    id="select-metodo"
                    value={profile.metodo_tmb_preferido || "auto"}
                    onChange={(e) => update("metodo_tmb_preferido", e.target.value as MetodoTMB)}
                    className="w-full rounded-[10px] bg-white dark:bg-[#121214] border border-zinc-200/80 dark:border-zinc-800/80 px-3 py-2 text-base sm:text-xs text-zinc-900 dark:text-[#f4f4f5] focus:outline-none focus:border-[#006c49] dark:focus:border-[#4edea3] cursor-pointer h-[42px] sm:h-[38px]"
                  >
                    <option value="auto">Automática</option>
                    <option value="mifflin_st_jeor">Mifflin-St Jeor</option>
                    <option value="katch_mc_ardle">Katch-McArdle</option>
                    <option value="oxford_henry">Oxford / Henry</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => onStepChange(2)}
              className="px-4 py-2 rounded-full text-sm font-medium text-zinc-600 dark:text-[#a1a1aa] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-[#f4f4f5] transition-colors"
            >
              Volver
            </button>

            {!hasCalculated ? (
              <button
                type="button"
                onClick={onShowResults}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#006c49] dark:bg-[#4edea3] text-white dark:text-[#003824] text-sm font-semibold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ver mis resultados</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#b7ebce] text-[#1b4332] dark:bg-[#21523c] dark:text-[#91c4a8] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                <span>Ver mi plan</span>
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
