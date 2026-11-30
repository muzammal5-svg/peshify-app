"use client";

import { useTranslation } from "react-i18next";
import { FOUNDER_PROFILE } from "@/lib/siteConfig";

export function FounderSection() {
  const { t } = useTranslation();
  return (
    <section className="py-16 border-b border-white/[0.08]" aria-labelledby="founder-heading">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">{t("marketing.founderSection")}</span>
        <h2 id="founder-heading" className="mt-3 text-2xl font-bold text-white sm:text-3xl">{t("marketing.founderName")}</h2>
        <p className="mt-2 text-sm text-zinc-300">{t("marketing.founderRole")}</p>
        {FOUNDER_PROFILE.bio ? <p className="mt-4 text-sm leading-relaxed text-zinc-400">{FOUNDER_PROFILE.bio}</p> : null}
      </div>
    </section>
  );
}
