import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Users,
  Building2,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Scale,
  Sparkles,
  FileText,
  MessageSquare,
  Lock,
  Database,
  Receipt,
  Layers,
  HelpCircle,
} from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";

export const metadata: Metadata = createPageMetadata({
  title: "Law Firm Management Software & Practice Operations | DiaryLex",
  description:
    "Cloud law firm management software designed for litigation practices: multi-associate case delegation, centralized cause lists, chamber billing ledgers, and role-based permissions.",
  keywords: [
    "law firm management software",
    "legal practice management software",
    "law firm case management",
    "law firm billing software",
    "litigation law firm software",
    "law practice management system",
    "law firm operations software",
    "multi-lawyer case management",
  ],
  alternates: {
    canonical: SITE_URL("/law-firm-management-software/"),
  },
  openGraph: {
    title: "Law Firm Management Software & Practice Operations | DiaryLex",
    description:
      "Enterprise-grade litigation operations for growing law firms: partner-associate coordination, centralized court boards, client ledgers, and chamber confidentiality.",
    url: SITE_URL("/law-firm-management-software/"),
    siteName: "DiaryLex",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "DiaryLex Law Firm Management Software" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Law Firm Management Software & Practice Operations | DiaryLex",
    description:
      "Enterprise-grade litigation operations for growing law firms: partner-associate coordination, centralized court boards, client ledgers, and chamber confidentiality.",
    images: ["/og.png"],
  },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "DiaryLex Law Firm Management Software",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "url": SITE_URL("/law-firm-management-software/"),
      "description":
        "Comprehensive law firm management and litigation practice software. Enables legal partnerships and chambers to coordinate associate cause lists, track limitation periods, manage client ledgers, and maintain strict data privacy.",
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
          "name": "Law Firm Management Software",
          "item": SITE_URL("/law-firm-management-software/"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is law firm management software?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Law firm management software is an integrated operations platform that allows legal partnerships and chambers to manage cases, coordinate multiple associates, track court appearances across different benches, monitor client retainers, and oversee practice productivity in one unified system.",
          },
        },
        {
          "@type": "Question",
          "name": "How does DiaryLex support multi-associate coordination?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Managing partners can assign specific cases and daily court hearings to junior advocates and associates. Each associate sees their personalized daily cause list while senior partners retain firm-wide oversight of all active litigation.",
          },
        },
        {
          "@type": "Question",
          "name": "Can law firm clerks access the system without seeing confidential financial data?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. DiaryLex includes granular Role-Based Access Control (RBAC). Court clerks can be assigned the 'Clerk' role, allowing them to manage next hearing dates and cause lists without accessing private chamber financials or partner billing records.",
          },
        },
        {
          "@type": "Question",
          "name": "Can our law firm export case data and cause lists for internal meetings?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. DiaryLex allows law firms to export daily morning cause lists, case summary briefs, and client ledger statements to PDF and printable formats for morning briefing sessions and partner review.",
          },
        },
      ],
    },
  ],
};

const CONTAINER = "max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8";

export default function LawFirmManagementSoftwarePage() {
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
                  Law Firm Management Software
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
                <Building2 className="w-3.5 h-3.5" />
                <span>Enterprise Litigation Operations for Law Practices &amp; Partnerships</span>
              </div>
            </div>

            <h1 className="font-heading font-bold text-3xl sm:text-5xl md:text-6xl leading-[1.15] tracking-tight text-white mb-6 max-w-4xl mx-auto">
              Law Firm Management Software for Modern Litigation Practices
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed mb-8">
              Empower partners, senior counsel, junior associates, and litigation staff with a synchronized cloud command center. Manage complex court dockets, daily cause lists, and chamber ledgers effortlessly.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/20"
              >
                <span>Onboard Your Law Firm Free</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/chamber-ledger/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
              >
                <span>Explore Chamber Ledgers</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Core Law Firm Capabilities */}
        <section className="py-20 md:py-28 border-b border-white/[0.08]">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Firm Operations
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Scalable Governance for Growing Law Practices
              </h2>
              <p className="text-sm text-zinc-400 mt-3">
                Eliminate administrative bottlenecks and align your entire litigation team behind every active case.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Team &amp; Seat Management</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Add senior partners, associates, and litigation clerks with one click. Assign granular roles (Owner, Admin, Lawyer, Clerk) to maintain strict data governance.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Firm-Wide Master Cause Board</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  View all hearings across every courtroom and city bench in one executive view. Prevent scheduling conflicts when multiple associates have simultaneous calls.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Receipt className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Chamber Financials &amp; Retainers</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Maintain audit-proof client accounting: record upfront retainers, court fee stamp expenditures, process service disbursements, and associate vouchers.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Statutory Limitation Dashboard</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Protect your firm against professional negligence claims. Track firm-wide limitation countdowns for appeals, revisions, and rejoinders with proactive alerts.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Institutional Client Communication</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Standardize how your firm communicates with corporate and private clients. Send 1-click WhatsApp hearing progress notices branded with professional legal benchmarks.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Strict Tenant Isolation</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Your firm&apos;s records are completely separated in Postgres via Row-Level Security. No client records or litigation strategies can ever leak across chambers.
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
                Partner &amp; Firm Questions
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Law Firm Management FAQs
              </h2>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">How many lawyers and associates can join our firm account?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  During our Early Access launch, you can invite your entire legal team (partners, senior counsel, associates, and court clerks) to your chamber workspace with no per-seat fees.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">Can our law firm track both civil and criminal litigation?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Yes. DiaryLex includes configurable case types (Writ Petitions, Civil Suits, Criminal Appeals, Commercial Revisions, Bail Applications, Family Matters, etc.) and allows firms to define custom litigation categories tailored to their practice areas.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                <h3 className="text-base font-bold text-white mb-2">Can associates update hearing outcomes immediately after leaving court?</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Yes. Associates can log into DiaryLex on their mobile phones right outside the courtroom to enter the next date, update order notes, and dispatch the client WhatsApp notice immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 md:py-28 text-center bg-gradient-to-b from-[#070A12] to-[#0B1B3A]">
          <div className={CONTAINER}>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
              Equip Your Law Firm with DiaryLex Today
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl mx-auto mb-8">
              Join leading litigation firms operating with digital clarity. Onboard your partners and associates free during Early Access.
            </p>
            <Link
              href="/register/"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-xl shadow-amber-500/20"
            >
              <span>Onboard Your Practice</span>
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
