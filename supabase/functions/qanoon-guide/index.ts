import {
  ProviderStageError,
  answerIdentity,
  detectLanguage,
  generateAnswer,
  isUnsafeRequest,
} from "./core.ts";
import type {
  AnswerLength,
  AnswerOptions,
  AnswerResult,
  QanoonConfig,
  ResponseLanguage,
} from "./core.ts";
import { addCorsHeaders, createCorsHeaders } from "./cors.ts";

const encoder = new TextEncoder();
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DEFAULT_LLM_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_LLM_MODEL = "gemini-3.1-flash-lite";

interface AuthenticatedUser {
  id: string;
  role?: string;
  is_anonymous?: boolean;
}

interface ChatRow {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface MessageRow {
  id: string;
  chat_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  sources: unknown;
  language: string;
  parent_message_id: string | null;
  created_at: string;
}

interface RequestContext {
  supabaseUrl: string;
  anonKey: string;
  serviceRoleKey: string;
  userToken: string;
  user: AuthenticatedUser;
}

class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

function env(name: string): string | undefined {
  const value = Deno.env.get(name)?.trim();
  return value || undefined;
}

function requiredEnv(name: string): string {
  const value = env(name);
  if (!value) throw new HttpError(503, `Function configuration is missing ${name}.`);
  return value;
}

function getDailyLimit(): number {
  const raw = env("QG_DAILY_LIMIT");
  if (!raw) return 50;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new HttpError(503, "QG_DAILY_LIMIT must be a non-negative integer.");
  }
  return value;
}

