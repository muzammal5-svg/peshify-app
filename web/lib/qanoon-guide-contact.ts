import { SITE } from "@/lib/siteConfig";

export function qanoonGuideLawRequestUrl(question?: string): string {
  const params = new URLSearchParams({ subject: "Qanoon Guide: law request" });
  if (question?.trim()) params.set("body", question.trim());
  return `mailto:${SITE.email}?${params.toString()}`;
}
