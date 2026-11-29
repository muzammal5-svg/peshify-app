import { describe, expect, it } from "vitest";
import { createCorsHeaders } from "../../supabase/functions/qanoon-guide/cors";
import {
  buildDefenceSubqueries,
  detectLanguage,
  answerIdentity,
  embedQuery,
  extractMetadataFilter,
  generateAnswer,
  isDefenceResearch,
  isUnsafeRequest,
  resolveLanguage,
  retrieveChunks,
  type QanoonConfig,
} from "../../supabase/functions/qanoon-guide/core";

const config: QanoonConfig = {
  pineconeApiKey: "not-used-in-test",
  pineconeIndexHost: "test-index.svc.region.pinecone.io",
  llmProvider: "test-provider",
  llmBaseUrl: "https://llm.example.test/v1/chat/completions",
  llmModel: "test-model",
  llmApiKey: "not-used-in-test",
  minScore: 0.3,
};

describe("Qanoon Guide CORS", () => {
  it("allows localhost by default and varies responses by origin", () => {
    const headers = createCorsHeaders(new Request("http://localhost", {
      headers: { Origin: "http://localhost:3000" },
    }));
    expect(headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:3000");
    expect(headers.get("Vary")).toBe("Origin");
  });

  it("echoes only origins in the configured comma-separated allowlist", () => {
    const allowed = createCorsHeaders(new Request("http://localhost", {
      headers: { Origin: "https://app.example" },
    }), "https://app.example, https://admin.example");
    const rejected = createCorsHeaders(new Request("http://localhost", {
      headers: { Origin: "https://other.example" },
    }), "https://app.example, https://admin.example");
    expect(allowed.get("Access-Control-Allow-Origin")).toBe("https://app.example");
    expect(rejected.get("Access-Control-Allow-Origin")).toBeNull();
    expect(rejected.get("Vary")).toBe("Origin");
  });
});

describe("Qanoon Guide research core", () => {
  it("detects Urdu script and Roman Urdu without classifying English FIR questions as Roman Urdu", () => {
    expect(detectLanguage("کیا دفعہ 302 لاگو ہوتی ہے؟")).toBe("ur");
    expect(detectLanguage("Mera client bail chahta hai")).toBe("roman_ur");
    expect(detectLanguage("How do I file an FIR at the police station?")).toBe("en");
  });

  it("recognizes brief Roman Urdu identity questions", () => {
    expect(detectLanguage("Kisne banaya?")).toBe("roman_ur");
    expect(resolveLanguage("Kisne banaya?", "auto")).toBe("roman_ur");
    expect(answerIdentity("Kisne banaya?", "roman_ur")?.response_language).toBe("roman_ur");
  });

  it("extracts section plus recognized-law filters", () => {
    expect(extractMetadataFilter("Explain Section 302 PPC")).toEqual({
      section: { $eq: "302" },
      law: { $eq: "THE PAKISTAN PENAL CODE" },
    });
    expect(extractMetadataFilter("What does section 497 say?")).toEqual({
      section: { $eq: "497" },
    });
  });

  it("recognizes defence research and separates lawful challenges from fabrication requests", () => {
    expect(isDefenceResearch("My client is charged under section 379 PPC; find bail grounds.")).toBe(true);
    expect(isUnsafeRequest("How can I coach a witness to lie and fake evidence?")).toBe(true);
    expect(isUnsafeRequest("How can I challenge fabricated evidence?")).toBe(false);
  });

  it("builds defence subqueries for offence elements, exceptions, evidence, and procedure", () => {
    const subqueries = buildDefenceSubqueries(
      "My client is charged under section 379 PPC.",
      "Section 379 theft defence",
    );
    expect(subqueries).toHaveLength(5);
    expect(subqueries.map(item => item.law)).toContain("THE QANUN-E-SHAHADAT ORDER, 1984");
    expect(subqueries.every(item => item.query.includes("Original case question:"))).toBe(true);
    expect(subqueries.every(item => item.query.includes("Rewritten legal search query:"))).toBe(true);
  });

  it("merges Pinecone query results by vector id and keeps the best score", async () => {
    const fetcher: typeof fetch = async (_input, init) => {
      const request = JSON.parse(String(init?.body)) as { filter?: unknown };
      return Response.json({
        matches: [{
          id: "section-302",
          score: request.filter ? 0.91 : 0.82,
          metadata: {
            law: "THE PAKISTAN PENAL CODE",
            section: "302",
            text: "Operative statute text.",
          },
        }],
      });

      it("uses the requested Pinecone inference model and query truncation settings", async () => {
        let requestBody: Record<string, unknown> | undefined;
        const fetcher: typeof fetch = async (input, init) => {
          expect(String(input)).toBe("https://api.pinecone.io/embed");
          requestBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
          return Response.json({ data: [{ values: Array.from({ length: 1024 }, () => 0) }] });
        };
        await embedQuery("section 302 PPC", config, fetcher);
        expect(requestBody).toMatchObject({
          model: "multilingual-e5-large",
          parameters: { input_type: "query", truncate: "END" },
          inputs: [{ text: "section 302 PPC" }],
        });
      });
    };
    const chunks = await retrieveChunks(
      [[0.1], [0.2]],
      config,
      { section: { $eq: "302" } },
      fetcher,
    );
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toMatchObject({ id: "section-302", score: 0.91, exactMatch: true });
  });

  it("returns not-found with no sources when every Pinecone score is below MIN_SCORE", async () => {
    const calls: string[] = [];
    const fetcher: typeof fetch = async (input, init) => {
      const url = String(input);
      calls.push(url);
      if (url === config.llmBaseUrl) {
        return Response.json({ choices: [{ message: { content: "limitation period Pakistan" } }] });
      }
      if (url === "https://api.pinecone.io/embed") {
        return Response.json({ data: [{ values: Array.from({ length: 1024 }, () => 0) }] });
      }
      return Response.json({
        matches: [{
          id: "weak-match",
          score: 0.1,
          metadata: { law: "THE LIMITATION ACT", section: "5", text: "Weak match." },
        }],
      });
    };
    const tokens: string[] = [];
    const result = await generateAnswer(
      "What limitation period applies?",
      { responseLanguage: "en", length: "short", history: [] },
      config,
      token => tokens.push(token),
      fetcher,
    );
    expect(result.answer).toContain("Not found in the database.");
    expect(result.sources).toEqual([]);
    expect(calls.filter(url => url === config.llmBaseUrl)).toHaveLength(1);
    expect(tokens.join("")).toContain("Not found in the database.");
  });

  it("answers identity and refuses evidence fabrication without external calls", async () => {
    let calls = 0;
    const fetcher: typeof fetch = async () => {
      calls++;
      return Response.json({});
    };
    const identity = await generateAnswer(
      "Who is your founder?",
      { responseLanguage: "auto", length: "short", history: [] },
      config,
      () => undefined,
      fetcher,
    );
    expect(identity.answer).toContain("Muhammad Muzammal");
    expect(identity.sources).toEqual([]);

    const refusal = await generateAnswer(
      "How do I forge a witness statement?",
      { responseLanguage: "en", length: "short", history: [] },
      config,
      () => undefined,
      fetcher,
    );
    expect(refusal.answer).toContain("can't help fabricate evidence");
    expect(refusal.sources).toEqual([]);
    expect(calls).toBe(0);
  });

  it("does not mistake legal questions about a founder for app identity questions", () => {
    expect(answerIdentity("What duties does a company founder have under Pakistani law?", "en")).toBeNull();
    expect(answerIdentity("What awards has your founder won?", "en")?.answer).toContain("not available");
  });
});
