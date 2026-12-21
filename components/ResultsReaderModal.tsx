"use client";

import React, { useState, useEffect, useMemo } from "react";
import { CalculationReport } from "@/lib/types";
import {
  X,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Sparkles,
  Heart,
  Flame,
  Target,
  Utensils,
  Lightbulb,
  Activity,
  Apple,
  Scale,
  Dna,
  BookOpen,
} from "lucide-react";

type ModalTab = "resumen" | "guia";

interface Props {
  report: CalculationReport;
  isOpen: boolean;
  onClose: () => void;
  initialTab?: ModalTab;
}

interface GuideTopic {
  id: string;
  tabLabel: string;
  titulo: string;
  subtitulo: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  queEs: string;
  porQueImporta: string;
  datoClave: string;
}

const GUIDE_TOPICS: GuideTopic[] = [
  {
    id: "tmb",
    tabLabel: "TMB Basal",
    titulo: "Tasa Metabólica Basal (TMB)",
    subtitulo: "La energía que consumes en reposo absoluto para mantenerte con vida",
    badge: "Gasto vital",
    icon: Flame,
    color: "text-amber-500",
    queEs:
      "Es la cantidad mínima de calorías que tu cuerpo necesita en 24 horas para sus funciones básicas: latidos del corazón, respiración, actividad cerebral y regeneración celular.",
    porQueImporta:
      "Supone entre el 60% y el 75% de tu gasto diario. Es tu piso de seguridad: comer por debajo de este valor durante mucho tiempo puede generar fatiga y pérdida muscular.",
    datoClave:
      "Si indicas tu % de grasa o tu cintura, calculamos tu TMB con Katch-McArdle para afinar sobre tu masa magra.",
  },
  {
    id: "get",
    tabLabel: "Gasto Total",
    titulo: "Gasto Energético Total (GET / TDEE)",
    subtitulo: "Todo lo que quemas en un día sumando descanso y movimiento",
    badge: "Equilibrio",
    icon: Activity,
    color: "text-emerald-500",
    queEs:
      "Es la suma de tu metabolismo en reposo (TMB), la energía de digerir alimentos (TEF) y tu actividad física diaria.",
    porQueImporta:
      "Representa tus calorías de mantenimiento: si comes esa cantidad aproximada, tu peso se mantiene estable.",
    datoClave:
      "Tanto el déficit para bajar peso como el superávit para ganar músculo se ajustan sobre este número.",
  },
  {
    id: "tef",
    tabLabel: "Efecto TEF",
    titulo: "Efecto Térmico de los Alimentos (TEF)",
    subtitulo: "Las calorías que gasta tu digestión en procesar la comida",
    badge: "~10% del gasto",
    icon: Apple,
    color: "text-orange-500",
    queEs:
      "Masticar, digerir, absorber y almacenar nutrientes también requiere energía. Ese costo metabólico se llama TEF.",
    porQueImporta:
      "Las proteínas requieren más energía para digerirse (20–30%) que los carbohidratos (5–10%) o las grasas (0–3%).",
    datoClave:
      "Un buen aporte proteico ayuda a mantener la saciedad y suma un ligero impulso natural a tu gasto diario.",
  },
  {
    id: "actividad",
    tabLabel: "Actividad",
    titulo: "Gasto por Actividad (EAT + NEAT)",
    subtitulo: "Entrenamiento planificado frente al movimiento cotidiano",
    badge: "Movimiento",
    icon: Sparkles,
    color: "text-sky-500",
    queEs:
      "Une el ejercicio programado (EAT: gimnasio, correr, deporte) con el movimiento espontáneo del día (NEAT: caminar, subir escaleras, estar de pie).",
    porQueImporta:
      "El NEAT suele marcar la mayor diferencia entre dos personas parecidas: caminar más a diario puede sumar entre 400 y 800 kcal extra.",
    datoClave:
      "Subir tus pasos diarios es más fácil de sostener a largo plazo que depender solo de entrenamientos muy intensos.",
  },
  {
    id: "rfm",
    tabLabel: "Grasa RFM",
    titulo: "Grasa Relativa (RFM) frente al IMC",
    subtitulo: "Por qué la medida de cintura complementa a la báscula",
    badge: "Composición",
    icon: Scale,
    color: "text-indigo-500",
    queEs:
      "El IMC solo relaciona peso y altura, así que no distingue entre músculo y grasa. El índice RFM (Cedars-Sinai, 2018) usa tu cintura y estatura para estimar mejor el porcentaje graso.",
    porQueImporta:
      "La grasa en la zona abdominal está más asociada a la salud cardiovascular y metabólica que el peso total aislado.",
    datoClave:
      "Una persona con bastante masa muscular puede marcar sobrepeso en el IMC y aun así tener un % de grasa saludable.",
  },
  {
    id: "macros",
    tabLabel: "Macros",
    titulo: "Reparto de Macronutrientes (ISSN)",
    subtitulo: "Cada nutriente cumple una función distinta en tu cuerpo",
    badge: "Nutrición",
    icon: Dna,
    color: "text-teal-500",
    queEs:
      "Tus calorías se reparten en tres bloques: proteínas (construcción y recuperación), grasas (hormonas y vitaminas) y carbohidratos (energía rápida y rendimiento).",
    porQueImporta:
      "Las guías ISSN priorizan suficiente proteína (1.6–2.2 g/kg) para conservar masa muscular al perder grasa o construirla al entrenar.",
    datoClave:
      "Las grasas saludables son esenciales: no conviene bajarlas en exceso porque participan en el equilibrio hormonal.",
  },
];

