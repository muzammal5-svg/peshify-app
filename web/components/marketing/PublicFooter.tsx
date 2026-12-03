"use client";

import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { SITE, whatsappLink, phoneLink } from "@/lib/siteConfig";
import { QG_MARKETING_ENABLED } from "@/lib/featureFlags";

const NAV = {
  product: [
    { href: "/features/",         label: "Features" },
    { href: "/pricing/",          label: "Pricing" },
    { href: "/court-hearing-diary/",    label: "Hearing Diary" },
    { href: "/limitation-tracker/",     label: "Limitation Tracker" },
    { href: "/chamber-ledger/",         label: "Chamber Ledger" },
    { href: "/whatsapp-client-alerts/", label: "WhatsApp Alerts" },
  ],
  company: [
    { href: "/about/",    label: "About" },
    { href: "/blog/",     label: "Blog" },
    { href: "/contact/",  label: "Contact" },
  ],
  legal: [
    { href: "/privacy/",        label: "Privacy Policy" },
    { href: "/terms/",          label: "Terms of Service" },
    { href: "/refund-policy/",  label: "Refund Policy" },
  ],
};

export function PublicFooter() {
  return (
    <footer className="bg-[#080E1C] border-t border-white/[0.07]">

      {/* ── Main grid ── */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 pt-16 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1fr] gap-12 lg:gap-8">

          {/* ── Brand col ── */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-5">
            <Link href="/" aria-label="DiaryLex — go home">
              <Logo size="md" variant="full" inverted />
            </Link>
            <p className="text-[13px] leading-relaxed text-slate-500 max-w-[260px]">
              Case management and court hearing diary for advocates and law chambers.
            </p>

            {/* Contact block */}
            <div className="space-y-2 pt-1">
              <a
                href={whatsappLink("Hi, I'd like to know more about DiaryLex.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[13px] text-slate-400 hover:text-emerald-400 transition-colors group"
              >
                <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0" strokeWidth={1.6} />
                WhatsApp
              </a>
              <div className="flex items-center gap-2">
                <a
                  href={phoneLink()}
                  className="inline-flex items-center gap-2 text-[13px] text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={1.6} />
                  {SITE.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex items-center gap-2 text-[13px] text-slate-400 hover:text-slate-200 transition-colors truncate"
                >
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={1.6} />
                  {SITE.email}
                </a>
              </div>
            </div>
          </div>

          {/* ── Product col ── */}
          <div className="space-y-4">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-500">
              Product
            </p>
            <ul className="space-y-3">
              {NAV.product.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-[13px] text-slate-400 hover:text-slate-100 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
              {QG_MARKETING_ENABLED && (
                <li>
                  <Link
                    href="/features/qanoon-guide/"
                    className="text-[13px] text-slate-400 hover:text-slate-100 transition-colors"
                  >
                    Qanoon Guide
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* ── Company col ── */}
          <div className="space-y-4">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-500">
              Company
            </p>
            <ul className="space-y-3">
              {NAV.company.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-[13px] text-slate-400 hover:text-slate-100 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Legal col ── */}
          <div className="space-y-4">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-500">
              Legal
            </p>
            <ul className="space-y-3">
              {NAV.legal.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-[13px] text-slate-400 hover:text-slate-100 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* ── Divider ── */}
        <div className="mt-14 border-t border-white/[0.07]" />

        {/* ── Bottom bar ── */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-slate-600">
            &copy; {new Date().getFullYear()} {SITE.legalName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/register"
              className="text-[12px] font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Get started free →
            </Link>
            <Link
              href="/auth/sign-in"
              className="text-[12px] text-slate-500 hover:text-slate-300 transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
