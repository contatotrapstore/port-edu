"use client";

import Link from "next/link";
import WorkanaLink from "@/components/workana/WorkanaLink";
import { useLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import BrandMark from "@/components/BrandMark";

/**
 * Header fixo das páginas de case.
 *
 * Mantém o próximo passo no mesmo canal dos CTAs do conteúdo e do autor.
 */
export default function CaseHeader({ source }: { source: string }) {
  const locale = useLocale();

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0a0a0a]/80 backdrop-blur-md">
      <div className="mx-auto max-w-3xl px-5 md:px-8 h-14 flex items-center justify-between gap-4">
        <Link href={locale === "en" ? "/en" : "/"} className="shrink-0 opacity-80 hover:opacity-100 transition-opacity">
          <BrandMark size={24} />
        </Link>
        <WorkanaLink
          location={`${source}_header`}
          className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 py-2 rounded-md bg-[#17cfc0] text-black text-[12px] font-bold text-center hover:bg-[#81d8d0] transition-colors"
        >
          {t(locale, "case.profile")} <span aria-hidden>↗</span>
        </WorkanaLink>
      </div>
    </header>
  );
}
