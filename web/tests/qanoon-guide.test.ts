import { describe, expect, it, vi } from "vitest";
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
  queryIndex,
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

  it("uses the requested Pinecone inference model and query truncation settings", async () => {
    let requestBody: Record<string, unknown> | undefined;
    let requestHeaders: Headers | undefined;
    const fetcher: typeof fetch = async (input, init) => {
      expect(String(input)).toBe("https://api.pinecone.io/embed");
      requestHeaders = new Headers(init?.headers);
      requestBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
      return Response.json({ data: [{ values: Array.from({ length: 1024 }, () => 0) }] });
    };
    await embedQuery("section 302 PPC", config, fetcher);
    expect(requestBody).toMatchObject({
      model: "multilingual-e5-large",
      parameters: { input_type: "query", truncate: "END" },
      inputs: [{ text: "section 302 PPC" }],
    });
    expect(requestHeaders?.get("Api-Key")).toBe(config.pineconeApiKey);
    expect(requestHeaders?.get("X-Pinecone-Api-Version")).toBe("2025-04");
    expect(requestHeaders?.get("Content-Type")).toBe("application/json");
    expect(Object.keys(requestBody ?? {}).sort()).toEqual(["inputs", "model", "parameters"]);
  });

  it("builds a Pinecone query request with the configured host and optional metadata filter", async () => {
    let requestBody: Record<string, unknown> | undefined;
    const fetcher: typeof fetch = async (input, init) => {
      expect(String(input)).toBe(`https://${config.pineconeIndexHost}/query`);
      expect(new Headers(init?.headers).get("X-Pinecone-Api-Version")).toBe("2025-04");
      requestBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
      return Response.json({ matches: [] });
    };
    await queryIndex([0.25, 0.5], config, { law: { $eq: "THE PPC" } }, fetcher);
    expect(requestBody).toEqual({
      vector: [0.25, 0.5], topK: 10, includeMetadata: true,
      filter: { law: { $eq: "THE PPC" } },
    });
  });

  it("builds compatible Gemini rewrite and streaming answer calls", async () => {
    const llmBodies: Array<Record<string, unknown>> = [];
    const fetcher: typeof fetch = async (input, init) => {
      if (String(input) === config.llmBaseUrl) {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        llmBodies.push(body);
        if (body.stream === true) {
          return new Response('data: {"choices":[{"delta":{"content":"Answer [SOURCE 1]"}}]}\n\ndata: [DONE]\n\n', {
            headers: { "Content-Type": "text/event-stream" },
          });
        }
        return Response.json({ choices: [{ message: { content: "theft law" } }] });
      }
      if (String(input) === "https://api.pinecone.io/embed") {
        return Response.json({ data: [{ values: Array.from({ length: 1024 }, () => 0.1) }] });
      }
      return Response.json({ matches: [{
        id: "ppc-379", score: 0.9,
        metadata: { law: "Pakistan Penal Code", year: "1860", section: "379", text: "Whoever commits theft...", source_url: "", status: "current" },
      }] });
    };
    await generateAnswer("What is theft?", { responseLanguage: "en", length: "short", history: [] }, config, () => undefined, fetcher);
    expect(llmBodies).toHaveLength(2);
    expect(llmBodies[0]).toMatchObject({ model: config.llmModel, max_tokens: 120 });
    expect(Object.keys(llmBodies[0]!).sort()).toEqual(["max_tokens", "messages", "model"]);
    expect(llmBodies[1]).toMatchObject({ model: config.llmModel, max_tokens: 600, stream: true });
    expect(Object.keys(llmBodies[1]!).sort()).toEqual(["max_tokens", "messages", "model", "stream"]);
  });

  it("logs the Pinecone embedding error with echoed question text redacted", async () => {
    const sensitiveText = "Private tenancy question";
    const fetcher: typeof fetch = async () => Response.json({
      error: { message: `Invalid API key while processing ${sensitiveText}` },
    }, { status: 401 });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      await expect(embedQuery(sensitiveText, config, fetcher)).rejects.toThrow("HTTP 401");
      expect(log.mock.calls[0]?.[0]).toBe(JSON.stringify({
        stage: "pinecone_embed",
        status: 401,
        message: "Invalid API key while processing [request content redacted]",
      }));
      expect(String(log.mock.calls[0]?.[0])).not.toContain(sensitiveText);
      expect(String(log.mock.calls[0]?.[0])).not.toContain(config.pineconeApiKey);
    } finally {
      log.mockRestore();
    }
  });

  it("omits provider errors that echo only part of a question", async () => {
    const sensitiveText = "PPC theft case";
    const fetcher: typeof fetch = async () => Response.json({
      error: { message: "Bad request while processing PPC" },
    }, { status: 400 });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      await expect(embedQuery(sensitiveText, config, fetcher)).rejects.toThrow("HTTP 400");
      const diagnostic = JSON.parse(String(log.mock.calls[0]?.[0])) as { message: string };
      expect(diagnostic.message).toBe(
        "Provider error message omitted because it may contain request content",
      );
      expect(String(log.mock.calls[0]?.[0])).not.toContain("PPC");
    } finally {
      log.mockRestore();
    }
  });

  it("logs the Pinecone query provider message", async () => {
    const sensitiveText = "Private query";
    const fetcher: typeof fetch = async () => Response.json({
      error: { message: `Service unavailable for ${sensitiveText}` },
    }, { status: 503 });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      await expect(queryIndex([0.1], config, null, fetcher)).rejects.toThrow("HTTP 503");
      expect(log.mock.calls[0]?.[0]).toBe(JSON.stringify({
        stage: "pinecone_query",
        status: 503,
        message: `Service unavailable for ${sensitiveText}`,
      }));
    } finally {
      log.mockRestore();
    }
  });

  it("logs the LLM provider message with echoed prompt text redacted", async () => {
    const sensitiveText = "Private legal question";
    const fetcher: typeof fetch = async () => Response.json({
      error: { message: `Rate limit for prompt ${sensitiveText}` },
    }, { status: 429 });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      await expect(generateAnswer(
        sensitiveText,
        { responseLanguage: "en", length: "short", history: [] },
        config,
        () => undefined,
        fetcher,
      )).rejects.toThrow("HTTP 429");
      expect(log.mock.calls[0]?.[0]).toBe(JSON.stringify({
        stage: "llm_generate",
        status: 429,
        message: "Rate limit for prompt [request content redacted]",
      }));
      expect(String(log.mock.calls[0]?.[0])).not.toContain(sensitiveText);
    } finally {
      log.mockRestore();
    }
  });

  it("truncates provider error messages to 200 characters", async () => {
    const providerMessage = `Provider error ${"x".repeat(220)}`;
    const fetcher: typeof fetch = async () => Response.json({
      error: { message: providerMessage },
    }, { status: 400 });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      await expect(queryIndex([0.1], config, null, fetcher)).rejects.toThrow("HTTP 400");
      const diagnostic = JSON.parse(String(log.mock.calls[0]?.[0])) as { message: string };
      expect(diagnostic.message).toBe(providerMessage.slice(0, 200));
      expect(diagnostic.message).toHaveLength(200);
    } finally {
      log.mockRestore();
    }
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
