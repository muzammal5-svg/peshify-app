import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Scale,
  Sparkles,
  Smartphone,
  FileText,
  Search,
  MessageSquare,
  Lock,
  Database,
  Layers,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";

export const metadata: Metadata = createPageMetadata({
  title: "Advocate Diary Management Software | Digital Court Diary | DiaryLex",
  description:
    "Modern advocate diary management software for lawyers and counsel. Replace paper court diaries (roznamcha) with automated daily cause lists, next hearing dates, and court bench schedules on mobile and desktop.",
  keywords: [
    "advocate diary software",
    "advocate diary management software",
    "digital court diary",
    "lawyer case diary app",
    "wakeel case diary",
    "advocate court diary app",
    "digital advocate diary",
    "court hearing diary software",
  ],
  alternates: {
    canonical: SITE_URL("/advocate-diary-software/"),
  },
  openGraph: {
    title: "Advocate Diary Management Software | Digital Court Diary | DiaryLex",
    description:
      "Replace paper court registers with modern advocate diary software. Track daily hearings, court benchmarks, next dates, and limitation periods from anywhere.",
    url: SITE_URL("/advocate-diary-software/"),
    siteName: "DiaryLex",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "DiaryLex Advocate Diary Management Software" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Advocate Diary Management Software | Digital Court Diary | DiaryLex",
    description:
      "Replace paper court registers with modern advocate diary software. Track daily hearings, court benchmarks, next dates, and limitation periods from anywhere.",
    images: ["/og.png"],
  },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "DiaryLex Advocate Diary Software",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "url": SITE_URL("/advocate-diary-software/"),
      "description":
        "Digital advocate diary and court schedule software designed for litigation lawyers and advocates. Organizes daily court appearances, interim orders, next dates, and cause lists.",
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
          "name": "Advocate Diary Software",
          "item": SITE_URL("/advocate-diary-software/"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is an advocate diary software?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Advocate diary software is a digital solution that replaces physical paper court diaries (commonly called wakeel case diaries or roznamcha). It enables advocates to record case fixtures, courtroom numbers, presiding judges, interim orders, and next hearing dates in a secure cloud application accessible on mobile phones, tablets, and computers.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I access my advocate court diary from my smartphone while in court?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. DiaryLex is fully responsive and functions as a Progressive Web App (PWA). You can view your morning cause list, search past hearing orders, and update next dates directly from your smartphone while standing before the court bench.",
          },
        },
        {
          "@type": "Question",
          "name": "How does a digital advocate diary prevent missed hearing dates?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "In a paper diary, cases adjourned months in advance can easily be overlooked. DiaryLex automatically indexes future dates and compiles your daily morning cause list dynamically, ensuring zero forgotten or overlooked hearings.",
          },
        },
        {
          "@type": "Question",
          "name": "Can my chamber associates and clerks update the advocate diary?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. DiaryLex provides role-based access. Associates and court clerks can be granted access to record next dates, file interim orders, and prepare daily boards while senior advocates retain supervisory control.",
          },
        },
      ],
    },
  ],
};

const CONTAINER = "max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8";

export default function AdvocateDiarySoftwarePage() {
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
                  Advocate Diary Software
                </span>
              </li>
            </ol>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden border-b border-white/[0.08]">
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-amber-500/10 rounded-full blur-[100px]" />
          </div>

          <div className={`${CONTAINER} relative z-10 text-center`}>
            <div className="mb-6 flex justify-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 text-xs font-semibold text-amber-300">
                <BookOpen className="w-3.5 h-3.5" />
                <span>The Modern Alternative to Bound Paper Registers (Roznamcha)</span>
              </div>
            </div>

            <h1 className="font-heading font-bold text-3xl sm:text-5xl md:text-6xl leading-[1.15] tracking-tight text-white mb-6 max-w-4xl mx-auto">
              Advocate Diary Software Designed for the Courtroom
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed mb-8">
              Never flip through hundreds of dog-eared register pages again. DiaryLex puts your entire active court docket, daily morning cause list, interim orders, and next hearing fixtures into your pocket.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/20"
              >
                <span>Digitize Your Advocate Diary</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/court-hearing-diary/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
              >
                <span>Explore Hearing Cause Lists</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="py-20 md:py-28 border-b border-white/[0.08]">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Engineered for Active Advocates
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Why Advocates Are Retiring Physical Court Registers
              </h2>
              <p className="text-sm text-zinc-400 mt-3">
                Experience the speed, reliability, and peace of mind of a synchronized digital advocate diary.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Courtroom Pocket Access</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Open your diary while standing in the courtroom. Check previous order sheets, judge benchmarks, and opposing counsel details without carrying heavy bundles of registers.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Automated Morning Cause Board</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Every morning, wake up to your consolidated cause board sorted by courtroom, bench, and hearing sequence. Never scramble to check where you must appear first.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Instant Case Search</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Search by party name, suit number, court room, or client phone in milliseconds. Find records from three years ago as quickly as yesterday&apos;s hearing.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Future Date Indexing</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Cases adjourned six months out are safely indexed in the cloud. When the hearing approaches, DiaryLex automatically surfaces the matter on your cause list.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">1-Click Client Hearing Notices</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Log the adjournment and tap once to dispatch a pre-formatted WhatsApp hearing summary directly to the client with the new date and courtroom benchmarks.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Zero Lost Records</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Paper registers can be stolen, drenched in rain, or misplaced in court corridors. DiaryLex is securely backed up in encrypted cloud storage with strict confidentiality.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-20 md:py-28 border-b border-white/[0.08]">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Advocate Inquiries
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Advocate Diary Software FAQs
              </h2>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">How difficult is it to migrate from a paper court diary?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Most advocates migrate in a single evening. Simply enter your active cases and their next scheduled hearing dates. As cases come up in court each morning, you record the proceedings in DiaryLex, and your digital diary becomes your permanent system.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">Does the advocate diary work across different court tiers?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Yes. DiaryLex is designed to adapt to any court level: Supreme Courts, High Courts (Principal Seat and Benches), District and Sessions Courts, Civil and Magistrate Courts, Special Tribunals, and Arbitration Forums.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">What happens if my phone battery dies in court?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Because DiaryLex is cloud-synchronized, you can log in from any associate&apos;s phone, chamber tablet, or court library laptop with your credentials. Your records are never locked inside a single physical device.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 md:py-28 text-center bg-gradient-to-b from-[#070A12] to-[#0B1B3A]">
          <div className={CONTAINER}>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
              Step Into the Modern Courtroom with DiaryLex
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl mx-auto mb-8">
              Join legal counsel who have retired paper registers. Set up your digital advocate diary in two minutes.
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
