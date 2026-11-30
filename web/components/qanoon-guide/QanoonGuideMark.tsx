"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

export function QanoonGuideMark({ className }: { className?: string }) {
  const gradientId = `qg-gold-${useId().replace(/:/g, "")}`;
  return (
    <svg className={cn("qg-mark shrink-0", className)} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--qg-gold-light)" />
          <stop offset="1" stopColor="var(--qg-gold)" />
        </linearGradient>
      </defs>
      <path d="M8 11.5c6.8-2.5 12.1-1.6 16 2.3v25c-3.9-3.9-9.2-4.8-16-2.3v-25Z" stroke={`url(#${gradientId})`} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M40 11.5c-6.8-2.5-12.1-1.6-16 2.3v25c3.9-3.9 9.2-4.8 16-2.3v-25Z" stroke={`url(#${gradientId})`} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M34 5v8M30 9h8" stroke={`url(#${gradientId})`} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 18c4.2-1.2 7.4-.8 10 1" stroke={`url(#${gradientId})`} strokeWidth="1.6" strokeLinecap="round" opacity=".75" />
      <path d="M37 18c-4.2-1.2-7.4-.8-10 1" stroke={`url(#${gradientId})`} strokeWidth="1.6" strokeLinecap="round" opacity=".75" />
    </svg>
  );
}
