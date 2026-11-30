import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Briefcase,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Scale,
  Sparkles,
  Users,
  FileText,
  Search,
  MessageSquare,
  Lock,
  Database,
  Layers,
  HelpCircle,
} from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";

export const metadata: Metadata = createPageMetadata({
  title: "Legal Case Management Software for Lawyers & Law Firms | DiaryLex",
  description:
    "Comprehensive legal case management software engineered for advocates, litigation counsel, and law practices. Organize case files, court dockets, hearing records, and client updates in one secure workspace.",
  keywords: [
    "legal case management software",
    "case management software for lawyers",
    "lawyer case management software",
    "litigation case management",
    "legal practice management software",
    "law firm litigation software",
    "digital court case management",
    "advocate case management app",
  ],
  alternates: {
    canonical: SITE_URL("/legal-case-management-software/"),
  },
  openGraph: {
    title: "Legal Case Management Software for Lawyers & Law Firms | DiaryLex",
    description:
      "Modern litigation management for advocates and law practices: centralize case dockets, track court hearing timelines, automate cause lists, and safeguard attorney-client privilege.",
    url: SITE_URL("/legal-case-management-software/"),
    siteName: "DiaryLex",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "DiaryLex Legal Case Management Software" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Legal Case Management Software for Lawyers & Law Firms | DiaryLex",
    description:
      "Modern litigation management for advocates and law practices: centralize case dockets, track court hearing timelines, automate cause lists, and safeguard attorney-client privilege.",
    images: ["/og.png"],
  },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "DiaryLex Legal Case Management Software",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "url": SITE_URL("/legal-case-management-software/"),
      "description":
        "Cloud-based legal case management software for litigation lawyers, advocates, and law firms. Features include digital case dockets, court hearing tracking, statutory limitation countdowns, and chamber accounting.",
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
          "name": "Legal Case Management Software",
          "item": SITE_URL("/legal-case-management-software/"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is legal case management software?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Legal case management software is a specialized application designed for lawyers and law practices to organize active litigation, store case files and pleadings, track upcoming court hearing dates, manage statutory deadlines, and maintain client communications in one centralized system.",
          },
        },
        {
          "@type": "Question",
          "name": "How does DiaryLex help lawyers manage litigation cases?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "DiaryLex structures litigation workflows with digital case records, automated daily morning cause lists, chronological hearing histories, interim order logs, statutory limitation countdowns, and 1-click WhatsApp progress updates to clients.",
          },
        },
        {
          "@type": "Question",
          "name": "Is client data kept private between different law firms?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. DiaryLex enforces strict chamber-level database isolation using PostgreSQL Row-Level Security (RLS). Case records, client information, and notes entered by one firm or chamber are completely invisible and inaccessible to any other user or practice.",
          },
        },
        {
          "@type": "Question",
          "name": "Can multiple associates and clerks collaborate on the same case files?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. DiaryLex supports role-based team management with dedicated permissions for Firm Owners, Admins, Advocates/Associates, and Clerks. Team members can view assigned cases, update next dates, and share daily cause boards securely.",
          },
        },
      ],
    },
  ],
};

const CONTAINER = "max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8";

