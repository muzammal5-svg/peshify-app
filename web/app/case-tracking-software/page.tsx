import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Scale,
  Sparkles,
  Layers,
  Search,
  MessageSquare,
  Lock,
  Database,
  Briefcase,
  HelpCircle,
} from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";

export const metadata: Metadata = createPageMetadata({
  title: "Legal Case Tracking Software & Litigation Timeline System | DiaryLex",
  description:
    "Track active litigation cases across procedural stages: preliminary hearings, evidence, interim injunctions, arguments, and final decrees. Sync hearing orders, next dates, and decided case archives.",
  keywords: [
    "legal case tracking software",
    "court case tracking software",
    "litigation case tracker",
    "case tracking software for lawyers",
    "court case status tracking",
    "legal case history software",
    "hearing timeline tracker",
    "decided case archive software",
  ],
  alternates: {
    canonical: SITE_URL("/case-tracking-software/"),
  },
  openGraph: {
    title: "Legal Case Tracking Software & Litigation Timeline System | DiaryLex",
    description:
      "Precision litigation tracking: monitor active court stages, chronological hearing orders, statutory limitation countdowns, and archive decided judgments.",
    url: SITE_URL("/case-tracking-software/"),
    siteName: "DiaryLex",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "DiaryLex Legal Case Tracking Software" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Legal Case Tracking Software & Litigation Timeline System | DiaryLex",
    description:
      "Precision litigation tracking: monitor active court stages, chronological hearing orders, statutory limitation countdowns, and archive decided judgments.",
    images: ["/og.png"],
  },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "DiaryLex Case Tracking Software",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "url": SITE_URL("/case-tracking-software/"),
      "description":
        "Specialized legal case tracking and litigation timeline software for lawyers and law firms. Tracks procedural stages, hearing order sheets, next dates, and decided cases.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "description": "Free during early access",
        "availability": "https://schema.org/InStock",
      },
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": SITE_URL("/"),
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Features",
          "item": SITE_URL("/features/"),
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Legal Case Tracking Software",
          "item": SITE_URL("/case-tracking-software/"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is legal case tracking software?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Legal case tracking software is an administrative tool that monitors the status, procedural stage, order history, and next hearing dates of active litigation cases across courts and tribunals.",
          },
        },
        {
          "@type": "Question",
          "name": "How does DiaryLex track case stages?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Cases can be tracked across standard litigation stages: Preliminary Hearings, Framing of Issues, Evidence & Cross-Examination, Interim Relief / Injunctions, Final Arguments, and Decided/Decreed. When a case concludes, it transitions to the Decided Cases Archive.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I search past hearing notes and order sheet summaries?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Every hearing recorded in DiaryLex includes presiding judge benchmarks, courtroom action notes, interim orders, and next date reasoning, allowing counsel to review the complete chronological timeline in seconds.",
          },
        },
      ],
    },
  ],
};

const CONTAINER = "max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8";

export default function CaseTrackingSoftwarePage() {
  return (
    <div className="min-h-screen bg-[#070A12] text-[#EDE8E0] selection:bg-amber-400/20 selection:text-white font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHeader overDark />

      <main>
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="border-b border-white/[0.08] bg-black/40 py-3 text-xs text-zinc-400">
          <div className={CONTAINER}>
            <ol className="flex items-center gap-2 list-none p-0 m-0">
              <li>
                <Link href="/" className="hover:text-amber-300 transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3 text-zinc-600" />
              </li>
              <li>
                <Link href="/features/" className="hover:text-amber-300 transition-colors">
                  Features
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3 text-zinc-600" />
              </li>
              <li>
                <span className="text-zinc-200 font-medium" aria-current="page">
                  Legal Case Tracking Software
                </span>
              </li>
            </ol>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden border-b border-white/[0.08]">
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-primary/15 rounded-full blur-[100px]" />
          </div>

          <div className={`${CONTAINER} relative z-10 text-center`}>
            <div className="mb-6 flex justify-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 text-xs font-semibold text-amber-300">
                <Layers className="w-3.5 h-3.5" />
                <span>Procedural Timeline &amp; Litigation Progression Engine</span>
              </div>
            </div>

            <h1 className="font-heading font-bold text-3xl sm:text-5xl md:text-6xl leading-[1.15] tracking-tight text-white mb-6 max-w-4xl mx-auto">
              Legal Case Tracking Software for Court Litigation
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed mb-8">
              Track active lawsuits from initial institution to final decree. Monitor procedural stages, chronological order sheets, interim relief, next hearing fixtures, and historical case archives in one system.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/20"
              >
                <span>Track Your Cases Free</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/court-hearing-diary/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
              >
                <span>See Court Diary Integration</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="py-20 md:py-28 border-b border-white/[0.08]">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Litigation Lifecycle
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Follow Every Case Through Every Procedural Milestone
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Layers className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Stage-by-Stage Tracking</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Track litigation across distinct stages: Preliminary Notice, Written Statement, Framing of Issues, Evidence, Interim Injunctions, Final Arguments, and Decided.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Chronological Hearing History</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Review complete order summaries and bench remarks from every past hearing. Build stronger legal arguments with full historical context at your fingertips.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Running vs. Decided Separation</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Keep active matters separated from concluded files. Archive decided cases with final judgment notes for future precedent and appellate reference.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Certified Copy &amp; Appeal Tracking</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Track dates of application and receipt for certified copies to accurately calculate statutory limitation periods for civil revisions and appeals.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">1-Click Client Progress Notices</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Send accurate hearing progression updates to clients via WhatsApp in one tap immediately after the case is adjourned or decided.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Privileged &amp; Isolated Data</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Row-level security ensures your case dockets and litigation progress records are shielded from opposing counsel and other firms.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 md:py-28 text-center bg-gradient-to-b from-[#070A12] to-[#0B1B3A]">
          <div className={CONTAINER}>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
              Start Tracking Your Litigation Matters with DiaryLex
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl mx-auto mb-8">
              Join lawyers who never lose track of a case stage or hearing order. Free during early access.
            </p>
            <Link
              href="/register/"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-xl shadow-amber-500/20"
            >
              <span>Get Free Early Access</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
      <FloatingWhatsApp />
    </div>
  );
}
