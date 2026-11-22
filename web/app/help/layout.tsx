import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chamber Help & Support",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return children;
}
