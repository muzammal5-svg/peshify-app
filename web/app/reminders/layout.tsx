import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reminders & Limitation Alerts",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RemindersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
