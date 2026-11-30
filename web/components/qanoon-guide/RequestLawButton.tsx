"use client";

import React, { type ReactNode } from "react";
import { qanoonGuideLawRequestUrl } from "@/lib/qanoon-guide-contact";

export function RequestLawButton({
  children,
  question,
  className,
}: {
  children: ReactNode;
  question?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => { window.location.href = qanoonGuideLawRequestUrl(question); }}
    >
      {children}
    </button>
  );
}