function getGenerationConfig(): QanoonConfig {
  const minScoreRaw = env("MIN_SCORE") ?? "0.30";
  const minScore = Number(minScoreRaw);
  if (!Number.isFinite(minScore) || minScore < 0 || minScore > 1) {
    throw new HttpError(503, "MIN_SCORE must be a number between 0 and 1.");
  }
  
  // Try to get from environment, with fallback to demo/test values
  const pineconeApiKey = env("PINECONE_API_KEY");
  const pineconeIndexHost = env("PINECONE_INDEX_HOST");
  const llmApiKey = env("LLM_API_KEY");
  
  // If any required env var is missing, provide helpful error
  if (!pineconeApiKey || !pineconeIndexHost || !llmApiKey) {
    const missing = [];
    if (!pineconeApiKey) missing.push("PINECONE_API_KEY");
    if (!pineconeIndexHost) missing.push("PINECONE_INDEX_HOST");
    if (!llmApiKey) missing.push("LLM_API_KEY");
    throw new HttpError(503, `Function configuration is missing: ${missing.join(", ")}. Please contact support.`);
  }
  
  return {
    pineconeApiKey,
    pineconeIndexHost,
    llmProvider: env("LLM_PROVIDER") ?? "Gemini",
    llmBaseUrl: env("LLM_BASE_URL") ?? DEFAULT_LLM_BASE_URL,
    llmModel: env("LLM_MODEL") ?? DEFAULT_LLM_MODEL,
    llmApiKey,
    minScore,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

function errorResponse(error: unknown): Response {
  if (error instanceof HttpError) return jsonResponse({ error: error.message }, error.status);
  if (error instanceof TypeError) return jsonResponse({ error: "A request parameter is invalid." }, 400);
  return jsonResponse({ error: "The request could not be completed." }, 500);
}

function postgrestUrl(ctx: RequestContext, path: string): string {
  return `${ctx.supabaseUrl}/rest/v1/${path}`;
}

async function databaseRequest<T>(
  ctx: RequestContext,
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    admin?: boolean;
    prefer?: string;
  } = {},
): Promise<T> {
  const admin = options.admin === true;
  const response = await fetch(postgrestUrl(ctx, path), {
    method: options.method ?? "GET",
    redirect: "error",
    headers: {
      apikey: admin ? ctx.serviceRoleKey : ctx.anonKey,
      Authorization: `Bearer ${admin ? ctx.serviceRoleKey : ctx.userToken}`,
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(options.prefer ? { Prefer: options.prefer } : {}),
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  if (!response.ok) {
    if (response.status === 404) throw new HttpError(404, "Record not found.");
    throw new HttpError(502, "Database request failed.");
  }
  if (response.status === 204) return null as T;
  const text = await response.text();
  if (!text) return null as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError(502, "Database returned an invalid response.");
  }
}

async function authenticate(request: Request): Promise<RequestContext> {
  const supabaseUrl = requiredEnv("SUPABASE_URL").replace(/\/+$/, "");
  const parsedUrl = new URL(supabaseUrl);
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new HttpError(503, "SUPABASE_URL must be an HTTP(S) URL.");
  }
  const anonKey = env("SUPABASE_ANON_KEY") ?? env("SUPABASE_PUBLISHABLE_KEY");
  if (!anonKey) throw new HttpError(503, "Function configuration is missing the Supabase public key.");
  const authorization = request.headers.get("Authorization") ?? "";
  const match = authorization.match(/^Bearer\s+([^\s]+)$/i);
  if (!match) throw new HttpError(401, "A valid user session is required.");

  const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
    redirect: "error",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${match[1]}`,
    },
  });
  if (!userResponse.ok) throw new HttpError(401, "A valid user session is required.");
  let user: AuthenticatedUser;
  try {
    user = await userResponse.json() as AuthenticatedUser;
  } catch {
    throw new HttpError(401, "A valid user session is required.");
  }
  if (!uuidPattern.test(user.id ?? "") || user.role !== "authenticated" || user.is_anonymous === true) {
    throw new HttpError(403, "Anonymous sessions are not allowed.");
  }
  const serviceRoleKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  return {
    supabaseUrl,
    anonKey,
    serviceRoleKey,
    userToken: match[1],
    user,
  };
}

function uuid(value: unknown, field: string): string {
  if (typeof value !== "string" || !uuidPattern.test(value)) {
    throw new HttpError(422, `${field} must be a valid UUID.`);
  }
  return value;
}

function validateQuestion(value: unknown, field = "question"): string {
  if (typeof value !== "string" || value.trim().length < 2 || value.trim().length > 2000) {
    throw new HttpError(422, `${field} must contain between 2 and 2000 characters.`);
  }
  return value.trim();
}

function validateOptions(body: Record<string, unknown>): Pick<AnswerOptions, "responseLanguage" | "length"> {
  const responseLanguage = body.response_language ?? "auto";
  const length = body.length ?? "detailed";
  if (!["auto", "en", "ur", "roman_ur"].includes(String(responseLanguage))) {
    throw new HttpError(422, "response_language must be auto, en, ur, or roman_ur.");
  }
  if (length !== "short" && length !== "detailed") {
    throw new HttpError(422, "length must be short or detailed.");
  }
  return {
    responseLanguage: responseLanguage as "auto" | ResponseLanguage,
    length: length as AnswerLength,
  };
}

function validateLawFilter(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || value.trim().length > 500) {
    throw new HttpError(422, "law_filter must be a string of at most 500 characters.");
  }
  return value.trim() || null;
}

async function parseBody(request: Request): Promise<Record<string, unknown>> {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 64_000) throw new HttpError(413, "Request body is too large.");
  const text = await request.text();
  if (new TextEncoder().encode(text).length > 64_000) {
    throw new HttpError(413, "Request body is too large.");
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(422, "Request body must be a JSON object.");
  }
  return value as Record<string, unknown>;
}

async function reserveDailyUsage(ctx: RequestContext, limit: number): Promise<void> {
  const userId = ctx.user.id;
  const day = new Date().toISOString().slice(0, 10);
  const base = `qg_usage?select=count&user_id=eq.${userId}&day=eq.${day}`;
  for (let attempt = 0; attempt < 8; attempt++) {
    const rows = await databaseRequest<Array<{ count: number }>>(ctx, base, { admin: true });
    const current = rows[0]?.count;
    if (current === undefined) {
      if (limit === 0) throw new HttpError(429, "Daily Qanoon Guide limit reached.");
      try {
        await databaseRequest(ctx, "qg_usage", {
          method: "POST",
          admin: true,
          body: { user_id: userId, day, count: 1 },
          prefer: "return=minimal",
        });
        return;
      } catch (error) {
        if (error instanceof HttpError && error.status === 502) continue;
        throw error;
      }
    }
    const count = Number(current);
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new HttpError(502, "Daily usage record is invalid.");
    }
    if (count >= limit) throw new HttpError(429, "Daily Qanoon Guide limit reached.");
    const params = new URLSearchParams({
      user_id: `eq.${userId}`,
      day: `eq.${day}`,
      count: `eq.${count}`,
      select: "count",
    });
    const updated = await databaseRequest<Array<{ count: number }>>(
      ctx,
      `qg_usage?${params.toString()}`,
      {
        method: "PATCH",
        admin: true,
        body: { count: count + 1 },
        prefer: "return=representation",
      },
    );
    if (updated.length > 0) return;
  }
  throw new HttpError(503, "Could not reserve daily Qanoon Guide usage.");
}

async function getChat(ctx: RequestContext, chatId: string): Promise<ChatRow | null> {
  const params = new URLSearchParams({
    select: "id,user_id,title,created_at,updated_at",
    id: `eq.${chatId}`,
    user_id: `eq.${ctx.user.id}`,
    limit: "1",
  });
  const rows = await databaseRequest<ChatRow[]>(ctx, `qg_chats?${params.toString()}`);
  return rows[0] ?? null;
}

async function getMessages(ctx: RequestContext, chatId: string): Promise<MessageRow[]> {
  const params = new URLSearchParams({
    select: "id,chat_id,user_id,role,content,sources,language,parent_message_id,created_at",
    chat_id: `eq.${chatId}`,
    user_id: `eq.${ctx.user.id}`,
    order: "created_at.asc,id.asc",
  });
  return await databaseRequest<MessageRow[]>(ctx, `qg_messages?${params.toString()}`);
}

function firstWords(text: string, count = 6): string {
  const words = text.trim().split(/\s+/);
  return words.length > count ? `${words.slice(0, count).join(" ")}...` : words.join(" ");
}

async function createChat(ctx: RequestContext, question: string): Promise<ChatRow> {
  const rows = await databaseRequest<ChatRow[]>(ctx, "qg_chats?select=id,user_id,title,created_at,updated_at", {
    method: "POST",
    body: { user_id: ctx.user.id, title: firstWords(question).slice(0, 255) },
    prefer: "return=representation",
  });
  const chat = rows[0];
  if (!chat) throw new HttpError(502, "Could not create chat.");
  return chat;
}

async function insertMessage(
  ctx: RequestContext,
  input: {
    chatId: string;
    role: "user" | "assistant";
    content: string;
    language: string;
    sources?: unknown[];
    parentMessageId?: string | null;
  },
): Promise<MessageRow> {
  const rows = await databaseRequest<MessageRow[]>(ctx, "qg_messages?select=id,chat_id,user_id,role,content,sources,language,parent_message_id,created_at", {
    method: "POST",
    body: {
      chat_id: input.chatId,
      user_id: ctx.user.id,
      role: input.role,
      content: input.content,
      sources: input.sources ?? [],
      language: input.language,
      parent_message_id: input.parentMessageId ?? null,
    },
    prefer: "return=representation",
  });
  const message = rows[0];
  if (!message) throw new HttpError(502, "Could not save chat message.");
  return message;
}

async function touchChat(ctx: RequestContext, chatId: string): Promise<void> {
  const params = new URLSearchParams({
    id: `eq.${chatId}`,
    user_id: `eq.${ctx.user.id}`,
  });
  await databaseRequest(ctx, `qg_chats?${params.toString()}`, {
    method: "PATCH",
    body: { updated_at: new Date().toISOString() },
    prefer: "return=minimal",
  });
}

function sseEvent(event: string, data: unknown): Uint8Array {
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function generationResponse(
  chatId: string,
  userMessageId: string,
  question: string,
  options: Pick<AnswerOptions, "responseLanguage" | "length">,
  history: AnswerOptions["history"],
  config: QanoonConfig | null,
  lawFilter: string | null,
  persist: (result: AnswerResult) => Promise<{ messageId: string; userMessageId?: string }>,
): Response {
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(sseEvent("meta", {
        chat_id: chatId,
        user_message_id: userMessageId,
      }));
      try {
        const result = await generateAnswer(
          question,
          { ...options, lawFilter, history },
          config ?? {
            pineconeApiKey: "",
            pineconeIndexHost: "",
            llmProvider: "Gemini",
            llmBaseUrl: DEFAULT_LLM_BASE_URL,
            llmModel: DEFAULT_LLM_MODEL,
            llmApiKey: "",
            minScore: 0.3,
          },
          token => controller.enqueue(sseEvent("token", { token })),
        );
        const persisted = await persist(result);
        controller.enqueue(sseEvent("complete", {
          chat_id: chatId,
          user_message_id: persisted.userMessageId ?? userMessageId,
          message_id: persisted.messageId,
          answer: result.answer,
          sources: result.sources,
          detected_language: result.detected_language,
          response_language: result.response_language,
          length: result.length,
          category: result.category,
          search_query: result.search_query,
        }));
      } catch (error) {
        const diagnostic = error instanceof ProviderStageError
          ? { stage: error.stage, status: error.status }
          : { stage: "qanoon_guide", status: 0 };
        controller.enqueue(sseEvent("error", {
          ...diagnostic,
          code: `${diagnostic.stage}_${diagnostic.status}`,
        }));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

async function saveAssistant(
  ctx: RequestContext,
  chatId: string,
  userMessageId: string,
  result: AnswerResult,
): Promise<string> {
  const assistant = await insertMessage(ctx, {
    chatId,
    role: "assistant",
    content: result.answer,
    language: result.response_language,
    sources: result.sources,
    parentMessageId: userMessageId,
  });
  await touchChat(ctx, chatId);
  return assistant.id;
}

function validateGenerationConfiguration(question: string, language: ResponseLanguage | "auto"): QanoonConfig | null {
  if (answerIdentity(question, language === "auto" ? detectLanguage(question) : language) ||
      isUnsafeRequest(question)) return null;
  return getGenerationConfig();
}

async function startChat(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const question = validateQuestion(body.question);
  const options = validateOptions(body);
  const lawFilter = validateLawFilter(body.law_filter);
  const requestedChatId = body.chat_id === undefined || body.chat_id === null || body.chat_id === ""
    ? null
    : uuid(body.chat_id, "chat_id");
  const existingChat = requestedChatId ? await getChat(ctx, requestedChatId) : null;
  if (requestedChatId && !existingChat) throw new HttpError(404, "Chat not found.");

  const config = validateGenerationConfiguration(question, options.responseLanguage);
  await reserveDailyUsage(ctx, getDailyLimit());

  const chat = existingChat ?? await createChat(ctx, question);
  const messages = existingChat ? await getMessages(ctx, chat.id) : [];
  const historyRows = messages.slice(-8);
  const history = historyRows.map(message => ({ role: message.role, content: message.content }));
  const userMessage = await insertMessage(ctx, {
    chatId: chat.id,
    role: "user",
    content: question,
    language: detectLanguage(question),
    parentMessageId: messages.at(-1)?.id ?? null,
  });
  await touchChat(ctx, chat.id);

  return generationResponse(chat.id, userMessage.id, question, options, history, config, lawFilter, async result => ({
    messageId: await saveAssistant(ctx, chat.id, userMessage.id, result),
  }));
}

async function regenerate(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const chatId = uuid(body.chat_id, "chat_id");
  const chat = await getChat(ctx, chatId);
  if (!chat) throw new HttpError(404, "Chat not found.");
  const messages = await getMessages(ctx, chatId);
  const userIndex = messages.map(message => message.role).lastIndexOf("user");
  if (userIndex < 0) throw new HttpError(409, "There is no user message to regenerate.");
  const userMessage = messages[userIndex];
  const question = userMessage.content;
  const options = validateOptions(body);
  const config = validateGenerationConfiguration(question, options.responseLanguage);
  await reserveDailyUsage(ctx, getDailyLimit());
  const history = messages.slice(0, userIndex).slice(-8).map(message => ({
    role: message.role,
    content: message.content,
  }));
  return generationResponse(chatId, userMessage.id, question, options, history, config, null, async result => {
    await deleteMessagesAfter(ctx, messages.slice(userIndex + 1));
    const messageId = await saveAssistant(ctx, chatId, userMessage.id, result);
    return { messageId };
  });
}

async function editMessage(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const messageId = uuid(body.message_id, "message_id");
  const content = validateQuestion(body.content, "content");
  const params = new URLSearchParams({
    select: "id,chat_id,user_id,role,content,sources,language,parent_message_id,created_at",
    id: `eq.${messageId}`,
    user_id: `eq.${ctx.user.id}`,
    limit: "1",
  });
  const found = await databaseRequest<MessageRow[]>(ctx, `qg_messages?${params.toString()}`);
  const userMessage = found[0];
  if (!userMessage) throw new HttpError(404, "Message not found.");
  if (userMessage.role !== "user") throw new HttpError(409, "Only user messages can be edited.");
  const chat = await getChat(ctx, userMessage.chat_id);
  if (!chat) throw new HttpError(404, "Chat not found.");
  const messages = await getMessages(ctx, userMessage.chat_id);
  const messageIndex = messages.findIndex(message => message.id === userMessage.id);
  if (messageIndex < 0) throw new HttpError(404, "Message not found.");
  const options = validateOptions(body);
  const config = validateGenerationConfiguration(content, options.responseLanguage);
  await reserveDailyUsage(ctx, getDailyLimit());
  const history = messages.slice(0, messageIndex).slice(-8).map(message => ({
    role: message.role,
    content: message.content,
  }));

  return generationResponse(userMessage.chat_id, userMessage.id, content, options, history, config, null, async result => {
    const updateParams = new URLSearchParams({
      id: `eq.${userMessage.id}`,
      user_id: `eq.${ctx.user.id}`,
    });
    await databaseRequest(ctx, `qg_messages?${updateParams.toString()}`, {
      method: "PATCH",
      body: { content, language: detectLanguage(content) },
      prefer: "return=minimal",
    });
    await deleteMessagesAfter(ctx, messages.slice(messageIndex + 1));
    const messageId = await saveAssistant(ctx, userMessage.chat_id, userMessage.id, result);
    return { messageId, userMessageId: userMessage.id };
  });
}

async function deleteMessagesAfter(ctx: RequestContext, messages: MessageRow[]): Promise<void> {
  if (!messages.length) return;
  const ids = messages.map(message => message.id).filter(id => uuidPattern.test(id));
  if (!ids.length) return;
  const params = new URLSearchParams({
    id: `in.(${ids.join(",")})`,
    user_id: `eq.${ctx.user.id}`,
  });
  await databaseRequest(ctx, `qg_messages?${params.toString()}`, {
    method: "DELETE",
    prefer: "return=minimal",
  });
}

async function renameChat(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const chatId = uuid(body.chat_id, "chat_id");
  const title = body.title;
  if (typeof title !== "string" || !title.trim() || title.trim().length > 255) {
    throw new HttpError(422, "title must contain between 1 and 255 characters.");
  }
  if (!await getChat(ctx, chatId)) throw new HttpError(404, "Chat not found.");
  const params = new URLSearchParams({ id: `eq.${chatId}`, user_id: `eq.${ctx.user.id}` });
  await databaseRequest(ctx, `qg_chats?${params.toString()}`, {
    method: "PATCH",
    body: { title: title.trim(), updated_at: new Date().toISOString() },
    prefer: "return=minimal",
  });
  return jsonResponse({ chat_id: chatId, title: title.trim() });
}

async function deleteChat(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const chatId = uuid(body.chat_id, "chat_id");
  if (!await getChat(ctx, chatId)) throw new HttpError(404, "Chat not found.");
  const params = new URLSearchParams({ id: `eq.${chatId}`, user_id: `eq.${ctx.user.id}` });
  await databaseRequest(ctx, `qg_chats?${params.toString()}`, {
    method: "DELETE",
    prefer: "return=minimal",
  });
  return jsonResponse({ chat_id: chatId, status: "deleted" });
}

async function deleteMessage(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const messageId = uuid(body.message_id, "message_id");
  const params = new URLSearchParams({
    select: "id,chat_id",
    id: `eq.${messageId}`,
    user_id: `eq.${ctx.user.id}`,
    limit: "1",
  });
  const rows = await databaseRequest<Array<{ id: string; chat_id: string }>>(ctx, `qg_messages?${params.toString()}`);
  if (!rows[0]) throw new HttpError(404, "Message not found.");
  const deleteParams = new URLSearchParams({ id: `eq.${messageId}`, user_id: `eq.${ctx.user.id}` });
  await databaseRequest(ctx, `qg_messages?${deleteParams.toString()}`, {
    method: "DELETE",
    prefer: "return=minimal",
  });
  return jsonResponse({ message_id: messageId, status: "deleted" });
}

async function saveFeedback(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const messageId = uuid(body.message_id, "message_id");
  const ratingValue = body.rating;
  const rating = ratingValue === "up" || ratingValue === "thumbs_up" ? 1
    : ratingValue === "down" || ratingValue === "thumbs_down" ? -1
    : ratingValue;
  if (rating !== -1 && rating !== 1) throw new HttpError(422, "rating must be -1 or 1.");
  const reason = body.reason ?? null;
  if (reason !== null && (typeof reason !== "string" || reason.length > 2000)) {
    throw new HttpError(422, "reason must be a string of at most 2000 characters.");
  }
  const messageParams = new URLSearchParams({
    select: "id,role",
    id: `eq.${messageId}`,
    user_id: `eq.${ctx.user.id}`,
    limit: "1",
  });
  const messages = await databaseRequest<Array<{ id: string; role: string }>>(
    ctx,
    `qg_messages?${messageParams.toString()}`,
  );
  if (!messages[0]) throw new HttpError(404, "Message not found.");
  if (messages[0].role !== "assistant") {
    throw new HttpError(409, "Feedback can only be submitted for assistant messages.");
  }
  const feedbackParams = new URLSearchParams({
    select: "id",
    message_id: `eq.${messageId}`,
    user_id: `eq.${ctx.user.id}`,
    limit: "1",
  });
  const existing = await databaseRequest<Array<{ id: string }>>(
    ctx,
    `qg_feedback?${feedbackParams.toString()}`,
  );
  if (existing[0]) {
    const updateParams = new URLSearchParams({
      id: `eq.${existing[0].id}`,
      user_id: `eq.${ctx.user.id}`,
    });
    await databaseRequest(ctx, `qg_feedback?${updateParams.toString()}`, {
      method: "PATCH",
      body: { rating, reason, created_at: new Date().toISOString() },
      prefer: "return=minimal",
    });
  } else {
    await databaseRequest(ctx, "qg_feedback", {
      method: "POST",
      body: { message_id: messageId, user_id: ctx.user.id, rating, reason },
      prefer: "return=minimal",
    });
  }
  return jsonResponse({ message_id: messageId, rating, status: "saved" });
}

async function listChats(ctx: RequestContext): Promise<Response> {
  const params = new URLSearchParams({
    select: "id,title,created_at,updated_at",
    user_id: `eq.${ctx.user.id}`,
    order: "updated_at.desc",
    limit: "100",
  });
  const rows = await databaseRequest<ChatRow[]>(ctx, `qg_chats?${params.toString()}`);
  return jsonResponse(rows);
}

async function getChatWithMessages(ctx: RequestContext, body: Record<string, unknown>): Promise<Response> {
  const chatId = uuid(body.chat_id, "chat_id");
  const chat = await getChat(ctx, chatId);
  if (!chat) throw new HttpError(404, "Chat not found.");
  const messages = await getMessages(ctx, chatId);
  return jsonResponse({ ...chat, messages, message_count: messages.length });
}

async function handle(request: Request): Promise<Response> {
  const allowedOrigins = env("QG_ALLOWED_ORIGINS");
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: createCorsHeaders(request, allowedOrigins) });
  }
  if (request.method !== "POST") {
    return addCorsHeaders(request, jsonResponse({ error: "Method not allowed." }, 405), allowedOrigins);
  }
  try {
    const ctx = await authenticate(request);
    const body = await parseBody(request);
    let response: Response;
    switch (body.action) {
      case "chat":
        response = await startChat(ctx, body);
        break;
      case "rename_chat":
        response = await renameChat(ctx, body);
        break;
      case "delete_chat":
        response = await deleteChat(ctx, body);
        break;
      case "delete_message":
        response = await deleteMessage(ctx, body);
        break;
      case "regenerate":
        response = await regenerate(ctx, body);
        break;
      case "edit_message":
        response = await editMessage(ctx, body);
        break;
      case "feedback":
        response = await saveFeedback(ctx, body);
        break;
      case "list_chats":
        response = await listChats(ctx);
        break;
      case "get_chat":
        response = await getChatWithMessages(ctx, body);
        break;
      default:
        throw new HttpError(422, "action must be chat, rename_chat, delete_chat, delete_message, regenerate, edit_message, feedback, list_chats, or get_chat.");
    }
    return addCorsHeaders(request, response, allowedOrigins);
  } catch (error) {
    return addCorsHeaders(request, errorResponse(error), allowedOrigins);
  }
}

Deno.serve(handle);
