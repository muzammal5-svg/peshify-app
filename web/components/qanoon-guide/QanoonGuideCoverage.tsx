"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RequestLawButton } from "@/components/qanoon-guide/RequestLawButton";

export function QanoonGuideCoverage({ marketing = false }: { marketing?: boolean }) {
  const { t } = useTranslation();
  const acts = [
    t("qanoonGuide.coverageAct1"),
    t("qanoonGuide.coverageAct2"),
    t("qanoonGuide.coverageAct3"),
    t("qanoonGuide.coverageAct4"),
    t("qanoonGuide.coverageAct5"),
    t("qanoonGuide.coverageAct6"),
    t("qanoonGuide.coverageAct7"),
    t("qanoonGuide.coverageAct8"),
    t("qanoonGuide.coverageAct9"),
    t("qanoonGuide.coverageAct10"),
    t("qanoonGuide.coverageAct11"),
  ];
  const next = [
    t("qanoonGuide.comingNextProvincial"),
    t("qanoonGuide.comingNextJudgments"),
    t("qanoonGuide.comingNextAmendments"),
  ];

  return (
    <section
      aria-labelledby="qg-coverage-title"
      className={`min-w-0 rounded-2xl border border-border ${marketing ? "bg-card/80 p-4 sm:p-6" : "bg-card p-4 sm:p-5"}`}
    >
      <h2 id="qg-coverage-title" className="text-base font-bold text-foreground sm:text-lg">
        {t("qanoonGuide.coverageTitle")}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground" dir="auto">
        {t("qanoonGuide.coverageLine")}
      </p>
      <div className="mt-4 grid min-w-0 gap-3 md:grid-cols-2">
        <details open className="group min-w-0 rounded-xl border border-border/80 bg-secondary/30 p-3">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qg-gold)] [&::-webkit-details-marker]:hidden">
            <span>{t("qanoonGuide.availableNow")}</span>
            <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <ul className="mt-3 grid min-w-0 gap-2 sm:grid-cols-2">
            {acts.map(act => (
              <li key={act} className="min-w-0 break-words rounded-lg border border-border/70 bg-card px-3 py-2 text-xs leading-5 text-muted-foreground" dir="auto">
                {act}
              </li>
            ))}
          </ul>
        </details>
        <div className="min-w-0 rounded-xl border border-border/80 bg-secondary/30 p-3">
          <h3 className="flex min-h-11 items-center text-sm font-semibold text-foreground">
            {t("qanoonGuide.comingNext")}
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {next.map(item => (
              <li key={item} className="min-w-0 break-words rounded-lg border border-border/70 bg-card px-3 py-2 text-xs leading-5 text-muted-foreground" dir="auto">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-4 flex min-w-0 flex-col items-start gap-3 rounded-xl border border-[var(--qg-gold)]/25 bg-[var(--qg-gold)]/5 p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-foreground" dir="auto">{t("qanoonGuide.missingLaw")}</p>
        <RequestLawButton className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-[var(--qg-gold)] px-4 py-2 text-xs font-semibold text-black transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2" >
          {t("qanoonGuide.requestLaw")}
        </RequestLawButton>
      </div>
    </section>
  );
}
