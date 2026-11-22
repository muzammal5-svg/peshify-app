import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Essential Court Forms",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ImportantFormsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
