"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  BookOpen,
  Check,
  Clock3,
  Copy,
  ExternalLink,
  FileSearch,
  Gavel,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { LangSwitcher } from "@/components/shared/LangSwitcher";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/lib/supabase/client";
import {
  postQanoonGuideAction,
  QanoonFunctionError,
  streamQanoonGuide,
  type QanoonAnswerLength,
  type QanoonFunctionErrorKind,
  type QanoonResponseLanguage,
  type QanoonSource,
  type QanoonStreamMeta,
} from "@/lib/qanoon-guide";
import type { Json, Tables } from "@/types/supabase";
import { AnswerMarkdown, answerTextForCopy } from "./AnswerMarkdown";
import { QanoonGuideMark } from "./QanoonGuideMark";
import { QanoonGuideCoverage } from "./QanoonGuideCoverage";
import { RequestLawButton } from "./RequestLawButton";
import { dismissQanoonGuideWelcome, isQanoonGuideWelcomeDismissed, markQanoonGuideVisited } from "@/lib/qanoon-guide-visit";
import { resolveQanoonResponseLanguage } from "@/lib/qanoon-guide";
import { shouldShowQanoonGuideNotFoundCard } from "@/lib/qanoon-guide-not-found";

type Chat = Tables<"qg_chats">;
type Message = Tables<"qg_messages">;
type UiErrorKind = QanoonFunctionErrorKind | "load" | "action" | "empty";

interface PendingUserMessage {
  id: string;
  content: string;
}

