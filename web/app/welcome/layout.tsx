import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Welcome to DiaryLex",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
