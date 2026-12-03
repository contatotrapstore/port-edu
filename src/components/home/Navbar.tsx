"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { m } from "framer-motion";
import { chapters } from "@/lib/constants";
import { track } from "@vercel/analytics";
import { useLocale } from "@/lib/locale";
import { t, chaptersLabels } from "@/lib/i18n";

/** PT | EN switch — links to the same pathname with/without the /en prefix. */
function LocaleToggle({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname() ?? "/";
  const otherHref =
    locale === "en"
      ? pathname.replace(/^\/en(?=\/|$)/, "") || "/"
      : pathname === "/"
        ? "/en"
        : `/en${pathname}`;

  return (
    <Link
      href={otherHref}
      onClick={() => track("locale_toggle", { to: locale === "en" ? "pt" : "en" })}
      className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-white/10 hover:border-white/25 transition-colors text-[10px] font-[family-name:var(--font-jetbrains-mono)] font-bold tracking-[1px] ${className}`}
    >
      <span className={locale === "pt" ? "text-[#81d8d0]" : "text-white/65"}>PT</span>
      <span className="text-white/65">|</span>
      <span className={locale === "en" ? "text-[#81d8d0]" : "text-white/65"}>EN</span>
      <span className="sr-only">{locale === "en" ? " — Ver em português" : " — View in English"}</span>
    </Link>
  );
}

// --- Navbar ---
export default function Navbar({
  currentChapter,
  onChapterClick,
}: {
  currentChapter: number;
  onChapterClick: (i: number) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const locale = useLocale();
  const labels = chaptersLabels[locale];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-30 px-6 md:px-10 py-4 md:py-5 flex justify-between items-center backdrop-blur-xl bg-[#0a0a0a]/80 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2.5" aria-label="EDevsHub" role="img">
            <svg viewBox="0 0 48 48" className="h-6 w-auto md:h-7 text-white" aria-hidden="true">
              <path fill="currentColor" d="M4 4h26l-6 7H11v26h13l6 7H4z" />
              <path fill="currentColor" d="M37 4h7v40h-7z" />
              <path fill="#17cfc0" d="M11 20.5h26v7H11z" />
            </svg>
            <span className="font-display text-base md:text-lg font-bold tracking-tight text-white">EDevs<span className="text-[#17cfc0]">Hub</span></span>
          </span>
          <span className="hidden md:flex items-center gap-1.5 text-[10px] font-[family-name:var(--font-jetbrains-mono)] text-[#81d8d0]/80 ml-4 border-l border-white/[0.06] pl-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#81d8d0] animate-pulse" />
            {t(locale, "nav.available")}
          </span>
        </div>

        {/* Desktop nav */}
        <ul className="hidden md:flex gap-6">
          {chapters.map((ch, i) => (
            <li key={ch.id}>
              <button
                onClick={() => onChapterClick(i)}
                aria-current={currentChapter === i ? "page" : undefined}
                className={`relative text-[11px] uppercase tracking-[2px] font-[family-name:var(--font-jetbrains-mono)] py-2 transition-all duration-300 ${
                  currentChapter === i
                    ? "text-white"
                    : "text-white/50 hover:text-white/80"
                }`}
              >
                {labels[i] ?? ch.label}
                {currentChapter === i && (
                  <span className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                )}
              </button>
            </li>
          ))}
        </ul>

        {/* Persistent hire CTA + locale toggle */}
        <div className="hidden md:flex items-center gap-2 ml-4">
          <LocaleToggle />
          <Link href="/contratar" className={"inline-flex items-center gap-1.5 h-8 px-4 rounded-md bg-[#17cfc0] text-black text-[10px] font-[family-name:var(--font-jetbrains-mono)] font-bold uppercase tracking-[1.5px] hover:bg-[#81d8d0] transition-colors shrink-0"}>
            {t(locale, "nav.quote")} →
          </Link>
        </div>

        {/* Mobile: locale toggle + compact CTA + hamburger */}
        <div className="md:hidden flex items-center gap-2">
          <LocaleToggle />
          <Link href="/contratar" className={"inline-flex items-center h-8 px-3 rounded-md bg-[#17cfc0] text-black text-[10px] font-[family-name:var(--font-jetbrains-mono)] font-bold uppercase tracking-[1px]"}>
            {t(locale, "nav.quote")}
          </Link>
        <button
          className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-1.5 p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span className={`block w-5 h-px bg-white transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-[4px]" : ""}`} />
          <span className={`block w-5 h-px bg-white transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block w-5 h-px bg-white transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-[4px]" : ""}`} />
        </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <m.div
          className="fixed inset-0 z-40 bg-[#0a0a0a]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {chapters.map((ch, i) => (
            <button
              key={ch.id}
              onClick={() => { onChapterClick(i); setMenuOpen(false); }}
              aria-current={currentChapter === i ? "page" : undefined}
              className={`text-lg font-[family-name:var(--font-jetbrains-mono)] uppercase tracking-[4px] transition-colors ${
                currentChapter === i ? "text-white" : "text-white/55"
              }`}
            >
              <span className="text-[#81d8d0] mr-2">0{i + 1}</span>
              {labels[i] ?? ch.label}
            </button>
          ))}
          <button
            onClick={() => setMenuOpen(false)}
            className="mt-8 text-xs font-[family-name:var(--font-jetbrains-mono)] text-white/20 uppercase tracking-[3px]"
          >
            [ {t(locale, "nav.close")} ]
          </button>
        </m.div>
      )}
    </>
  );
}