export default function LegalCaseManagementSoftwarePage() {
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
                  Legal Case Management Software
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
                <Sparkles className="w-3.5 h-3.5" />
                <span>Executive Case Operating System for Legal Practitioners</span>
              </div>
            </div>

            <h1 className="font-heading font-bold text-3xl sm:text-5xl md:text-6xl leading-[1.15] tracking-tight text-white mb-6 max-w-4xl mx-auto">
              Legal Case Management Software Built for Litigation Lawyers
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed mb-8">
              Consolidate case records, court hearing dates, interim orders, pleadings, and client communications into one intelligent workspace. Built for independent advocates, senior chambers, and multi-associate law practices.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/20"
              >
                <span>Start Free In Early Access</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/court-hearing-diary/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
              >
                <span>View Court Diary Workflow</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="py-20 md:py-28 border-b border-white/[0.08]">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Comprehensive Case Architecture
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Everything Litigation Counsel Needs in One Place
              </h2>
              <p className="text-sm text-zinc-400 mt-3">
                Transition from fragmented paper folders and clunky spreadsheets to an organized, searchable litigation workflow.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Centralized Digital Case Dockets</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Store suit numbers, opposing party details, court branches, assigned judges, and advocate power of attorney (Vakalatnama) records in structured digital files.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Court Hearing Timeline &amp; Proceedings</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Log interim injunctions, order sheet summaries, and next hearing fixtures. Review chronological hearing history at a glance before entering the courtroom.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Limitation &amp; Deadline Protection</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Track statutory countdowns for civil appeals, revision petitions, and written statement filings. Receive automated threshold warnings before limitation lapses.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">1-Click Client WhatsApp Notices</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Dispatch professional court progress summaries, next dates, and court orders directly to clients over WhatsApp, eliminating repetitive phone calls.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Associate Delegation &amp; Collaboration</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Assign junior counsel and associates to specific hearings. Coordinate multi-court appearances across city civil courts and High Court benches seamlessly.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Chamber Privacy &amp; Data Security</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Database-level row security ensures complete tenant isolation. Your confidential litigation strategy, case notes, and client databases remain strictly private.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Comparison */}
        <section className="py-20 md:py-28 border-b border-white/[0.08] bg-black/30">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Modernizing Legal Practice
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Paper Files vs. DiaryLex Case Management
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Traditional */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white/[0.02] border border-red-500/20 space-y-4">
                <h3 className="text-lg font-bold text-red-400">Traditional Paper Case Handling</h3>
                <ul className="space-y-3 text-sm text-zinc-300">
                  <li className="flex items-start gap-2.5">
                    <span className="text-red-400 font-bold">&times;</span>
                    <span>Paper diaries get misplaced, torn, or damaged during court travel.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-red-400 font-bold">&times;</span>
                    <span>Only one associate can carry the paper court diary at any given time.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-red-400 font-bold">&times;</span>
                    <span>High risk of missing limitation periods on appeal filings without automated alerts.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-red-400 font-bold">&times;</span>
                    <span>Evenings spent manually typing the same hearing update to dozens of anxious clients.</span>
                  </li>
                </ul>
              </div>

              {/* Modern */}
              <div className="p-6 sm:p-8 rounded-2xl bg-amber-400/[0.04] border border-amber-400/30 space-y-4">
                <h3 className="text-lg font-bold text-amber-300">DiaryLex Case Management</h3>
                <ul className="space-y-3 text-sm text-zinc-200">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Instant access from courtroom, chamber, or transit on any mobile or desktop.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Entire chamber syncs simultaneously with role-based permissions and audit logs.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Automated limitation countdown timers warn counsel weeks before filing deadlines.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>1-click professional WhatsApp notices keep clients updated in under 5 seconds.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20 md:py-28 border-b border-white/[0.08]">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Frequently Asked Questions
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Legal Case Management Software FAQs
              </h2>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">What is legal case management software?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Legal case management software is an administrative platform that allows lawyers and law chambers to digitize case dockets, track hearing dates, store client contacts, record order sheet summaries, and monitor limitation deadlines from any web browser or mobile device.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">How does DiaryLex protect attorney-client privilege?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  DiaryLex is built on PostgreSQL with Row-Level Security (RLS) policies. Every database query is strictly scoped to your firm identifier. Your cases, client records, financial ledgers, and notes cannot be accessed by other law firms or unauthorized parties.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">Is DiaryLex suitable for independent solo advocates as well as law firms?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Yes. Solo practitioners use DiaryLex as a lightweight, fast digital court diary that replaces physical paper registers. Growing law firms and chambers use its multi-user role management to coordinate senior advocates, junior associates, and court clerks across active dockets.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">How do I get started with DiaryLex?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  You can register your practice in under two minutes during our Early Access launch. No credit card is required. You can immediately begin entering active cases, scheduling upcoming court hearings, and generating daily cause lists.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 md:py-28 text-center bg-gradient-to-b from-[#070A12] to-[#0B1B3A]">
          <div className={CONTAINER}>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
              Ready to Upgrade Your Litigation Case Management?
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl mx-auto mb-8">
              Join litigation counsel and law practices operating with digital precision. Access all core features free during early access.
            </p>
            <Link
              href="/register/"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-xl shadow-amber-500/20"
            >
              <span>Create Free Chamber Account</span>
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
