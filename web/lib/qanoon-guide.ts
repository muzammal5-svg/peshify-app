import { supabase } from "@/lib/supabase/client";

export type QanoonResponseLanguage = "auto" | "en" | "ur" | "roman_ur";
export type QanoonAnswerLength = "short" | "detailed";

const ROMAN_URDU_WORDS = new Set([
  "aap", "apka", "apni", "aur", "hai", "hain", "ka", "kab", "ke", "ki", "kya", "kyun", "lagay", "lagega", "liye", "mein", "mera", "meri", "mujhe", "mujhay", "nahin", "nahi", "par", "pe", "se", "saza", "tha", "wala", "wali", "ye", "yeh", "kanoon", "qanoon", "chahiye", "karun", "karein", "kaise", "kis", "kisi", "koi", "ko", "ho", "hoga", "hua", "karna", "karne", "kar", "sakta", "sakti", "sakte", "mulzim", "zameenat", "milegi", "mil", "mila", "mili", "milta", "milti", "bata", "batao", "batayein", "samjha", "samjhao", "dein", "den",
]);

export function resolveQanoonResponseLanguage(
  preference: QanoonResponseLanguage,
  latestMessage: string,
): Exclude<QanoonResponseLanguage, "auto"> {
  if (preference !== "auto") return preference;
  if (/[\u0600-\u06ff]/u.test(latestMessage)) return "ur";
  const words = latestMessage.toLocaleLowerCase().match(/[a-z]+/g) ?? [];
  const matches = words.filter(word => ROMAN_URDU_WORDS.has(word)).length;
  return matches >= 2 || (words.length <= 4 && matches === 1) ? "roman_ur" : "en";
}

export interface QanoonSource {
  law: string;
  year: string;
  section: string;
  source_url: string;
  status: string;
  text: string;
  score: number;
}

export interface QanoonStreamMeta {
  chat_id: string;
  user_message_id: string;
}

export interface QanoonStreamComplete extends QanoonStreamMeta {
  message_id: string;
  answer: string;
  sources: QanoonSource[];
  detected_language: "en" | "ur" | "roman_ur";
  response_language: "en" | "ur" | "roman_ur";
  length: QanoonAnswerLength;
  category: string;
  search_query: string;
}

export type QanoonFunctionErrorKind = "auth" | "limit" | "service";
export type QanoonProviderStage = "pinecone_embed" | "pinecone_query" | "llm_generate" | "qanoon_guide";

export class QanoonFunctionError extends Error {
  constructor(
    readonly kind: QanoonFunctionErrorKind,
    readonly diagnostic?: { stage: QanoonProviderStage; status: number },
  ) {
    super(kind);
    this.name = "QanoonFunctionError";
  }
}

export interface QanoonStreamCallbacks {
  onMeta?: (meta: QanoonStreamMeta) => void;
  onToken: (token: string) => void;
  signal?: AbortSignal;
  fetcher?: typeof fetch;
}

function isResponseLanguage(value: unknown): value is QanoonStreamComplete["response_language"] {
  return value === "en" || value === "ur" || value === "roman_ur";
}

function isAnswerLength(value: unknown): value is QanoonAnswerLength {
  return value === "short" || value === "detailed";
}

function isSource(value: unknown): value is QanoonSource {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const source = value as Record<string, unknown>;
  return typeof source.law === "string" &&
    typeof source.year === "string" &&
    typeof source.section === "string" &&
    typeof source.source_url === "string" &&
    typeof source.status === "string" &&
    typeof source.text === "string" &&
    typeof source.score === "number";
}

function functionUrl(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
  if (!url || !key || !/^https?:\/\//i.test(url)) {
    throw new QanoonFunctionError("service");
  }
  return { url: `${url}/functions/v1/qanoon-guide`, key };
}

