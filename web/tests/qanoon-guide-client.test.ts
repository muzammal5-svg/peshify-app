import { describe, expect, it, vi } from "vitest";
import {
  QanoonFunctionError,
  readQanoonGuideStream,
} from "../lib/qanoon-guide";
import { resolveQanoonResponseLanguage } from "../lib/qanoon-guide";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AnswerMarkdown, answerTextForCopy } from "../components/qanoon-guide/AnswerMarkdown";

const completePayload = {
  chat_id: "chat-id",
  user_message_id: "user-message-id",
  message_id: "assistant-message-id",
  answer: "Research answer",
  sources: [{
    law: "Pakistan Penal Code",
    year: "1860",
    section: "302",
    source_url: "https://example.test/ppc",
    status: "current",
    text: "Source text",
    score: 0.9,
  }],
  detected_language: "en",
  response_language: "en",
  length: "detailed",
  category: "legal_research",
  search_query: "PPC 302",
};

describe("Qanoon Guide SSE client", () => {
  it("keeps the header UI language separate and resolves Auto from the latest message", () => {
    expect(resolveQanoonResponseLanguage("auto", "What is the penalty for theft?" )).toBe("en");
    expect(resolveQanoonResponseLanguage("auto", "What is bail in this case?" )).toBe("en");
    expect(resolveQanoonResponseLanguage("auto", "\u0686\u0648\u0631\u06cc \u06a9\u06cc \u0633\u0632\u0627 \u06a9\u06cc \u0627\u06cc\u061f")).toBe("ur");
    expect(resolveQanoonResponseLanguage("auto", "Kya mujhe bail mil sakti hai?")).toBe("roman_ur");
    expect(resolveQanoonResponseLanguage("ur", "What is theft?")).toBe("ur");
  });

  it("renders safe markdown and turns only source-backed markers into chips", () => {
    const sources = [{ law: "PPC", year: "1860", section: "379", source_url: "", status: "current", text: "Theft", score: 0.9 }];
    const content = "**Bold** and *italic*\n- one\n- two\n> quoted <script>bad</script>\n[SOURCE 3] [SOURCE 8]";
    const markup = renderToStaticMarkup(createElement(AnswerMarkdown, { content, sources, onSelectSource: () => undefined }));
    expect(markup).toContain("<strong>Bold</strong>");
    expect(markup).toContain("<em>italic</em>");
    expect(markup).toContain("<ul");
    expect(markup).toContain("<blockquote");
    expect(markup).toContain("&lt;script&gt;");
    expect(markup).not.toContain("[SOURCE");
    expect(markup).toContain(">[1]</button>");
    expect(answerTextForCopy(content, sources)).toContain("[1]");
    expect(answerTextForCopy(content, sources)).not.toContain("SOURCE");
  });

  it("parses events split across chunks and returns completion sources", async () => {
    const bytes = new TextEncoder().encode([
      `event: meta\ndata: ${JSON.stringify({ chat_id: "chat-id", user_message_id: "user-message-id" })}\n\n`,
      `event: token\ndata: ${JSON.stringify({ token: "Research " })}\n\n`,
      `event: token\ndata: ${JSON.stringify({ token: "answer" })}\n\n`,
      `event: complete\ndata: ${JSON.stringify(completePayload)}\n\n`,
    ].join(""));
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 29));
        controller.enqueue(bytes.slice(29, 113));
        controller.enqueue(bytes.slice(113));
        controller.close();
      },
    });
    const onMeta = vi.fn();
    const onToken = vi.fn();

    const result = await readQanoonGuideStream(new Response(stream), { onMeta, onToken });

    expect(onMeta).toHaveBeenCalledWith({
      chat_id: "chat-id",
      user_message_id: "user-message-id",
    });
    expect(onToken.mock.calls.map(([token]) => token).join("")).toBe("Research answer");
    expect(result.answer).toBe("Research answer");
    expect(result.sources[0]?.section).toBe("302");
  });

  it("maps SSE provider failures to a safe generic service error", async () => {
    const response = new Response(
      `event: error\ndata: ${JSON.stringify({ stage: "pinecone_embed", status: 503, code: "pinecone_embed_503" })}\n\n`,
    );

    await expect(readQanoonGuideStream(response, { onToken: () => undefined }))
      .rejects.toMatchObject({
        kind: "service", message: "service",
        diagnostic: { stage: "pinecone_embed", status: 503 },
      });
  });

  it("ignores nonconforming diagnostics and never forwards provider text", async () => {
    const response = new Response(
      `event: error\ndata: ${JSON.stringify({ stage: "pinecone_embed", status: 503, code: "wrong", message: "secret provider detail" })}\n\n`,
    );
    await expect(readQanoonGuideStream(response, { onToken: () => undefined }))
      .rejects.toMatchObject({ kind: "service", diagnostic: undefined });
  });
});
