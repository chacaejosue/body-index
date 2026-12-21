import React from "react";

interface Props {
  variant?: "landing" | "calculator";
  emphasized?: boolean;
}

export function AmbientBackground({ variant = "landing", emphasized = false }: Props) {
  if (variant === "calculator") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0 no-print"
      >
        {/* Capa 1: Atmósfera diagonal propia (se acentúa con suavidad al revelar resultados) */}
        <div
          className={`absolute inset-0 bg-calculator-atmosphere transition-opacity duration-700 ease-out ${
            emphasized ? "opacity-0" : "opacity-100"
          }`}
        />
        <div
          className={`absolute inset-0 bg-calculator-atmosphere-active transition-opacity duration-700 ease-out ${
            emphasized ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Capa 2: Grano fino mate táctil (sin líneas que compitan con el texto editorial) */}
        <div className="bg-grain-subtle absolute inset-0 opacity-[0.028] dark:opacity-[0.036] mix-blend-overlay dark:mix-blend-soft-light" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0 no-print"
    >
      {/* Capa 1: Luz cenital neutra ultra-suave con leve halo superior */}
      <div className="absolute inset-0 bg-zenith-glow" />

      {/* Capa 2: Arcos biométricos concéntricos inspirados en el arco del isotipo */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 w-full h-[900px] text-zinc-900 dark:text-white opacity-[0.055] dark:opacity-[0.045]"
        style={{
          maskImage:
            "radial-gradient(68% 68% at 50% 8%, black 18%, rgba(0,0,0,0.45) 55%, transparent 92%)",
          WebkitMaskImage:
            "radial-gradient(68% 68% at 50% 8%, black 18%, rgba(0,0,0,0.45) 55%, transparent 92%)",
        }}
      >
        <circle cx="720" cy="40" r="260" stroke="currentColor" strokeWidth="1" />
        <circle cx="720" cy="40" r="410" stroke="currentColor" strokeWidth="1" />
        <circle cx="720" cy="40" r="560" stroke="currentColor" strokeWidth="1" />
        <circle cx="720" cy="40" r="720" stroke="currentColor" strokeWidth="1" />
        <path
          d="M 180 420 A 560 560 0 0 1 1260 420"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeDasharray="3 10"
          opacity="0.7"
        />
      </svg>

      {/* Capa 3: Grano fino mate que elimina la sensación plana del negro/blanco digital */}
      <div className="bg-grain-subtle absolute inset-0 opacity-[0.03] dark:opacity-[0.04] mix-blend-overlay dark:mix-blend-soft-light" />
    </div>
  );
}
