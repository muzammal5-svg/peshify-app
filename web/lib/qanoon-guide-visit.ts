"use client";

export const QANOON_GUIDE_VISITED_KEY = "diarylex-qanoon-guide-visited";
export const QANOON_GUIDE_WELCOME_KEY = "diarylex-qanoon-guide-welcome-dismissed";

export function hasVisitedQanoonGuide(): boolean {
  try { return window.localStorage.getItem(QANOON_GUIDE_VISITED_KEY) === "1"; } catch { return true; }
}

export function markQanoonGuideVisited(): void {
  try { window.localStorage.setItem(QANOON_GUIDE_VISITED_KEY, "1"); } catch { /* Storage may be disabled. */ }
}

export function isQanoonGuideWelcomeDismissed(): boolean {
  try { return window.localStorage.getItem(QANOON_GUIDE_WELCOME_KEY) === "1"; } catch { return true; }
}

export function dismissQanoonGuideWelcome(): void {
  try { window.localStorage.setItem(QANOON_GUIDE_WELCOME_KEY, "1"); } catch { /* Storage may be disabled. */ }
}
