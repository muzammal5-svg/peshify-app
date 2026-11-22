import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cause List",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CauseListLayout({ children }: { children: React.ReactNode }) {
  return children;
}
