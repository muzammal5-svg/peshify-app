import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Scale,
  Users,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Receipt,
  FileText,
  Search,
  MessageSquare,
  Lock,
  Layers,
  Building2,
  Briefcase,
} from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";

export const metadata: Metadata = createPageMetadata({
  title: "Chamber Management Software for Advocates & Barristers | DiaryLex",
  description:
    "Dedicated chamber management software for senior advocates, barristers, and legal chambers. Coordinate multi-associate cause lists, hearing delegations, chamber financial ledgers, and litigation dockets.",
  keywords: [
    "chamber management software",
    "legal chamber software",
    "barrister chamber diary",
    "advocate chamber management",
    "law chamber software",
    "chamber cause list software",
    "senior advocate chamber software",
    "legal practice chamber system",
  ],
  alternates: {
    canonical: SITE_URL("/chamber-management-software/"),
  },
  openGraph: {
    title: "Chamber Management Software for Advocates & Barristers | DiaryLex",
    description:
      "Modern chamber operations for senior advocates, barristers, and clerks: coordinate multi-associate daily cause boards, chamber financial ledgers, and case records.",
    url: SITE_URL("/chamber-management-software/"),
    siteName: "DiaryLex",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "DiaryLex Chamber Management Software" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chamber Management Software for Advocates & Barristers | DiaryLex",
    description:
      "Modern chamber operations for senior advocates, barristers, and clerks: coordinate multi-associate daily cause boards, chamber financial ledgers, and case records.",
    images: ["/og.png"],
  },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "DiaryLex Chamber Management Software",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "url": SITE_URL("/chamber-management-software/"),
      "description":
        "Specialized legal chamber management software for senior advocates, barristers, and litigation chambers. Features include multi-associate hearing delegation, master cause boards, limitation tracking, and chamber accounting.",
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
          "name": "Chamber Management Software",
          "item": SITE_URL("/chamber-management-software/"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is chamber management software?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Chamber management software is designed specifically for legal chambers headed by senior advocates or barristers with multiple junior counsel, associates, and court clerks. It organizes shared active cases, daily cause list distribution, hearing appearances, and chamber expenditure.",
          },
        },
        {
          "@type": "Question",
          "name": "How does DiaryLex help senior advocates oversee chamber associates?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Senior advocates can view a master cause list showing where every junior associate and clerk is assigned each morning. They can review case notes, upcoming dates, and client updates in real time from any mobile device.",
          },
        },
        {
          "@type": "Question",
          "name": "Can chamber clerks record court adjournments on behalf of advocates?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Chamber clerks (munshis) can be granted access to enter next hearing dates, update court room numbers, and record presiding judges immediately after morning roll calls.",
          },
        },
      ],
    },
  ],
};

const CONTAINER = "max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8";

export default function ChamberManagementSoftwarePage() {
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
                  Chamber Management Software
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
                <Scale className="w-3.5 h-3.5" />
                <span>Purpose-Built for Senior Counsel, Barristers &amp; Legal Chambers</span>
              </div>
            </div>

            <h1 className="font-heading font-bold text-3xl sm:text-5xl md:text-6xl leading-[1.15] tracking-tight text-white mb-6 max-w-4xl mx-auto">
              Chamber Management Software for Senior Counsel &amp; Associates
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed mb-8">
              Run your legal chamber with precision. Distribute daily court appearances, track case preparations, manage chamber financial ledgers, and coordinate juniors without chaotic morning scrambles.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/20"
              >
                <span>Register Your Chamber Free</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/features/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
              >
                <span>View Chamber Features</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="py-20 md:py-28 border-b border-white/[0.08]">
          <div className={CONTAINER}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Chamber Dynamics
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-2">
                Designed Around the Legal Chamber Workflow
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Morning Chamber Briefing</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Generate a complete chamber cause list every morning. Review all matters listed across High Courts, Commercial Benches, and District Courts with your associates before courts open.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Associate Hearing Delegation</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Assign junior advocates to attend call work, file rejoinders, or argue interim motions. Eliminate confusion about who is attending which court bench.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Receipt className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Chamber Ledger &amp; Expenses</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Record court fees, stamp papers, process server charges, and photocopies per case. Keep transparent accounts for client billing and chamber expense reimbursement.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Limitation Reminders</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Never miss an appeal or revision deadline. Chamber-wide limitation alerts keep seniors and juniors informed well before statutory filing periods lapse.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">WhatsApp Client Notices</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Dispatch professional court hearing updates directly to client WhatsApp numbers with a single click as soon as the courtroom hearing concludes.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-amber-400/40 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Chamber Privilege Safeguards</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Your chamber files are isolated in the database under 256-bit encryption. Strict access controls ensure that other chambers cannot see your dockets or clients.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 md:py-28 text-center bg-gradient-to-b from-[#070A12] to-[#0B1B3A]">
          <div className={CONTAINER}>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
              Bring Modern Order to Your Legal Chamber
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl mx-auto mb-8">
              Organize your senior counsel, associates, and clerks with DiaryLex. Free during early access.
            </p>
            <Link
              href="/register/"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all shadow-xl shadow-amber-500/20"
            >
              <span>Set Up Chamber Free</span>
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
