"use client";

import React, { useState } from "react";
import { CalculationReport } from "@/lib/types";
import { downloadReportImage, printReportDocument } from "@/lib/exportReport";
import { Share2, Check, Sparkles, Pencil, RotateCcw } from "lucide-react";
import { ResultsReaderModal } from "@/components/ResultsReaderModal";

interface Props {
  report: CalculationReport;
  profileSummary?: string;
  onEdit?: () => void;
  onReset?: () => void;
}

function formatNumberEs(value: number): string {
  return Math.round(value).toLocaleString("es-ES");
}

export function MetricsDisplay({ report, profileSummary, onEdit, onReset }: Props) {
  const { imc, tmb, get } = report;
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showReader, setShowReader] = useState(false);

  const handleShare = async () => {
    try {
      if (typeof window !== "undefined") {
        const { perfil } = report;
        const p = new URLSearchParams();
        p.set("peso", perfil.peso_kg.toString());
        p.set("estatura", perfil.estatura_m.toString());
        p.set("edad", perfil.edad.toString());
        p.set("sexo", perfil.sexo);
        p.set("act", perfil.nivel_actividad);
        p.set("obj", perfil.objetivo);
        if (perfil.cintura_cm) p.set("cintura", perfil.cintura_cm.toString());
        if (perfil.porcentaje_grasa) p.set("grasa", perfil.porcentaje_grasa.toString());
        if (perfil.metodo_tmb_preferido && perfil.metodo_tmb_preferido !== "auto") {
          p.set("metodo", perfil.metodo_tmb_preferido);
        }
        const shareUrl = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch (e) {
      console.error("Error al copiar enlace:", e);
    }
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await downloadReportImage(report);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch (e) {
      console.error("Error al exportar:", e);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = async () => {
    try {
      setPrinting(true);
      await printReportDocument(report);
    } catch (e) {
      console.error("Error al preparar impresión:", e);
    } finally {
      setPrinting(false);
    }
  };

  const etiquetaIMC = (() => {
    const raw = imc.clasificacion_oms.toLowerCase();
    if (raw.includes("bajo")) return "Bajo peso";
    if (raw.includes("normal")) return "Peso saludable";
    if (raw.includes("sobrepeso")) return "Sobrepeso";
    if (raw.includes("grado 1")) return "Obesidad I";
    if (raw.includes("grado 2")) return "Obesidad II";
    if (raw.includes("grado 3")) return "Obesidad III";
    return imc.clasificacion_oms.split(" (")[0];
  })();

  const totalMacroKcal =
    get.macronutrientes.proteinas_kcal +
    get.macronutrientes.grasas_kcal +
    get.macronutrientes.carbohidratos_kcal;

  const pctProt =
    totalMacroKcal > 0 ? (get.macronutrientes.proteinas_kcal / totalMacroKcal) * 100 : 26;
  const pctGrasa =
    totalMacroKcal > 0 ? (get.macronutrientes.grasas_kcal / totalMacroKcal) * 100 : 27;
  const pctCarbs =
    totalMacroKcal > 0 ? (get.macronutrientes.carbohidratos_kcal / totalMacroKcal) * 100 : 47;

  const paceNote = (() => {
    switch (get.objetivo_seleccionado) {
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
  })();

  return (
    <>
      <div className="animate-soft-reveal w-full max-w-4xl mx-auto flex flex-col gap-8 sm:gap-10">
        {/* Barra de contexto superior */}
        {(profileSummary || onEdit || onReset) && (
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-zinc-200/70 dark:border-zinc-800/80">
            <span className="text-xs sm:text-sm text-zinc-500 dark:text-[#a1a1aa] num-tabular">
              {profileSummary}
            </span>

            <div className="flex items-center gap-4">
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="inline-flex items-center gap-1.5 py-1.5 text-xs font-medium text-zinc-900 dark:text-[#f4f4f5] hover:text-[#006c49] dark:hover:text-[#4edea3] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Editar datos</span>
                </button>
              )}
              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 py-1.5 text-xs font-medium text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Nuevo cálculo</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Meta protagonista abierta directamente sobre el lienzo */}
        <section
          aria-label="Meta calórica diaria"
          className="flex flex-col items-center text-center gap-3 py-1 sm:py-2"
        >
          <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
            Tu plan diario
          </span>
          <h1 className="font-display text-[40px] sm:text-[56px] font-bold tracking-tight leading-none text-[#006c49] dark:text-[#4edea3] num-tabular">
            {formatNumberEs(get.calorias_objetivo_kcal)} kcal/día
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-[#a1a1aa] max-w-xl leading-relaxed text-pretty">
            {paceNote}
          </p>
        </section>

        {/* Macronutrientes diarios con barra proporcional */}
        <section
          aria-label="Macronutrientes diarios"
          className="flex flex-col gap-5 py-6 border-y border-zinc-200/70 dark:border-zinc-800/80"
        >
          <div
            className="w-full h-3 rounded-full overflow-hidden flex gap-1.5 bg-zinc-200/60 dark:bg-[#121214]"
            role="img"
            aria-label={`Proporción de macronutrientes: ${pctProt.toFixed(0)}% proteínas, ${pctGrasa.toFixed(0)}% grasas, ${pctCarbs.toFixed(0)}% carbohidratos`}
          >
            <div
              className="h-full bg-macro-protein rounded-l-full transition-all duration-500 ease-out"
              style={{ width: `${pctProt}%` }}
            />
            <div
              className="h-full bg-macro-fat transition-all duration-500 ease-out"
              style={{ width: `${pctGrasa}%` }}
            />
            <div
              className="h-full bg-macro-carbs rounded-r-full transition-all duration-500 ease-out"
              style={{ width: `${pctCarbs}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-8 text-center pt-1">
            <div className="flex flex-col items-center gap-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                <span className="w-2.5 h-2.5 rounded-full bg-macro-protein shrink-0" />
                <span className="truncate">Proteínas</span>
              </span>
              <span className="font-display text-2xl sm:text-[40px] font-bold leading-tight text-zinc-900 dark:text-[#f4f4f5] num-tabular whitespace-nowrap">
                {get.macronutrientes.proteinas_g.toFixed(0)} g
              </span>
            </div>

            <div className="flex flex-col items-center gap-1 min-w-0 sm:border-x border-zinc-200/70 dark:border-zinc-800/80 px-1 sm:px-2">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                <span className="w-2.5 h-2.5 rounded-full bg-macro-fat shrink-0" />
                <span className="truncate">Grasas</span>
              </span>
              <span className="font-display text-2xl sm:text-[40px] font-bold leading-tight text-zinc-900 dark:text-[#f4f4f5] num-tabular whitespace-nowrap">
                {get.macronutrientes.grasas_g.toFixed(0)} g
              </span>
            </div>

            <div className="flex flex-col items-center gap-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                <span className="w-2.5 h-2.5 rounded-full bg-macro-carbs shrink-0" />
                <span className="truncate">
                  <span className="sm:hidden">Carbs</span>
                  <span className="hidden sm:inline">Carbohidratos</span>
                </span>
              </span>
              <span className="font-display text-2xl sm:text-[40px] font-bold leading-tight text-zinc-900 dark:text-[#f4f4f5] num-tabular whitespace-nowrap">
                {get.macronutrientes.carbohidratos_g.toFixed(0)} g
              </span>
            </div>
          </div>
        </section>

        {/* Resumen de salud en 4 métricas limpias */}
        <section aria-label="Resumen de salud" className="flex flex-col gap-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5 sm:gap-6 text-center">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">IMC</span>
              <span className="font-display text-lg sm:text-[22px] leading-snug font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular">
                {imc.imc_estandar.toFixed(1)} ·{" "}
                <span style={{ color: imc.color_semaforo }}>{etiquetaIMC}</span>
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                Rango de peso saludable
              </span>
              <span className="font-display text-lg sm:text-[22px] leading-snug font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular">
                {imc.peso_minimo_saludable_kg} – {imc.peso_maximo_saludable_kg} kg
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                Calorías en reposo (TMB)
              </span>
              <span className="font-display text-lg sm:text-[22px] leading-snug font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular">
                {formatNumberEs(tmb.tmb_kcal)} kcal/día
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
                Mantenimiento
              </span>
              <span className="font-display text-lg sm:text-[22px] leading-snug font-semibold text-zinc-900 dark:text-[#f4f4f5] num-tabular">
                {formatNumberEs(get.get_mantenimiento_kcal)} kcal/día
              </span>
            </div>
          </div>

          {imc.rfm_grasa_estimada !== null && imc.rfm_grasa_estimada !== undefined && (
            <p className="text-center text-xs text-zinc-500 dark:text-[#a1a1aa] num-tabular">
              Grasa corporal estimada (RFM):{" "}
              <strong className="font-semibold text-zinc-900 dark:text-[#f4f4f5]">
                {imc.rfm_grasa_estimada}%
              </strong>
            </p>
          )}
        </section>

        {/* Acciones */}
        <section
          aria-label="Acciones"
          className="flex flex-wrap items-center justify-center gap-4 pt-2"
        >
          <button
            type="button"
            onClick={() => setShowReader(true)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#006c49] dark:bg-[#4edea3] text-white dark:text-[#003824] text-sm font-semibold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Explicar mis resultados</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors"
              title="Copiar enlace con tus datos"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#006c49] dark:text-[#4edea3]" />
                  <span className="text-[#006c49] dark:text-[#4edea3] font-semibold">Copiado</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Compartir</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="px-3 py-2 rounded-full text-xs font-medium text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors disabled:opacity-50"
              title="Descargar imagen PNG"
            >
              {downloaded ? "✓ PNG" : downloading ? "..." : "PNG"}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={printing}
              className="px-3 py-2 rounded-full text-xs font-medium text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors disabled:opacity-50"
              title="Imprimir o guardar PDF"
            >
              {printing ? "..." : "PDF"}
            </button>
          </div>
        </section>
      </div>

      <ResultsReaderModal
        report={report}
        isOpen={showReader}
        onClose={() => setShowReader(false)}
      />
    </>
  );
}