interface EditPreview {
  id: string;
  content: string;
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

function sourcesFromJson(value: Json): QanoonSource[] {
  if (!Array.isArray(value)) return [];
  const sources: QanoonSource[] = [];
  for (const item of value) {
    if (isSource(item)) sources.push(item);
  }
  return sources;
}

function safeSourceUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function errorKind(error: unknown): UiErrorKind {
  if (error instanceof QanoonFunctionError) return error.kind;
  return "action";
}

function isResponseLanguage(value: string): value is QanoonResponseLanguage {
  return value === "auto" || value === "en" || value === "ur" || value === "roman_ur";
}

function isAnswerLength(value: string): value is QanoonAnswerLength {
  return value === "short" || value === "detailed";
}

export function QanoonGuideWorkspace() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatSearch, setChatSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [lawFilter, setLawFilter] = useState("");
  const [responseLanguage, setResponseLanguage] = useState<QanoonResponseLanguage>("auto");
  const [answerLength, setAnswerLength] = useState<QanoonAnswerLength>("detailed");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lawFilterOpen, setLawFilterOpen] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [streamingAnswer, setStreamingAnswer] = useState<string | null>(null);
  const [pendingUserMessage, setPendingUserMessage] = useState<PendingUserMessage | null>(null);
  const [editPreview, setEditPreview] = useState<EditPreview | null>(null);
  const [error, setError] = useState<UiErrorKind | null>(null);
  const [errorDiagnostic, setErrorDiagnostic] = useState<{ stage: string; status: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingChatTitle, setEditingChatTitle] = useState("");
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingMessageContent, setEditingMessageContent] = useState("");
  const [feedback, setFeedback] = useState<Record<string, -1 | 1>>({});
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const retryRequest = useRef<{ body: Record<string, unknown>; question?: string } | null>(null);
  const abortController = useRef<AbortController | null>(null);
  const userId = user?.id;

  const loadChats = useCallback(async () => {
    if (!userId) {
      setLoadingChats(false);
      setError("auth");
      return;
    }
    setLoadingChats(true);
    try {
      const { data, error: queryError } = await supabase
        .from("qg_chats")
        .select("id,title,created_at,updated_at,user_id")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(100);
      if (queryError) throw queryError;
      setChats(data ?? []);
      setError(current => current === "load" ? null : current);
    } catch {
      setError("load");
    } finally {
      setLoadingChats(false);
    }
  }, [userId]);

  const loadMessages = useCallback(async (chatId: string) => {
    if (!userId) {
      setError("auth");
      return;
    }
    setLoadingMessages(true);
    try {
      const { data, error: queryError } = await supabase
        .from("qg_messages")
        .select("id,chat_id,user_id,role,content,sources,language,parent_message_id,created_at")
        .eq("chat_id", chatId)
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
      if (queryError) throw queryError;
      setMessages(data ?? []);
      setError(current => current === "load" ? null : current);
    } catch {
      setMessages([]);
      setError("load");
    } finally {
      setLoadingMessages(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadChats();
  }, [loadChats]);

  useEffect(() => {
    markQanoonGuideVisited();
    setShowWelcome(!isQanoonGuideWelcomeDismissed());
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setSuggestionIndex(index => (index + 1) % 4), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const visibleChats = useMemo(() => {
    const query = chatSearch.trim().toLocaleLowerCase();
    return query ? chats.filter(chat => chat.title.toLocaleLowerCase().includes(query)) : chats;
  }, [chats, chatSearch]);

  const lastAssistantId = useMemo(
    () => [...messages].reverse().find(message => message.role === "assistant")?.id,
    [messages],
  );

  const beginNewChat = () => {
    if (streaming) return;
    setActiveChatId(null);
    setMessages([]);
    setDraft("");
    setError(null);
    setNotice(null);
    setMobileHistoryOpen(false);
  };

  const openChat = async (chatId: string) => {
    if (streaming) return;
    setActiveChatId(chatId);
    setMessages([]);
    setError(null);
    setNotice(null);
    setMobileHistoryOpen(false);
    await loadMessages(chatId);
  };

  const runStream = async (
    body: Record<string, unknown>,
    options: { question?: string; editedMessage?: EditPreview } = {},
  ) => {
    if (streaming) return;
    const controller = new AbortController();
    abortController.current = controller;
    let responseChatId = activeChatId;
    setStreaming(true);
    setStreamingAnswer("");
    setPendingUserMessage(null);
    setEditPreview(options.editedMessage ?? null);
    setError(null);
    setNotice(null);

    try {
      const result = await streamQanoonGuide(body, {
        signal: controller.signal,
        onMeta: (meta: QanoonStreamMeta) => {
          responseChatId = meta.chat_id;
          setActiveChatId(meta.chat_id);
          if (options.question) {
            setPendingUserMessage({ id: meta.user_message_id, content: options.question });
          }
          if (userId) {
            const now = new Date().toISOString();
            setChats(previous => {
              const existing = previous.find(chat => chat.id === meta.chat_id);
              const chat: Chat = {
                id: meta.chat_id,
                user_id: userId,
                title: existing?.title ?? options.question?.slice(0, 72) ?? t("qanoonGuide.newChatTitle"),
                created_at: existing?.created_at ?? now,
                updated_at: now,
              };
              return [chat, ...previous.filter(item => item.id !== meta.chat_id)];
            });
          }
        },
        onToken: token => setStreamingAnswer(current => `${current ?? ""}${token}`),
      });
      responseChatId = result.chat_id;
      setActiveChatId(result.chat_id);
      await Promise.all([loadMessages(result.chat_id), loadChats()]);
    } catch (caught) {
      const aborted = caught instanceof DOMException && caught.name === "AbortError";
      if (!aborted) {
        setError(errorKind(caught));
        setErrorDiagnostic(caught instanceof QanoonFunctionError && caught.kind === "service"
          ? caught.diagnostic ?? { stage: "qanoon_guide", status: 0 }
          : null);
      }
      if (responseChatId) {
        await Promise.all([loadMessages(responseChatId), loadChats()]);
      }
    } finally {
      setStreaming(false);
      setStreamingAnswer(null);
      setPendingUserMessage(null);
      setEditPreview(null);
      abortController.current = null;
    }
  };

  const sendQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const question = draft.trim();
    if (!question) {
      setError("empty");
      return;
    }
    setDraft("");
    const body = {
      action: "chat",
      question,
      ...(activeChatId ? { chat_id: activeChatId } : {}),
      response_language: resolveQanoonResponseLanguage(responseLanguage, question),
      length: answerLength,
      law_filter: lawFilter.trim() || null,
    };
    retryRequest.current = { body, question };
    await runStream(body, { question });
  };

  const stopGeneration = () => abortController.current?.abort();

  const renameChat = async (chatId: string) => {
    const title = editingChatTitle.trim();
    if (!userId || !title) return;
    try {
      const { data: updated, error: updateError } = await supabase
        .from("qg_chats")
        .update({ title, updated_at: new Date().toISOString() })
        .eq("id", chatId)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();
      if (updateError) throw updateError;
      if (!updated) throw new Error("Chat could not be renamed.");
      setChats(previous => previous.map(chat => chat.id === chatId ? { ...chat, title } : chat));
      setEditingChatId(null);
      setNotice(null);
    } catch {
      setError("action");
    }
  };

  const deleteChat = async (chatId: string) => {
    if (!userId) {
      setError("auth");
      return;
    }
    try {
      const { data: deleted, error: deleteError } = await supabase
        .from("qg_chats")
        .delete()
        .eq("id", chatId)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();
      if (deleteError) throw deleteError;
      if (!deleted) throw new Error("Chat could not be deleted.");
      setChats(previous => previous.filter(chat => chat.id !== chatId));
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
      setDeletingChatId(null);
    } catch {
      setError("action");
    }
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedItem(key);
      setNotice(t("qanoonGuide.copied"));
      window.setTimeout(() => setNotice(current => current === t("qanoonGuide.copied") ? null : current), 1600);
      window.setTimeout(() => setCopiedItem(current => current === key ? null : current), 1600);
    } catch {
      setError("action");
    }
  };

  const submitFeedback = async (messageId: string, rating: -1 | 1) => {
    try {
      await postQanoonGuideAction({
        action: "feedback",
        message_id: messageId,
        rating,
      });
      setFeedback(previous => ({ ...previous, [messageId]: rating }));
      setNotice(t("qanoonGuide.feedbackSaved"));
      setError(null);
    } catch (caught) {
      setError(errorKind(caught));
      setErrorDiagnostic(caught instanceof QanoonFunctionError && caught.kind === "service"
        ? caught.diagnostic ?? { stage: "qanoon_guide", status: 0 }
        : null);
    }
  };

  const saveEditedMessage = async (messageId: string) => {
    const content = editingMessageContent.trim();
    if (!content) {
      setError("empty");
      return;
    }
    const message = messages.find(item => item.id === messageId);
    if (!message) return;
    setEditingMessageId(null);
    const body = {
      action: "edit_message",
      message_id: messageId,
      content,
      response_language: resolveQanoonResponseLanguage(responseLanguage, content),
      length: answerLength,
    };
    retryRequest.current = { body };
    await runStream(body, { editedMessage: { id: messageId, content } });
  };

  const regenerate = async () => {
    if (!activeChatId) return;
    const latestQuestion = [...messages].reverse().find(message => message.role === "user")?.content ?? "";
    const body = {
      action: "regenerate",
      chat_id: activeChatId,
      response_language: resolveQanoonResponseLanguage(responseLanguage, latestQuestion),
      length: answerLength,
    };
    retryRequest.current = { body };
    await runStream(body);
  };

  const errorMessage = error === "auth" ? t("qanoonGuide.notSignedIn")
    : error === "limit" ? t("qanoonGuide.dailyLimit")
      : error === "service" ? t("qanoonGuide.serviceUnavailable")
        : error === "load" ? t("qanoonGuide.chatLoadError")
          : error === "empty" ? t("qanoonGuide.emptyQuestion")
            : error === "action" ? t("qanoonGuide.actionFailed")
              : null;

  return (
    <div className="qg-shell min-w-0 space-y-4">

      {/* ── Page header ── */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <QanoonGuideMark className="h-7 w-7 shrink-0 qg-mark" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <h1 className="qg-gold-text text-lg font-bold tracking-tight sm:text-xl">{t("qanoonGuide.title")}</h1>
              <span className="rounded-full border border-[var(--qg-gold)]/30 px-2 py-0.5 text-[10px] font-semibold text-[var(--qg-gold)] leading-none">{t("qanoonGuide.statusPill")}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-snug mt-0.5 hidden sm:block">{t("qanoonGuide.subtitle")}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <LangSwitcher compact />
          <button
            type="button"
            onClick={() => setSettingsOpen(open => !open)}
            aria-expanded={settingsOpen}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${settingsOpen ? "border-border bg-secondary text-foreground" : "border-border/60 text-muted-foreground hover:text-foreground hover:bg-secondary"}`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("qanoonGuide.settings")}</span>
          </button>
          <button
            type="button"
            onClick={beginNewChat}
            disabled={streaming}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--qg-gold)] text-[var(--qg-gold-contrast)] text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t("qanoonGuide.newChat")}</span>
          </button>
        </div>
      </div>

      {/* ── Settings panel ── */}
      {settingsOpen && (
        <div className="rounded-xl border border-border/80 bg-card p-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-muted-foreground">
            <span className="mb-1.5 block">{t("qanoonGuide.responseLanguage")}</span>
            <select
              className="input min-h-[44px]"
              value={responseLanguage}
              onChange={event => {
                if (isResponseLanguage(event.target.value)) setResponseLanguage(event.target.value);
              }}
            >
              <option value="auto">{t("qanoonGuide.languageAuto")}</option>
              <option value="en">{t("qanoonGuide.languageEnglish")}</option>
              <option value="ur">{t("qanoonGuide.languageUrdu")}</option>
              <option value="roman_ur">{t("qanoonGuide.languageRomanUrdu")}</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-muted-foreground">
            <span className="mb-1.5 block">{t("qanoonGuide.answerLength")}</span>
            <select
              className="input min-h-[44px]"
              value={answerLength}
              onChange={event => {
                if (isAnswerLength(event.target.value)) setAnswerLength(event.target.value);
              }}
            >
              <option value="short">{t("qanoonGuide.lengthShort")}</option>
              <option value="detailed">{t("qanoonGuide.lengthDetailed")}</option>
            </select>
          </label>
        </div>
      )}

      {/* ── Welcome notice (dismissible) ── */}
      {showWelcome && (
        <div className="flex items-start gap-2.5 rounded-lg border border-border/60 bg-secondary/40 px-3.5 py-2.5 text-xs" role="note">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="min-w-0 flex-1 text-muted-foreground leading-relaxed">{t("qanoonGuide.welcome")}</p>
          <button
            type="button"
            className="shrink-0 text-muted-foreground hover:text-foreground transition-colors p-0.5"
            onClick={() => { dismissQanoonGuideWelcome(); setShowWelcome(false); }}
            aria-label={t("qanoonGuide.dismiss")}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <QanoonGuideCoverage />

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <span>{errorMessage}</span>
          {(error === "auth" || error === "service" || error === "limit") && (
            <span className="inline-flex items-center gap-3">
              {error === "auth" && <a className="font-semibold underline underline-offset-2" href="/auth/sign-in/">{t("auth.signIn")}</a>}
              <button type="button" className="font-semibold underline underline-offset-2" onClick={() => { const retry = retryRequest.current; if (retry) void runStream(retry.body, retry.question ? { question: retry.question } : {}); }}>{t("common.retry")}</button>
            </span>
          )}
          {error === "service" && errorDiagnostic && (
            <span className="w-full text-xs opacity-75">
              {errorDiagnostic.stage} · {errorDiagnostic.status > 0 ? `HTTP ${errorDiagnostic.status}` : t("qanoonGuide.noHttpStatus")}
            </span>
          )}
          {error === "auth" && (
            <a className="font-semibold underline underline-offset-2" href="/auth/sign-in/">
              {t("auth.signIn")}
            </a>
          )}
          {error === "load" && (
            <button type="button" className="font-semibold underline underline-offset-2" onClick={() => void loadChats()}>
              {t("common.retry")}
            </button>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="fixed inset-x-4 bottom-24 z-50 mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-full border border-border bg-card px-4 py-2 text-center text-sm text-foreground shadow-lg">{notice}</p>
      )}

      <button
        type="button"
        className="flex min-h-10 w-full items-center justify-between rounded-xl border border-border bg-card px-3 text-start text-sm font-medium text-foreground lg:hidden"
        aria-expanded={mobileHistoryOpen}
        onClick={() => setMobileHistoryOpen(open => !open)}
      >
        <span className="inline-flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-primary" aria-hidden="true" />
          {t("qanoonGuide.searchChats")}
        </span>
        <span>{mobileHistoryOpen ? "−" : "+"}</span>
      </button>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(230px,280px)_minmax(0,1fr)]">
        <aside className={`min-w-0 ${mobileHistoryOpen ? "block" : "hidden lg:block"}`}>
          <Card padding="sm" className="flex max-h-[min(70dvh,720px)] min-h-40 flex-col">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">{t("qanoonGuide.searchChats")}</h2>
              <button
                type="button"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
                aria-label={t("qanoonGuide.cancel")}
                onClick={() => setMobileHistoryOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <Input
              aria-label={t("qanoonGuide.searchChats")}
              placeholder={t("qanoonGuide.searchChats")}
              value={chatSearch}
              onChange={event => setChatSearch(event.target.value)}
              leftElement={<Search className="h-4 w-4" />}
              className="min-h-10 text-sm"
            />
            <div className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain">
              {loadingChats ? (
                <div className="space-y-2 px-1 py-2" aria-label={t("qanoonGuide.loadingChats")}>
                  {[0, 1, 2, 3].map(item => <div key={item} className="h-10 animate-pulse rounded-lg bg-secondary" />)}
                </div>
              ) : visibleChats.length === 0 ? (
                <p className="px-2 py-3 text-xs text-muted-foreground">
                  {chatSearch ? t("qanoonGuide.noSearchResults") : t("qanoonGuide.noChats")}
                </p>
              ) : visibleChats.map(chat => (
                <div
                  key={chat.id}
                  className={`rounded-lg border p-2 ${activeChatId === chat.id ? "border-primary/40 bg-primary/10" : "border-transparent hover:bg-secondary/70"}`}
                >
                  {editingChatId === chat.id ? (
                    <div className="space-y-2">
                      <Input
                        aria-label={t("qanoonGuide.chatTitlePlaceholder")}
                        value={editingChatTitle}
                        maxLength={255}
                        onChange={event => setEditingChatTitle(event.target.value)}
                        className="min-h-9 text-xs"
                      />
                      <div className="flex gap-2">
                        <Button type="button" size="xs" onClick={() => void renameChat(chat.id)}>
                          {t("qanoonGuide.save")}
                        </Button>
                        <Button type="button" size="xs" variant="ghost" onClick={() => setEditingChatId(null)}>
                          {t("qanoonGuide.cancel")}
                        </Button>
                      </div>
                    </div>
                  ) : deletingChatId === chat.id ? (
                    <div className="space-y-2">
                      <p className="text-xs font-medium">{t("qanoonGuide.deleteChatTitle")}</p>
                      <p className="text-xs text-muted-foreground">{t("qanoonGuide.deleteChatDescription")}</p>
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" size="xs" variant="danger" onClick={() => void deleteChat(chat.id)}>
                          {t("qanoonGuide.confirmDelete")}
                        </Button>
                        <Button type="button" size="xs" variant="ghost" onClick={() => setDeletingChatId(null)}>
                          {t("qanoonGuide.cancel")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-w-0 items-center gap-1">
                      <button
                        type="button"
                        className="min-h-10 min-w-0 flex-1 truncate text-start text-xs font-medium"
                        onClick={() => void openChat(chat.id)}
                        disabled={streaming}
                      >
                        {chat.title || t("qanoonGuide.newChatTitle")}
                      </button>
                      <button
                        type="button"
                        className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        aria-label={t("qanoonGuide.rename")}
                        title={t("qanoonGuide.rename")}
                        onClick={() => {
                          setEditingChatId(chat.id);
                          setEditingChatTitle(chat.title);
                        }}
                        disabled={streaming}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        className="rounded-md p-2 text-muted-foreground hover:bg-danger/10 hover:text-danger"
                        aria-label={t("qanoonGuide.delete")}
                        title={t("qanoonGuide.delete")}
                        onClick={() => setDeletingChatId(chat.id)}
                        disabled={streaming}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </aside>

        <section className="min-w-0">
          <Card padding="none" className="flex min-h-[58dvh] flex-col overflow-hidden">
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-5">
              {loadingMessages ? (
                <div className="space-y-5 py-4" aria-label={t("common.loading")}>
                  <div className="h-4 w-3/4 animate-pulse rounded bg-secondary" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-secondary" />
                  <div className="ms-auto h-16 w-2/3 animate-pulse rounded-2xl bg-secondary" />
                  <div className="h-28 w-5/6 animate-pulse rounded-2xl bg-secondary" />
                </div>
              ) : messages.length === 0 && !pendingUserMessage && streamingAnswer === null ? (
                <div className="flex min-h-[32dvh] flex-col justify-center px-1 py-4 sm:px-3">
                  <div className="mb-5 flex flex-col items-center text-center">
                    <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--qg-gold)]/25 bg-[var(--qg-gold)]/10"><QanoonGuideMark className="h-9 w-9" /></span>
                    <h2 className="text-lg font-semibold">{t("qanoonGuide.startTitle")}</h2>
                    <p className="mt-1 max-w-md text-sm text-muted-foreground">{t("qanoonGuide.startDescription")}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {([
                      [FileSearch, "quickSection"], [Gavel, "quickBail"], [ShieldCheck, "quickEvidence"], [Clock3, "quickLimitation"],
                    ] as const).map(([Icon, key]) => (
                      <button key={key} type="button" onClick={() => setDraft(t(`qanoonGuide.${key}Prompt`))} className="group flex min-h-16 items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 text-start transition-colors hover:border-[var(--qg-gold)]/50 hover:bg-[var(--qg-gold)]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qg-gold)]">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--qg-gold)]/10 text-[var(--qg-gold)]"><Icon className="h-4 w-4" /></span>
                        <span className="min-w-0"><span className="block text-sm font-semibold">{t(`qanoonGuide.${key}`)}</span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{t(`qanoonGuide.${key}Prompt`)}</span></span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <span className="text-xs text-muted-foreground">{t("qanoonGuide.tryPrompt")}</span>
                    {[0, 1].map(offset => ((suggestionIndex + offset) % 4) + 1).map(index => (
                      <button key={index} type="button" onClick={() => setDraft(t(`qanoonGuide.suggestion${index}`))} className="rounded-full border border-[var(--qg-gold)]/30 bg-[var(--qg-gold)]/5 px-3 py-1.5 text-xs text-[var(--qg-gold)] transition-colors hover:bg-[var(--qg-gold)]/10">
                        {t(`qanoonGuide.suggestion${index}`)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((message, messageIndex) => (
                    <MessageCard
                      key={message.id}
                      message={message}
                      questionForRequest={[...messages.slice(0, messageIndex)].reverse().find(item => item.role === "user")?.content ?? ""}
                      displayedContent={editPreview?.id === message.id ? editPreview.content : message.content}
                      isLastAssistant={message.id === lastAssistantId}
                      isEditing={editingMessageId === message.id}
                      editContent={editingMessageContent}
                      feedbackValue={feedback[message.id]}
                      streaming={streaming}
                      copiedItem={copiedItem}
                      onEdit={() => {
                        setEditingMessageId(message.id);
                        setEditingMessageContent(message.content);
                      }}
                      onEditChange={setEditingMessageContent}
                      onEditSave={() => void saveEditedMessage(message.id)}
                      onEditCancel={() => setEditingMessageId(null)}
                      onCopy={text => void copyText(text, `answer:${message.id}`)}
                      onCopyCitation={(citation, key) => void copyText(citation, key)}
                      onRegenerate={() => void regenerate()}
                      onFeedback={rating => void submitFeedback(message.id, rating)}
                    />
                  ))}
                  {pendingUserMessage && (
                    <div key={pendingUserMessage.id} className="qg-user-message ms-auto max-w-[92%] rounded-2xl rounded-ee-sm px-4 py-3 text-sm sm:max-w-[85%]" dir="auto">
                      {pendingUserMessage.content}
                    </div>
                  )}
                  {streamingAnswer !== null && (
                    <div className="max-w-[96%] space-y-2 rounded-2xl border border-border bg-secondary/60 px-4 py-3 sm:max-w-[90%]">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--qg-gold)]">
                        <Sparkles className="h-4 w-4 text-[var(--qg-gold)]" />
                        {t("qanoonGuide.title")}
                      </div>
                      <div aria-live="polite">{streamingAnswer ? <AnswerMarkdown content={streamingAnswer} sources={[]} onSelectSource={() => undefined} /> : <span className="qg-typing" aria-label={t("qanoonGuide.thinking")}><i /><i /><i /></span>}</div>
                    </div>
                  )}
                </>
              )}
            </div>

            <form onSubmit={sendQuestion} className="border-t border-border/60 bg-card px-3 py-3 sm:px-4 sm:py-3.5">

              {/* ── Top toolbar: Search within + Stop ── */}
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={`inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors ${lawFilter ? "border-primary/50 bg-primary/10 text-primary" : "border-border/70 bg-secondary/60 text-muted-foreground hover:text-foreground hover:border-border"}`}
                  aria-expanded={lawFilterOpen}
                  onClick={() => setLawFilterOpen(open => !open)}
                >
                  <BookOpen className="h-3 w-3 shrink-0" />
                  {t("qanoonGuide.searchWithin")}
                  {lawFilter && <span className="max-w-28 truncate">{lawFilter}</span>}
                </button>
                {streaming && (
                  <button
                    type="button"
                    onClick={stopGeneration}
                    className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-border/70 bg-secondary/60 px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Square className="h-3 w-3 shrink-0" />
                    {t("qanoonGuide.stop")}
                  </button>
                )}
              </div>

              {/* ── Law filter input ── */}
              {lawFilterOpen && (
                <div className="mb-2.5">
                  <Input
                    aria-label={t("qanoonGuide.searchWithin")}
                    placeholder={t("qanoonGuide.searchWithinPlaceholder")}
                    value={lawFilter}
                    maxLength={500}
                    onChange={event => setLawFilter(event.target.value)}
                    className="min-h-9 text-sm"
                  />
                </div>
              )}

              {/* ── Composer box ── */}
              <div className="relative rounded-xl border border-border/80 bg-secondary/30 focus-within:border-border focus-within:bg-card transition-colors">
                <Textarea
                  aria-label={t("qanoonGuide.composerPlaceholder")}
                  placeholder={t("qanoonGuide.composerPlaceholder")}
                  value={draft}
                  onChange={event => setDraft(event.target.value)}
                  rows={3}
                  maxLength={2000}
                  autoRtl
                  className="w-full resize-none border-0 bg-transparent px-4 pt-3.5 pb-12 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 min-h-[96px] max-h-48"
                  onKeyDown={event => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  disabled={streaming}
                />
                {/* Send button — anchored bottom-right inside the box */}
                <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground/60 hidden sm:block select-none">
                    {draft.length > 0 ? `${draft.length}/2000` : "Enter ↵ to send"}
                  </span>
                  <button
                    type="submit"
                    disabled={streaming || !draft.trim()}
                    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[var(--qg-gold)] text-[var(--qg-gold-contrast)] text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t("qanoonGuide.send")}</span>
                  </button>
                </div>
              </div>

              {/* ── Disclaimer ── */}
              <p className="mt-2 text-[11px] text-muted-foreground/70 leading-relaxed">
                {t("qanoonGuide.avoidClientNames")} {t("qanoonGuide.disclaimer")}
              </p>
            </form>
          </Card>
        </section>
      </div>
    </div>
  );
}

interface MessageCardProps {
  message: Message;
  questionForRequest: string;
  displayedContent: string;
  isLastAssistant: boolean;
  isEditing: boolean;
  editContent: string;
  feedbackValue?: -1 | 1;
  streaming: boolean;
  copiedItem: string | null;
  onEdit: () => void;
  onEditChange: (value: string) => void;
  onEditSave: () => void;
  onEditCancel: () => void;
  onCopy: (text: string) => void;
  onCopyCitation: (citation: string, key: string) => void;
  onRegenerate: () => void;
  onFeedback: (rating: -1 | 1) => void;
}

function MessageCard({
  message,
  questionForRequest,
  displayedContent,
  isLastAssistant,
  isEditing,
  editContent,
  feedbackValue,
  streaming,
  copiedItem,
  onEdit,
  onEditChange,
  onEditSave,
  onEditCancel,
  onCopy,
  onCopyCitation,
  onRegenerate,
  onFeedback,
}: MessageCardProps) {
  const { t } = useTranslation();
  const isUser = message.role === "user";
  const sources = isUser ? [] : sourcesFromJson(message.sources);
  const notFound = shouldShowQanoonGuideNotFoundCard({
    role: message.role,
    streaming,
    content: displayedContent,
    sourceCount: sources.length,
  });
  const answerCopyKey = `answer:${message.id}`;

  return (
    <article className={`min-w-0 ${isUser ? "ms-auto max-w-[92%] sm:max-w-[85%]" : "max-w-[96%] sm:max-w-[90%]"}`}>
      {isEditing ? (
        <div className="space-y-2">
          <Textarea
            aria-label={t("qanoonGuide.edit")}
            value={editContent}
            onChange={event => onEditChange(event.target.value)}
            rows={3}
            maxLength={2000}
            autoRtl
            className="min-h-20"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={onEditSave} disabled={streaming}>
              {t("qanoonGuide.save")}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onEditCancel}>
              {t("qanoonGuide.cancel")}
            </Button>
          </div>
        </div>
      ) : (
        <div className={`rounded-2xl px-4 py-3 ${isUser ? "qg-user-message" : "border border-border bg-secondary/60"}`}>
          {!isUser && (
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--qg-gold)]">
              <Sparkles className="h-4 w-4 text-[var(--qg-gold)]" />
              {t("qanoonGuide.title")}
            </div>
          )}
          {isUser ? (
            <p className="whitespace-pre-wrap break-words text-sm leading-7" dir="auto">{displayedContent}</p>
          ) : (
            <AnswerMarkdown content={displayedContent} sources={sources} onSelectSource={index => {
              const target = document.getElementById(`qg-source-${message.id}-${index}`);
              if (!target) return;
              const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
              target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
              target.classList.add("qg-source-highlight");
              window.setTimeout(() => target.classList.remove("qg-source-highlight"), 1600);
            }} />
          )}
        </div>
      )}

      {!isEditing && (
        <div className={`mt-2 flex flex-wrap items-center gap-1 ${isUser ? "justify-end" : "justify-start"}`}>
          {isUser ? (
            <button
              type="button"
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
              onClick={onEdit}
              disabled={streaming}
            >
              <Pencil className="h-3.5 w-3.5" />
              {t("qanoonGuide.edit")}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                onClick={() => onCopy(isUser ? displayedContent : answerTextForCopy(displayedContent, sources))}
              >
                {copiedItem === answerCopyKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedItem === answerCopyKey ? t("qanoonGuide.copied") : t("qanoonGuide.copy")}
              </button>
              {isLastAssistant && (
                <button
                  type="button"
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
                  onClick={onRegenerate}
                  disabled={streaming}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {t("qanoonGuide.regenerate")}
                </button>
              )}
              <span className="ms-auto text-xs text-muted-foreground">{t("qanoonGuide.feedbackPrompt")}</span>
              <button
                type="button"
                aria-label={t("qanoonGuide.feedbackPrompt")}
                className={`rounded-lg p-2 hover:bg-secondary ${feedbackValue === 1 ? "text-primary" : "text-muted-foreground"}`}
                onClick={() => onFeedback(1)}
              >
                <ThumbsUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={t("qanoonGuide.feedbackPrompt")}
                className={`rounded-lg p-2 hover:bg-secondary ${feedbackValue === -1 ? "text-danger" : "text-muted-foreground"}`}
                onClick={() => onFeedback(-1)}
              >
                <ThumbsDown className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}

      {!isUser && !notFound && (
        <div className="mt-3 space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground">{t("qanoonGuide.sources")}</h3>
          {sources.length === 0 ? (
            <p className="text-xs text-muted-foreground">{t("qanoonGuide.noSources")}</p>
          ) : sources.map((source, index) => {
            const citation = `${source.law}, Section ${source.section}${source.year ? ` (${source.year})` : ""}`;
            const citationKey = `citation:${message.id}:${index}`;
            const sourceUrl = safeSourceUrl(source.source_url);
            return (
              <div id={`qg-source-${message.id}-${index}`} key={`${source.law}:${source.section}:${index}`} className="qg-source-card flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-border/80 bg-card px-3 py-2.5 text-xs transition-colors">
                <span className="flex min-w-0 flex-1 items-center gap-2 font-medium text-foreground">
                  <span className="rounded-md bg-[var(--qg-gold)]/10 px-2 py-1 font-semibold text-[var(--qg-gold)]">[{index + 1}] {t("qanoonGuide.section")} {source.section}</span>
                  <span className="truncate">{source.law}</span>
                </span>
                {sourceUrl && (
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center gap-1 text-primary hover:underline"
                  >
                    {t("qanoonGuide.openSource")}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  className="inline-flex min-h-8 items-center gap-1 text-muted-foreground hover:text-foreground"
                  onClick={() => onCopyCitation(citation, citationKey)}
                >
                  {copiedItem === citationKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedItem === citationKey ? t("qanoonGuide.copied") : t("qanoonGuide.copyCitation")}
                </button>
                <details className="w-full border-t border-border/70 pt-2 text-muted-foreground">
                  <summary className="cursor-pointer select-none text-xs font-medium hover:text-foreground">{t("qanoonGuide.fullText")}</summary>
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-foreground" dir="auto">{source.text}</p>
                </details>
              </div>
            );
          })}
        </div>
      )}
      {notFound && !isEditing && (
        <div className="mt-3 flex min-w-0 flex-col items-start gap-3 rounded-xl border border-[var(--qg-gold)]/25 bg-[var(--qg-gold)]/5 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-foreground" dir="auto">{t("qanoonGuide.notFoundNotice")}</p>
          <RequestLawButton question={questionForRequest} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-[var(--qg-gold)] px-4 py-2 text-xs font-semibold text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--qg-gold)]">{t("qanoonGuide.requestLaw")}</RequestLawButton>
        </div>
      )}
    </article>
  );
}
