import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { PublicFooter } from "@/components/marketing/PublicFooter";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";
import { QanoonGuideMarketing } from "@/components/marketing/QanoonGuideMarketing";
import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import { QG_MARKETING_ENABLED } from "@/lib/featureFlags";

export const metadata: Metadata = QG_MARKETING_ENABLED
  ? createPageMetadata({
      title: "Qanoon Guide: Pakistani Legal Research Assistant",
      description: "Research Pakistan's major federal laws with exact section text and source links. Qanoon Guide is a beta legal research assistant for advocates.",
      alternates: { canonical: SITE_URL("/features/qanoon-guide/") },
      openGraph: { title: "Qanoon Guide | Legal Research for Pakistani Advocates", description: "Research Pakistan's major federal laws with exact section text and source links. A beta legal research assistant by DiaryLex.", type: "website" },
    })
  : { title: "Qanoon Guide", robots: { index: false, follow: false } };

const qgFaq = [
  { question: "What is Qanoon Guide?", answer: "A beta legal research assistant for researching Pakistani federal laws, with section text and source links." },
  { question: "Does Qanoon Guide replace a lawyer?", answer: "No. It supports legal research and does not replace professional judgment or legal advice. Verify answers against official text." },
  { question: "Which laws does Qanoon Guide cover?", answer: "Qanoon Guide currently covers Pakistan's major federal laws, including the Penal Code, procedure codes, the Constitution and family and property laws. Provincial laws and court judgments are the next phase. Every answer shows the exact section and a source link, so you can verify it." },
];

export default function QanoonGuideMarketingPage() {
  if (!QG_MARKETING_ENABLED) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": SITE_URL("/features/qanoon-guide/#application"),
        name: "Qanoon Guide",
        url: SITE_URL("/features/qanoon-guide/"),
        applicationCategory: "LegalResearchApplication",
        operatingSystem: "Web",
        description: "A beta legal research assistant for Pakistani laws, with exact section text and source links.",
        additionalProperty: { "@type": "PropertyValue", name: "Availability", value: "Beta" },
      },
      {
        "@type": "FAQPage",
        mainEntity: qgFaq.map(({ question, answer }) => ({
          "@type": "Question", name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PublicHeader />
      <QanoonGuideMarketing />
      <PublicFooter />
      <FloatingWhatsApp />
    </>
  );
}