export function ResultsReaderModal({
  report,
  isOpen,
  onClose,
  initialTab = "resumen",
}: Props) {
  const { perfil, imc, tmb, get } = report;
  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [activeTopic, setActiveTopic] = useState<string>("tmb");
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSpeechSupported(true);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (
      (!isOpen || activeTab !== "resumen") &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isOpen, activeTab]);

  const narrative = useMemo(() => {
    const esHombre = perfil.sexo === "masculino";
    const etiquetaHombreMujer = esHombre ? "un hombre" : "una mujer";
    const fmt = (n: number) => Math.round(n).toLocaleString("es-ES");

    let textoIMC = "";
    if (imc.clasificacion_oms.toLowerCase().includes("normal")) {
      textoIMC = `Tu Índice de Masa Corporal es de ${imc.imc_estandar.toFixed(1)} kg/m², dentro de un rango de peso saludable. Para tu estatura de ${perfil.estatura_m.toFixed(2)} m, el rango equilibrado de referencia está entre ${imc.peso_minimo_saludable_kg} y ${imc.peso_maximo_saludable_kg} kg.`;
    } else if (imc.clasificacion_oms.toLowerCase().includes("sobrepeso")) {
      textoIMC = `Tu IMC es de ${imc.imc_estandar.toFixed(1)} kg/m². Recuerda que el IMC clásico no distingue entre masa muscular y grasa. Tu rango de referencia saludable está entre ${imc.peso_minimo_saludable_kg} y ${imc.peso_maximo_saludable_kg} kg.`;
    } else if (imc.clasificacion_oms.toLowerCase().includes("obesidad")) {
      textoIMC = `Tu IMC se sitúa en ${imc.imc_estandar.toFixed(1)} kg/m². Más allá de un número en la báscula, lo clave es sumar hábitos sostenibles paso a paso. Tu rango de referencia saludable se encuentra entre ${imc.peso_minimo_saludable_kg} y ${imc.peso_maximo_saludable_kg} kg.`;
    } else {
      textoIMC = `Tu IMC es de ${imc.imc_estandar.toFixed(1)} kg/m², en la franja de bajo peso. Tu rango sugerido de referencia saludable es entre ${imc.peso_minimo_saludable_kg} y ${imc.peso_maximo_saludable_kg} kg.`;
    }

    if (imc.rfm_grasa_estimada) {
      textoIMC += ` Además, según la relación entre tu estatura y cintura (RFM), tu grasa corporal estimada ronda el ${imc.rfm_grasa_estimada}%.`;
    }

    const textoTMB = `Tu cuerpo gasta aproximadamente ${fmt(tmb.tmb_kcal)} calorías al día solo en reposo (respirar, latidos del corazón y funciones vitales). Al sumar tu actividad diaria, tu gasto total alcanza unas ${fmt(get.get_mantenimiento_kcal)} calorías para mantener tu peso estable.`;

    const diff = get.diferencia_calorica_kcal;
    let textoObjetivo = "";
    if (diff === 0) {
      textoObjetivo = `Como tu meta es mantenerte (${fmt(get.calorias_objetivo_kcal)} kcal/día), estarás en equilibrio energético. Es ideal para ganar tono y fuerza sin cambios bruscos de peso.`;
    } else if (diff < 0) {
      textoObjetivo = `Para bajar de peso, tu meta sugerida es de ${fmt(get.calorias_objetivo_kcal)} calorías al día (un déficit de ${fmt(Math.abs(diff))} kcal). Esto favorece una pérdida gradual y sostenible protegiendo tu energía y masa muscular.`;
    } else {
      textoObjetivo = `Para ganar músculo, tu meta sugerida es de ${fmt(get.calorias_objetivo_kcal)} calorías al día (un superávit de +${fmt(diff)} kcal). Aporta energía extra para construir tejido muscular evitando acumular grasa de más.`;
    }

    const ratioGKg = (get.macronutrientes.proteinas_g / perfil.peso_kg).toFixed(1);
    const textoMacros = `Para cubrir tus ${fmt(get.calorias_objetivo_kcal)} kcal diarias:
• Proteínas (${get.macronutrientes.proteinas_g.toFixed(0)} g · ${ratioGKg} g/kg): Clave para tus músculos y la saciedad (pollo, pescado, huevos, legumbres, tofu o lácteos).
• Grasas saludables (${get.macronutrientes.grasas_g.toFixed(0)} g): Importantes para tus hormonas y vitaminas (aceite de oliva, aguacate, frutos secos).
• Carbohidratos (${get.macronutrientes.carbohidratos_g.toFixed(0)} g): Tu combustible principal para el día y el entreno (arroz, patatas, avena, frutas y verduras).`;

    const textoCompleto = `Aquí tienes el resumen de tus resultados en BodyIndex.

Eres ${etiquetaHombreMujer} de ${perfil.edad} años, con ${perfil.estatura_m.toFixed(2)} m de estatura y ${perfil.peso_kg} kg de peso.

1. Tu complexión corporal:
${textoIMC}

2. Tu metabolismo:
${textoTMB}

3. Tu meta diaria:
${textoObjetivo}

4. Cómo repartir tus comidas:
${textoMacros}

Consejo: la constancia y una buena hidratación valen más que cualquier dieta restrictiva.`;

    return {
      textoIMC,
      textoTMB,
      textoObjetivo,
      textoMacros,
      textoCompleto,
    };
  }, [perfil, imc, tmb, get]);

  const handleToggleVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(narrative.textoCompleto);
      utterance.lang = "es-ES";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const spanishVoice = voices.find((v) => v.lang.startsWith("es"));
      if (spanishVoice) utterance.voice = spanishVoice;

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const handleCopy = async () => {
    try {
      if (typeof window !== "undefined") {
        await navigator.clipboard.writeText(narrative.textoCompleto);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch (e) {
      console.error("Error al copiar texto:", e);
    }
  };

  if (!isOpen) return null;

  const currentTopic = GUIDE_TOPICS.find((t) => t.id === activeTopic) || GUIDE_TOPICS[0];
  const CurrentTopicIcon = currentTopic.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Explicación de tus resultados y guía de conceptos"
    >
      <div
        className="animate-modal-in bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 rounded-[24px] max-w-2xl w-full max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera + pestañas */}
        <div className="p-4 sm:p-5 pb-3.5 border-b border-zinc-200/70 dark:border-zinc-800/80 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#b7ebce]/70 dark:bg-[#21523c] text-[#006c49] dark:text-[#4edea3]">
                {activeTab === "resumen" ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <BookOpen className="w-4 h-4" />
                )}
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-[#f4f4f5] leading-tight">
                  {activeTab === "resumen" ? "Tus resultados explicados" : "Guía de conceptos"}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                  {activeTab === "resumen"
                    ? "Lectura sencilla basada en tus datos actuales"
                    : "Qué significa cada término de forma clara"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              title="Cerrar ventana"
              aria-label="Cerrar ventana"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-[#09090b] p-1 rounded-full">
            <button
              type="button"
              onClick={() => setActiveTab("resumen")}
              className={`py-1.5 px-3 rounded-full text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === "resumen"
                  ? "bg-white dark:bg-[#27272a] text-zinc-900 dark:text-[#f4f4f5] shadow-sm font-semibold"
                  : "text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tu resumen</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("guia")}
              className={`py-1.5 px-3 rounded-full text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === "guia"
                  ? "bg-white dark:bg-[#27272a] text-zinc-900 dark:text-[#f4f4f5] shadow-sm font-semibold"
                  : "text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5]"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Guía de conceptos</span>
            </button>
          </div>
        </div>

        {/* Contenido scrolleable */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          {activeTab === "resumen" ? (
            <div key="tab-resumen" className="space-y-3.5 animate-soft-enter">
              <div className="p-4 rounded-[14px] bg-zinc-50 dark:bg-[#09090b] space-y-1">
                <div className="flex items-center gap-2 text-zinc-900 dark:text-[#f4f4f5] font-semibold text-sm">
                  <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                  <h3>1. Tu complexión y rango de peso</h3>
                </div>
                <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-[#a1a1aa] leading-relaxed">
                  {narrative.textoIMC}
                </p>
              </div>

              <div className="p-4 rounded-[14px] bg-zinc-50 dark:bg-[#09090b] space-y-1">
                <div className="flex items-center gap-2 text-zinc-900 dark:text-[#f4f4f5] font-semibold text-sm">
                  <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                  <h3>2. Tu metabolismo diario</h3>
                </div>
                <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-[#a1a1aa] leading-relaxed">
                  {narrative.textoTMB}
                </p>
              </div>

              <div className="p-4 rounded-[14px] bg-zinc-50 dark:bg-[#09090b] space-y-1">
                <div className="flex items-center gap-2 text-zinc-900 dark:text-[#f4f4f5] font-semibold text-sm">
                  <Target className="w-4 h-4 text-[#006c49] dark:text-[#4edea3] shrink-0" />
                  <h3>3. Tu meta y ritmo esperado</h3>
                </div>
                <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-[#a1a1aa] leading-relaxed">
                  {narrative.textoObjetivo}
                </p>
              </div>

              <div className="p-4 rounded-[14px] bg-zinc-50 dark:bg-[#09090b] space-y-1.5">
                <div className="flex items-center gap-2 text-zinc-900 dark:text-[#f4f4f5] font-semibold text-sm">
                  <Utensils className="w-4 h-4 text-sky-500 shrink-0" />
                  <h3>4. Cómo repartir tus comidas</h3>
                </div>
                <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-[#a1a1aa] leading-relaxed whitespace-pre-line">
                  {narrative.textoMacros}
                </p>
              </div>

              <div className="p-3.5 rounded-[14px] bg-[#b7ebce]/35 dark:bg-[#21523c]/40 text-xs text-[#1b4332] dark:text-[#91c4a8] flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-[#006c49] dark:text-[#4edea3] shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong className="font-semibold">Ten en cuenta:</strong> Este resumen es
                  orientativo y educativo. No sustituye el acompañamiento de un profesional de la
                  salud o nutrición.
                </p>
              </div>
            </div>
          ) : (
            <div key="tab-guia" className="space-y-4 animate-soft-enter">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {GUIDE_TOPICS.map((topic) => {
                  const Icon = topic.icon;
                  const isSelected = activeTopic === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setActiveTopic(topic.id)}
                      className={`py-2 px-3 rounded-[10px] text-xs font-medium transition-colors flex items-center gap-2 ${
                        isSelected
                          ? "bg-[#b7ebce] text-[#1b4332] dark:bg-[#21523c] dark:text-[#91c4a8] font-semibold"
                          : "bg-zinc-50 dark:bg-[#09090b] text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5]"
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? "text-[#006c49] dark:text-[#4edea3]" : topic.color
                        }`}
                      />
                      <span className="truncate">{topic.tabLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div
                key={currentTopic.id}
                className="p-4 sm:p-5 rounded-[14px] bg-zinc-50 dark:bg-[#09090b] space-y-3.5 animate-soft-enter"
              >
                <div className="flex items-start justify-between gap-2 border-b border-zinc-200/70 dark:border-zinc-800/70 pb-3">
                  <div className="flex items-center gap-2.5">
                    <CurrentTopicIcon className={`w-5 h-5 shrink-0 ${currentTopic.color}`} />
                    <div>
                      <h3 className="font-display text-base font-semibold text-zinc-900 dark:text-[#f4f4f5]">
                        {currentTopic.titulo}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                        {currentTopic.subtitulo}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 whitespace-nowrap shrink-0">
                    {currentTopic.badge}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs leading-relaxed">
                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono block">
                      ¿Qué es?
                    </span>
                    <p className="text-zinc-700 dark:text-zinc-300">{currentTopic.queEs}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono block">
                      ¿Para qué te sirve?
                    </span>
                    <p className="text-zinc-700 dark:text-zinc-300">{currentTopic.porQueImporta}</p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800/70 flex items-start gap-2 text-xs text-zinc-600 dark:text-[#a1a1aa]">
                  <Sparkles className="w-3.5 h-3.5 text-[#006c49] dark:text-[#4edea3] shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-zinc-900 dark:text-[#f4f4f5]">En tu plan:</strong>{" "}
                    {currentTopic.datoClave}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Barra de acciones inferior */}
        <div className="p-4 border-t border-zinc-200/70 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
          {activeTab === "resumen" ? (
            <div className="flex items-center gap-2">
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 ${
                    isSpeaking
                      ? "bg-rose-500 text-white hover:bg-rose-600"
                      : "bg-[#006c49] dark:bg-[#4edea3] text-white dark:text-[#003824] hover:opacity-90"
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Detener voz</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Escuchar</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#006c49] dark:text-[#4edea3]" />
                    <span className="text-[#006c49] dark:text-[#4edea3] font-semibold">
                      Copiado
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="sm:hidden">Copiar</span>
                    <span className="hidden sm:inline">Copiar resumen</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("resumen")}
              className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] transition-colors"
            >
              ← Volver a tu resumen
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-zinc-900 dark:bg-[#f4f4f5] hover:opacity-90 text-white dark:text-[#09090b] text-xs font-semibold transition-all ml-auto"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
