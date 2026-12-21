"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { LandingPreviewCard } from "@/components/LandingPreviewCard";
import { AmbientBackground } from "@/components/AmbientBackground";
import { useTheme } from "@/lib/useTheme";
import { ArrowRight } from "lucide-react";

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [isLeaving, setIsLeaving] = useState(false);

  // Mantener compatibilidad con enlaces compartidos antiguos en /?peso=...
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("peso") || params.has("estatura") || params.has("edad")) {
      router.replace(`/calculadora${window.location.search}`);
    }
  }, [router]);

  const handleGoToCalculator = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    e.preventDefault();
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(() => {
      router.push("/calculadora");
    }, 190);
  };

  return (
    <div className="relative isolate min-h-screen w-full overflow-x-hidden bg-[#f9fafb] dark:bg-[#09090b] text-zinc-900 dark:text-[#f4f4f5] flex flex-col justify-between">
      <AmbientBackground />

      <div
        className={`relative z-10 flex flex-col justify-between flex-1 transition-all duration-200 ease-out ${
          isLeaving ? "opacity-0 -translate-y-2 scale-[0.99]" : "opacity-100 translate-y-0 scale-100"
        }`}
      >
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          ctaHref="/calculadora"
          ctaLabel="Ir a la calculadora"
          onCtaClick={handleGoToCalculator}
        />

      <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-10 py-8 sm:py-16 flex flex-col gap-14 sm:gap-24 flex-1">
        {/* Hero editorial centrado */}
        <section
          aria-label="Presentación"
          className="animate-soft-enter flex flex-col items-center text-center gap-5 sm:gap-6 max-w-3xl mx-auto pt-2 sm:pt-6"
        >
          <h1 className="font-display text-[34px] sm:text-[56px] font-bold tracking-tight leading-[1.08] text-zinc-900 dark:text-[#f4f4f5] text-balance">
            Tu plan diario de calorías y macros, sin ruido ni complicaciones.
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-[#a1a1aa] leading-relaxed max-w-xl text-pretty">
            Una calculadora serena pensada para personas reales: descubre cuánta energía necesitas y
            cómo equilibrar tu comida en segundos.
          </p>
          <div className="flex flex-col items-center gap-3 pt-2">
            <Link
              href="/calculadora"
              onClick={handleGoToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#006c49] dark:bg-[#4edea3] text-white dark:text-[#003824] text-sm font-semibold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out"
            >
              <span>Calcular mi plan gratis</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
            <span className="text-xs font-medium text-zinc-500 dark:text-[#a1a1aa]">
              Sin registro · Sin anuncios · Código abierto
            </span>
          </div>
        </section>

        {/* Vista previa animada con perfiles reales */}
        <section
          aria-label="Ejemplos reales de Tu plan diario"
          className="animate-soft-reveal max-w-4xl mx-auto w-full"
          style={{ animationDelay: "90ms" }}
        >
          <LandingPreviewCard />
        </section>

        {/* Cómo funciona en 3 pasos (minimalista y escaneable) */}
        <section
          aria-label="Cómo funciona en 3 pasos"
          className="animate-soft-enter max-w-4xl mx-auto w-full flex flex-col gap-10"
          style={{ animationDelay: "160ms" }}
        >
          <div className="text-center flex flex-col gap-1.5">
            <h2 className="font-display text-3xl sm:text-[34px] font-semibold tracking-tight text-zinc-900 dark:text-[#f4f4f5]">
              Cómo funciona en 3 pasos
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-[#a1a1aa]">
              Tres pasos breves para descubrir tu plan diario.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col gap-1.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#f4f4f5]">
                1. Tus datos básicos
              </h3>
              <p className="text-sm text-zinc-600 dark:text-[#a1a1aa] leading-relaxed">
                Sexo, edad, peso y estatura.
              </p>
            </div>

            <div className="flex flex-col gap-1.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#f4f4f5]">
                2. Tu actividad
              </h3>
              <p className="text-sm text-zinc-600 dark:text-[#a1a1aa] leading-relaxed">
                Tu movimiento semanal, en lenguaje claro.
              </p>
            </div>

            <div className="flex flex-col gap-1.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#f4f4f5]">
                3. Tu objetivo y tu plan
              </h3>
              <p className="text-sm text-zinc-600 dark:text-[#a1a1aa] leading-relaxed">
                Elige tu meta y obtén tus calorías y macros al instante.
              </p>
            </div>
          </div>

          {/* Franja abierta y coherente de rigor científico (sin caja pesada) */}
          <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-10 flex flex-col gap-6">
            <p className="text-center text-xs font-medium tracking-wide text-zinc-500 dark:text-[#a1a1aa]">
              Respaldado por fórmulas validadas en nutrición
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-xs sm:text-[13px] font-medium text-[#006c49] dark:text-[#4edea3]">
                  Mifflin-St Jeor
                </span>
                <span className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                  Gasto basal
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-xs sm:text-[13px] font-medium text-[#006c49] dark:text-[#4edea3]">
                  Katch-McArdle
                </span>
                <span className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                  Masa magra
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-xs sm:text-[13px] font-medium text-[#006c49] dark:text-[#4edea3]">
                  Oxford / Henry
                </span>
                <span className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                  Edad y Nuevo IMC
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-xs sm:text-[13px] font-medium text-[#006c49] dark:text-[#4edea3]">
                  ISSN
                </span>
                <span className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
                  Macronutrientes
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CTA final centrado */}
        <section
          aria-label="Llamado a la acción final"
          className="flex flex-col items-center text-center gap-4 py-2 sm:py-4"
        >
          <h2 className="font-display text-3xl sm:text-[34px] font-semibold tracking-tight text-zinc-900 dark:text-[#f4f4f5]">
            ¿Listo para conocer tu plan diario?
          </h2>
          <Link
            href="/calculadora"
            onClick={handleGoToCalculator}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#006c49] dark:bg-[#4edea3] text-white dark:text-[#003824] text-sm font-semibold hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out"
          >
            <span>Ir a la calculadora</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </section>
      </main>

      {/* Pie minimalista */}
      <footer className="w-full max-w-[1200px] mx-auto px-4 sm:px-10 pb-8 pt-6 border-t border-zinc-200/70 dark:border-zinc-800/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500 dark:text-[#a1a1aa] text-center sm:text-left">
        <span>BodyIndex · Licencia MIT · Sin registro · Tus datos se guardan solo en tu navegador</span>
        <span>Estimaciones científicas orientativas</span>
      </footer>
      </div>
    </div>
  );
}
