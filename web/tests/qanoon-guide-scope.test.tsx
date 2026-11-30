import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import en from "../i18n/locales/en.json";
import ur from "../i18n/locales/ur.json";
import { qanoonGuideLawRequestUrl } from "../lib/qanoon-guide-contact";
import { shouldShowQanoonGuideNotFoundCard } from "../lib/qanoon-guide-not-found";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import { QanoonGuideCoverage } from "../components/qanoon-guide/QanoonGuideCoverage";

describe("Qanoon Guide scope messaging", () => {
  it("keeps the coverage UI expandable and includes the request action", () => {
    const markup = renderToStaticMarkup(createElement(QanoonGuideCoverage));
    expect(markup).toContain("<details");
    expect(markup).toContain("qanoonGuide.availableNow");
    expect(markup).toContain("qanoonGuide.comingNext");
    expect(markup).toContain("qanoonGuide.requestLaw");
  });

  it("has scope, not-found, and request copy in both locales", () => {
    for (const locale of [en.qanoonGuide, ur.qanoonGuide]) {
      expect(locale.coverageLine).toBeTruthy();
      expect(locale.notFoundNotice).toBeTruthy();
      expect(locale.requestLaw).toBeTruthy();
      expect(locale.coverageAct1).toBeTruthy();
    }
    expect(en.qanoonGuide.coverageLine).toContain("federal Acts");
    expect(en.qanoonGuide.coverageLine).not.toContain("all laws");
  });

  it("opens an email request with the latest question only after activation", () => {
    const url = qanoonGuideLawRequestUrl("Which law applies?");
    expect(url).toMatch(/^mailto:support@diarylex\.com\?/);
    expect(new URLSearchParams(url.split("?")[1]).get("body")).toBe("Which law applies?");
  });

  it("shows the not-found card only for fixed retrieval-miss answers", () => {
    const shouldShow = (content: string, sourceCount = 0) => shouldShowQanoonGuideNotFoundCard({
      role: "assistant",
      streaming: false,
      content,
      sourceCount,
    });

    expect(shouldShow("Muhammad Muzammal is the founder of Qanoon Guide.")).toBe(false);
    expect(shouldShow("I can't help fabricate evidence or coach false testimony.")).toBe(false);
    expect(shouldShow("Hello! How can I help you today?")).toBe(false);
    expect(shouldShow("Not found in the database.\n\nVerify against official text.")).toBe(true);
    expect(shouldShow("Defence research points for the alleged offence:\n\n1. Elements the prosecution must prove, with defence angles: Not found in the database.")).toBe(true);
    expect(shouldShow("A statutory answer with citations.", 1)).toBe(false);
  });
});
