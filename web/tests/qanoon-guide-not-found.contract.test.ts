import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { isQanoonGuideRetrievalNotFound } from "../lib/qanoon-guide-not-found";

type Language = "en" | "ur" | "roman_ur";
const LANGUAGES: Language[] = ["en", "ur", "roman_ur"];

function extractStringRecord(body: string, label: string): Record<string, string> {
  const entries = [...body.matchAll(/^\s*([A-Za-z_]\w*):\s*("(?:\\.|[^"\\])*")\s*,?\s*$/gmu)];
  const record = Object.fromEntries(entries.map(([, language, literal]) => [language, JSON.parse(literal)]));
  expect(Object.keys(record).sort(), `${label} must define exactly EN, UR and Roman Urdu strings`).toEqual([...LANGUAGES].sort());
  expect(entries.length, `${label} strings must be extractable from core.ts`).toBe(3);
  return record;
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

describe("Qanoon Guide retrieval-miss text contract", () => {
  it("tracks every canned core response and keeps the frontend matcher in sync", () => {
    const corePath = resolve(__dirname, "../../supabase/functions/qanoon-guide/core.ts");
    const source = readFileSync(corePath, "utf8");
    const notFoundMatch = source.match(/const NOT_FOUND:\s*Record<ResponseLanguage,\s*string>\s*=\s*\{([\s\S]*?)\n\};/u);
    expect(notFoundMatch, "Could not find NOT_FOUND strings in supabase/functions/qanoon-guide/core.ts").not.toBeNull();
    const defenceMatch = source.match(/function defenceNotFound\(language:\s*ResponseLanguage\):\s*string\s*\{\s*return\s*\{([\s\S]*?)\n\s*\}\[language\];/u);
    expect(defenceMatch, "Could not find defenceNotFound strings in supabase/functions/qanoon-guide/core.ts").not.toBeNull();

    const notFound = extractStringRecord(notFoundMatch![1], "NOT_FOUND");
    const defenceNotFound = extractStringRecord(defenceMatch![1], "defenceNotFound");
    const variants = [
      ...LANGUAGES.map(language => [`NOT_FOUND.${language}`, notFound[language]] as const),
      ...LANGUAGES.map(language => [`defenceNotFound.${language}`, defenceNotFound[language]] as const),
    ];
    const expectedHashes: Record<string, string> = {
      "NOT_FOUND.en": "ec510be57ab8edc53c76f66374a397b198a66425803923ef320f3603ca2e7243",
      "NOT_FOUND.ur": "5c5b94f12edd2f0d3fe5e63167f93c5dcf7209923ff012b3f8ceb6a27fe408e8",
      "NOT_FOUND.roman_ur": "00a1b6843a76fddd684cc2aec6b667a6e8fb6c7975f685b11305f8d45f5a4c2f",
      "defenceNotFound.en": "89928df48a1e8129c5992785346049c735f56e89b3eddf96f8fe947637e7d3ae",
      "defenceNotFound.ur": "621e076a6410e1039f2be349c689b8826a276a7f08b1b31696697c5880dd1e2f",
      "defenceNotFound.roman_ur": "9f148c2f034b177be7fd2b6c57ea5f1b2826d5c53fad9b15525652c5b936dd2f",
    };

    for (const [name, text] of variants) {
      expect(sha256(text), `Edge retrieval-miss text changed for ${name}; review and update the frontend matcher contract`).toBe(expectedHashes[name]);
      expect(isQanoonGuideRetrievalNotFound(text), `Frontend matcher does not recognize Edge response ${name}`).toBe(true);
    }
  });

  it("tolerates whitespace, case, punctuation and Arabic/Persian Urdu letter forms", () => {
    expect(isQanoonGuideRetrievalNotFound("  NOT   FOUND\n in the database!!!\nVerify the official text." )).toBe(true);
    const defenceUrdu = "دفاعی تحقیق کے نکات: مبینہ جرم\n\n1. استغاثہ کے ثابت کرنے والے عناصر اور دفاعی نکات: ڈیٹابیس میں نہیں ملے۔";
    const arabicLetterForms = defenceUrdu
      .replace(/ی/gu, "ي")
      .replace(/ک/gu, "ك")
      .replace(/ہ/gu, "ه");
    expect(isQanoonGuideRetrievalNotFound(arabicLetterForms)).toBe(true);
  });
});
