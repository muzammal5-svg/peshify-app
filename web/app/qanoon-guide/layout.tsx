import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Qanoon Guide",
  robots: { index: false, follow: false },
};

export default function QanoonGuideAppLayout({ children }: { children: React.ReactNode }) {
  return children;
}
