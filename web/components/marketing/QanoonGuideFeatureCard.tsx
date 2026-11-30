"use client";

import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { useTranslation } from "react-i18next";

export function QanoonGuideFeatureCard() {
  const { t } = useTranslation();
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-amber-300/20 bg-gradient-to-b from-amber-300/[0.08] to-white/[0.01] p-6 transition hover:border-amber-300/40 sm:p-7">
      <div>
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
          <Scale aria-hidden="true" className="h-5 w-5" />
        </div>
        <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-2 py-1 text-[10px] font-semibold text-amber-200">{t("marketing.qgBadge")}</span>
        <h3 className="mt-4 text-lg font-bold text-white">{t("marketing.qgFeatureTitle")}</h3>
        <p className="mb-6 mt-2 text-xs leading-relaxed text-slate-300">{t("marketing.qgFeatureText")}</p>
      </div>
      <Link href="/features/qanoon-guide/" className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200">
        {t("marketing.qgFeatureLink")} <ArrowRight aria-hidden="true" className="h-3 w-3 rtl:rotate-180" />
      </Link>
    </article>
  );
}
