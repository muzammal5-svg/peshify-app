"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Languages, Search, Scale } from "lucide-react";
import { useTranslation } from "react-i18next";
import { QanoonGuideCoverage } from "@/components/qanoon-guide/QanoonGuideCoverage";

const wrap = "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8";

export function QanoonGuideMarketing() {
  const { t } = useTranslation();
  const featureCards = [
    { icon: Search, title: t("marketing.qgLookupTitle"), copy: t("marketing.qgLookupText") },
    { icon: FileText, title: t("marketing.qgSourcesTitle"), copy: t("marketing.qgSourcesText") },
    { icon: Languages, title: t("marketing.qgLanguagesTitle"), copy: t("marketing.qgLanguagesText") },
  ];
  const steps = [
    t("marketing.qgHowOne"),
    t("marketing.qgHowTwo"),
    t("marketing.qgHowThree"),
  ];
  const faq = [
    [t("marketing.qgFaqQ1"), t("marketing.qgFaqA1")],
    [t("marketing.qgFaqQ2"), t("marketing.qgFaqA2")],
    [t("marketing.qgFaqQ3"), t("marketing.qgFaqA3")],
  ];
  return (
    <main className="min-h-screen bg-[#070A12] text-[#EDE8E0]">
      <section className="relative overflow-hidden border-b border-white/10 px-4 py-20 text-center sm:py-28">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 mx-auto h-64 max-w-3xl rounded-full bg-amber-400/10 blur-3xl" />
        <div className={`${wrap} relative`}>
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-gradient-to-br from-amber-200/20 to-amber-600/10 text-amber-300 shadow-[0_0_36px_rgba(245,158,11,0.12)]">
            <Scale aria-hidden="true" className="h-7 w-7" />
          </div>
          <p className="mx-auto mb-5 inline-flex rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-200">
            {t("marketing.qgBadge")}
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Qanoon Guide</h1>
          <p className="mx-auto mt-5 max-w-3xl text-xl leading-relaxed text-amber-100 sm:text-2xl">
            {t("marketing.qgHeadline")}
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            {t("marketing.qgIntro")}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/auth/sign-in/" className="btn-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 font-semibold">
              {t("marketing.qgSignIn")} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link href="/contact/" className="btn-secondary inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 px-6 font-semibold text-white">
              {t("marketing.qgEarlyAccess")}
            </Link>
          </div>
          <p className="mt-7 text-xs text-zinc-400">{t("marketing.qgFounder")}</p>
        </div>
      </section>

      <section className={`${wrap} grid gap-8 py-16 md:grid-cols-3 md:py-20`}>
        {featureCards.map(({ icon: FeatureIcon, title, copy }) => {
          return (
            <article key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <FeatureIcon aria-hidden="true" className="mb-4 h-6 w-6 text-amber-300" />
              <h2 className="text-lg font-bold text-white">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{copy}</p>
            </article>
          );
        })}
      </section>

      <section className="border-y border-white/10 bg-white/[0.02] py-16">
        <div className={`${wrap} grid gap-10 lg:grid-cols-2`}>
          <QanoonGuideCoverage marketing />
          <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <BookOpen aria-hidden="true" className="h-5 w-5 text-amber-300" />
              {t("marketing.qgBetaTitle")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">{t("marketing.qgBetaCopy")}</p>
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">{t("marketing.qgVerify")}</p>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20`}>
        <h2 className="text-2xl font-bold text-white">{t("marketing.qgHowTitle")}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step} className="rounded-xl border border-white/10 p-5 text-sm leading-relaxed text-zinc-300">
              <span className="mb-3 block text-xs font-bold text-amber-300">0{index + 1}</span>{step}
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-white/10 bg-white/[0.02] py-16">
        <div className={`${wrap} max-w-4xl`}>
          <h2 className="text-2xl font-bold text-white">{t("marketing.qgFaqTitle")}</h2>
          <div className="mt-6 divide-y divide-white/10">
            {faq.map(([question, answer]) => (
              <article key={question} className="py-5">
                <h3 className="font-semibold text-white">{question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">{answer}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 flex items-center gap-2 text-xs text-zinc-400">
            <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
            {t("marketing.qgDisclaimer")}
          </p>
        </div>
      </section>
    </main>
  );
}
