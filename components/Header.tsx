"use client";

import React from "react";
import Link from "next/link";
import { Github, ArrowUpRight, Sun, Moon } from "lucide-react";
import { Logo } from "@/components/Logo";

interface Props {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onReset?: () => void;
  logoHref?: string;
  ctaHref?: string;
  ctaLabel?: string;
  onCtaClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function Header({
  theme,
  onToggleTheme,
  onReset,
  logoHref = "/",
  ctaHref,
  ctaLabel,
  onCtaClick,
}: Props) {
  return (
    <header className="w-full max-w-[1280px] mx-auto px-4 sm:px-10 py-4 sm:py-5 flex items-center justify-between gap-2 sm:gap-3">
      <Link
        href={logoHref}
        onClick={(e) => {
          if (onReset) {
            e.preventDefault();
            onReset();
          }
        }}
        className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006c49] dark:focus-visible:ring-[#4edea3] shrink-0"
      >
        <Logo size={32} className="w-8 h-8 shrink-0" />
        <span className="font-display text-[22px] font-semibold tracking-tight text-zinc-900 dark:text-[#f4f4f5]">
          bodyindex
        </span>
      </Link>

      <div className="flex items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Cambiar entre modo oscuro y claro"
          title={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006c49] dark:focus-visible:ring-[#4edea3]"
        >
          {theme === "dark" ? (
            <Sun className="w-[18px] h-[18px]" />
          ) : (
            <Moon className="w-[18px] h-[18px]" />
          )}
        </button>

        <a
          href="https://github.com/chacaejosue/body-index"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ver repositorio en GitHub"
          className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full text-xs font-medium text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-[#f4f4f5] hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors"
        >
          <Github className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span className="hidden sm:inline">GitHub</span>
          <ArrowUpRight className={`w-3.5 h-3.5 opacity-70 ${ctaHref ? "hidden sm:inline" : ""}`} />
        </a>

        {ctaHref && ctaLabel && (
          <Link
            href={ctaHref}
            onClick={onCtaClick}
            className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 rounded-full bg-zinc-200/80 dark:bg-[#1c1c1f] hover:bg-zinc-300/80 dark:hover:bg-[#27272a] text-xs sm:text-sm font-semibold text-zinc-900 dark:text-[#f4f4f5] transition-all duration-200 ease-out whitespace-nowrap"
          >
            <span className="sm:hidden">Calcular</span>
            <span className="hidden sm:inline">{ctaLabel}</span>
          </Link>
        )}
      </div>
    </header>
  );
}