async function postAction(
  body: Record<string, unknown>,
  signal?: AbortSignal,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.access_token) {
    throw new QanoonFunctionError("auth");
  }
  const endpoint = functionUrl();
  let response: Response;
  try {
    response = await fetcher(endpoint.url, {
      method: "POST",
      redirect: "error",
      signal,
      headers: {
        apikey: endpoint.key,
        Authorization: `Bearer ${data.session.access_token}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new QanoonFunctionError("service");
  }
  if (response.status === 401 || response.status === 403) {
    throw new QanoonFunctionError("auth");
  }
  if (response.status === 429) throw new QanoonFunctionError("limit");
  if (!response.ok) {
    throw new QanoonFunctionError("service", {
      stage: "qanoon_guide",
      status: response.status,
    });
  }
  return response;
}

function parseFrame(
  frame: string,
  callbacks: Pick<QanoonStreamCallbacks, "onMeta" | "onToken">,
): QanoonStreamComplete | null {
  let event = "message";
  const dataLines: string[] = [];
  for (const line of frame.split(/\r?\n/)) {
    if (!line || line.startsWith(":")) continue;
    const separator = line.indexOf(":");
    const field = separator < 0 ? line : line.slice(0, separator);
    let value = separator < 0 ? "" : line.slice(separator + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") event = value;
    if (field === "data") dataLines.push(value);
  }
  if (!dataLines.length) return null;

  let payload: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(dataLines.join("\n"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid event payload");
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    throw new QanoonFunctionError("service");
  }

  if (event === "meta" && typeof payload.chat_id === "string" &&
      typeof payload.user_message_id === "string") {
    callbacks.onMeta?.({
      chat_id: payload.chat_id,
      user_message_id: payload.user_message_id,
    });
  } else if (event === "token" && typeof payload.token === "string") {
    callbacks.onToken(payload.token);
  } else if (event === "error") {
    const stage = payload.stage;
    const status = payload.status;
    const code = payload.code;
    const validStage = stage === "pinecone_embed" || stage === "pinecone_query" || stage === "llm_generate" || stage === "qanoon_guide";
    const validStatus = typeof status === "number" && Number.isInteger(status) && status >= 0 && status <= 599;
    const expectedCode = validStage && validStatus ? `${stage}_${status}` : null;
    throw new QanoonFunctionError("service", validStage && validStatus && code === expectedCode
      ? { stage, status }
      : undefined);
  } else if (event === "complete") {
    const rawSources = payload.sources;
    const sources = Array.isArray(rawSources)
      ? rawSources.filter((source): source is QanoonSource => isSource(source))
      : null;
    if (
      typeof payload.chat_id !== "string" ||
      typeof payload.user_message_id !== "string" ||
      typeof payload.message_id !== "string" ||
      typeof payload.answer !== "string" ||
      !sources ||
      !Array.isArray(rawSources) ||
      sources.length !== rawSources.length ||
      !isResponseLanguage(payload.detected_language) ||
      !isResponseLanguage(payload.response_language) ||
      !isAnswerLength(payload.length) ||
      typeof payload.category !== "string" ||
      typeof payload.search_query !== "string"
    ) {
      throw new QanoonFunctionError("service");
    }
    return {
      chat_id: payload.chat_id,
      user_message_id: payload.user_message_id,
      message_id: payload.message_id,
      answer: payload.answer,
      sources,
      detected_language: payload.detected_language,
      response_language: payload.response_language,
      length: payload.length,
      category: payload.category,
      search_query: payload.search_query,
    };
  }
  return null;
}

export async function readQanoonGuideStream(
  response: Response,
  callbacks: QanoonStreamCallbacks,
): Promise<QanoonStreamComplete> {
  if (!response.body) throw new QanoonFunctionError("service");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let complete: QanoonStreamComplete | null = null;

  const processFrames = (final: boolean) => {
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = final ? "" : frames.pop() ?? "";
    for (const frame of frames) {
      if (frame.trim()) complete = parseFrame(frame, callbacks) ?? complete;
    }
    if (final && buffer.trim()) {
      complete = parseFrame(buffer, callbacks) ?? complete;
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      processFrames(false);
    }
    buffer += decoder.decode();
    processFrames(true);
  } catch (error) {
    if (error instanceof QanoonFunctionError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new QanoonFunctionError("service");
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  if (!complete) throw new QanoonFunctionError("service");
  return complete;
}

export async function streamQanoonGuide(
  body: Record<string, unknown>,
  callbacks: QanoonStreamCallbacks,
): Promise<QanoonStreamComplete> {
  const response = await postAction(body, callbacks.signal, callbacks.fetcher);
  try {
    return await readQanoonGuideStream(response, callbacks);
  } catch (error) {
    if (error instanceof QanoonFunctionError && error.kind === "service" && !error.diagnostic) {
      throw new QanoonFunctionError("service", {
        stage: "qanoon_guide",
        status: response.status,
      });
    }
    throw error;
  }
}

export async function postQanoonGuideAction(
  body: Record<string, unknown>,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const response = await postAction(body, undefined, fetcher);
  await response.arrayBuffer();
}
