// Keep these signatures in contract with supabase/functions/qanoon-guide/core.ts;
// tests/qanoon-guide-not-found.contract.test.ts detects copy or variant drift.
const RETRIEVAL_NOT_FOUND_PREFIXES = [
  "Not found in the database.",
  "یہ جواب ڈیٹابیس میں نہیں ملا۔",
  "Yeh jawab database mein nahi mila.",
  "Defence research points for the alleged offence:\n\n1. Elements the prosecution must prove, with defence angles: Not found in the database.",
  "دفاعی تحقیق کے نکات: مبینہ جرم\n\n1. استغاثہ کے ثابت کرنے والے عناصر اور دفاعی نکات: ڈیٹابیس میں نہیں ملے۔",
  "Defence research ke nuqaat: alleged offence\n\n1. Prosecution ke sabit karne wale elements aur defence points: database mein nahin mile.",
];

function normalizeAnswerText(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[يى]/gu, "ی")
    .replace(/ك/gu, "ک")
    .replace(/[هۀ]/gu, "ہ")
    .replace(/\s+/gu, " ")
    .trim()
    .toLowerCase();
}

function withoutTrailingPunctuation(value: string): string {
  return value.replace(/[\p{P}\p{S}]+$/gu, "").trimEnd();
}

export function isQanoonGuideRetrievalNotFound(answer: string): boolean {
  const normalizedAnswer = withoutTrailingPunctuation(normalizeAnswerText(answer));
  return RETRIEVAL_NOT_FOUND_PREFIXES.some(prefix => {
    const normalizedPrefix = withoutTrailingPunctuation(normalizeAnswerText(prefix));
    if (!normalizedAnswer.startsWith(normalizedPrefix)) return false;
    const boundary = normalizedAnswer[normalizedPrefix.length];
    return boundary === undefined || /[\s\p{P}\p{S}]/u.test(boundary);
  });
}

export function shouldShowQanoonGuideNotFoundCard({
  role,
  streaming,
  content,
  sourceCount,
}: {
  role: "user" | "assistant";
  streaming: boolean;
  content: string;
  sourceCount: number;
}): boolean {
  return role === "assistant" &&
    !streaming &&
    content.trim().length > 0 &&
    sourceCount === 0 &&
    isQanoonGuideRetrievalNotFound(content);
}
