import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import {
  MessageSquare,
  Calendar,
  Clock,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Scale,
  BookOpen,
  ShieldCheck,
  Smartphone,
  PhoneCall,
  Lock,
} from "lucide-react";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";

export const metadata: Metadata = createPageMetadata({
  title: "How Advocates Keep Clients Informed Without Constant Phone Calls | DiaryLex",
  description:
    "Learn how litigation lawyers use automated 1-click WhatsApp hearing notices to keep clients informed, eliminate evening phone interruptions, and build trust.",
  keywords: [
    "how lawyers update clients",
    "whatsapp client alerts for lawyers",
    "court hearing client updates",
    "advocate client communication",
    "lawyer client management",
    "client communication for advocates",
  ],
  alternates: {
    canonical: SITE_URL("/blog/how-to-keep-clients-updated-court-hearings/"),
  },
  openGraph: {
    title: "How Advocates Can Keep Clients Informed on Court Hearings Without Constant Phone Calls",
    description:
      "Repetitive client calls disrupt court preparation and trial concentration. Learn how modern chambers automate post-hearing notices while maintaining professional boundaries.",
    url: SITE_URL("/blog/how-to-keep-clients-updated-court-hearings/"),
    siteName: "DiaryLex",
    type: "article",
    publishedTime: "2024-11-22T00:00:00.000Z",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Client Communication Guide for Advocates" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "How Advocates Can Keep Clients Informed on Court Hearings Without Constant Phone Calls",
    description:
      "Repetitive client calls disrupt court preparation and trial concentration. Learn how modern chambers automate post-hearing notices while maintaining professional boundaries.",
    images: ["/og.png"],
  },
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      "@id": SITE_URL("/blog/how-to-keep-clients-updated-court-hearings/#article"),
      "headline": "How Advocates Can Keep Clients Informed on Court Hearings Without Constant Phone Calls",
      "description":
        "Learn how litigation lawyers use automated 1-click WhatsApp hearing notices to keep clients informed, eliminate evening phone interruptions, and build trust.",
      "url": SITE_URL("/blog/how-to-keep-clients-updated-court-hearings/"),
      "datePublished": "2024-11-22T00:00:00.000Z",
      "dateModified": "2024-11-22T00:00:00.000Z",
      "author": {
        "@type": "Organization",
        "name": "DiaryLex Client Care Advisory",
      },
      "publisher": {
        "@id": SITE_URL("/#organization"),
      },
      "mainEntityOfPage": SITE_URL("/blog/how-to-keep-clients-updated-court-hearings/"),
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
          "name": "Blog",
          "item": SITE_URL("/blog/"),
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Client Communication Guide",
          "item": SITE_URL("/blog/how-to-keep-clients-updated-court-hearings/"),
        },
      ],
    },
  ],
};

const CONTAINER = "max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8";

export default function HowToKeepClientsUpdatedPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-[#EDE8E0] selection:bg-amber-400/20 selection:text-amber-200 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHeader />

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
                <Link href="/blog/" className="hover:text-amber-300 transition-colors">
                  Blog
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3 text-zinc-600" />
              </li>
              <li>
                <span className="text-zinc-200 font-medium" aria-current="page">
                  Client Communication Guide
                </span>
              </li>
            </ol>
          </div>
        </nav>

        {/* Article Header */}
        <header className="border-b border-white/[0.08] bg-gradient-to-b from-black via-zinc-950 to-[#070A12] py-16 md:py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20 text-xs font-semibold text-emerald-300">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Advocate-Client Relationships</span>
            </div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight">
              How Advocates Can Keep Clients Informed on Court Hearings Without Constant Phone Calls
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400 pt-2">
              <span>By Client Care Advisory</span>
              <span>&bull;</span>
              <span>Published Nov 22, 2024</span>
              <span>&bull;</span>
              <span>7 min read</span>
            </div>
          </div>
        </header>

        {/* Article Body */}
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10 text-zinc-300 text-sm sm:text-base leading-relaxed">
          <p className="text-base sm:text-lg text-zinc-200 font-normal leading-relaxed border-l-2 border-emerald-400 pl-4">
            Litigation is stressful for clients. Their livelihood, liberty, or property often hangs on the outcome of a court proceeding. When an advocate leaves court without immediately updating the client, anxiety manifests as relentless phone calls during the evening hours.
          </p>

          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              The Evening Phone Call Trap
            </h2>
            <p>
              An active litigation advocate might appear in eight to fifteen matters across different courts in a single morning. By 6:00 PM, counsel is back at the chamber, drafting rejoinders and preparing authorities for tomorrow&apos;s arguments.
            </p>
            <p>
              Invariably, the phone rings: <em>&ldquo;Sir, what happened in my writ petition today? Did the judge grant the stay order? What is the next date?&rdquo;</em> Answering 15 individual calls takes over two hours of prime research time and breaks trial focus.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              The Solution: Immediate Post-Adjournment WhatsApp Dispatch
            </h2>
            <p>
              Clients do not need a 20-minute phone call; they need <strong>certainty and clear information</strong>. They want to know three simple facts:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-zinc-300">
              <li>Did the hearing proceed or was it adjourned?</li>
              <li>What action did the court take or direct?</li>
              <li>What is the next hearing date and stage?</li>
            </ul>
            <p>
              By leveraging <Link href="/whatsapp-client-alerts/" className="text-emerald-400 hover:underline font-semibold">DiaryLex WhatsApp Client Alerts</Link>, advocates can dispatch a structured, professional notice with a single tap directly after stepping out of the courtroom.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Anatomy of a Professional Court Notice
            </h2>
            <p>
              A professional notice must look executive and formal. Here is the structure automatically generated by DiaryLex:
            </p>
            <div className="p-5 rounded-xl bg-card border border-white/10 font-mono text-xs text-zinc-200 space-y-2">
              <p className="text-emerald-400 font-bold">CASE HEARING UPDATE: WP 2041/2024</p>
              <p>Court: High Court (Bench 03 • Justice R. Khan)</p>
              <p>Parties: Tariq Mahmood vs. Federation</p>
              <p>Today&apos;s Action: Arguments on interim injunction concluded. Adjourned for order sheet recording.</p>
              <p className="font-semibold text-amber-300">Next Hearing Date: 28 November 2024 (For Final Order)</p>
              <p className="text-[10px] text-zinc-500 pt-2 italic">Dispatched via DiaryLex Chamber Operations</p>
            </div>
            <p>
              When clients receive this within 30 minutes of court adjournment, their anxiety evaporates. They feel deeply valued and respect the advocate&apos;s technological sophistication.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Setting Healthy Professional Boundaries
            </h2>
            <p>
              Legal practice is demanding enough without 10:00 PM phone calls. When you establish automated WhatsApp updates from the very first hearing, you train clients to rely on your formal written notices rather than personal calls.
            </p>
          </section>

          {/* Callout */}
          <div className="p-6 rounded-2xl bg-emerald-400/5 border border-emerald-400/20 space-y-3">
            <h3 className="text-base font-bold text-emerald-300">Automate Your Client Updates with DiaryLex</h3>
            <p className="text-xs sm:text-sm text-zinc-300">
              Save hours of repetitive texting and elevate your chamber&apos;s client satisfaction. Core features are free during early access.
            </p>
            <div className="pt-2">
              <Link
                href="/register/"
                className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300"
              >
                <span>Start Free In Early Access &rarr;</span>
              </Link>
            </div>
          </div>
        </article>
      </main>

      <PublicFooter />
      <FloatingWhatsApp />
    </div>
  );
}
