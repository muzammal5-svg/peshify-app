import { SITE_URL } from "@/lib/siteConfig";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { Landing } from "@/components/marketing/Landing";
import { AuthRedirect } from "@/components/marketing/AuthRedirect";
import { QG_MARKETING_ENABLED } from "@/lib/featureFlags";

export const metadata: Metadata = createPageMetadata({
  title: "Court Hearing Diary & Case Management Software | DiaryLex",
  description: QG_MARKETING_ENABLED
    ? "DiaryLex is a court hearing diary and case management platform for Pakistani advocates. Qanoon Guide is its beta legal research assistant for Pakistani laws."
    : "DiaryLex is a court hearing diary and case management platform for Pakistani advocates, with cause lists, limitation reminders, and client alerts.",
  alternates: {
    canonical: SITE_URL("/"),
  },
});

export default function HomePage() {
  return (
    <>
      <AuthRedirect />
      <Landing />
    </>
  );
}
