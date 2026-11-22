import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hearings",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HearingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
