import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clsx } from "clsx";
import { Camera, Layers, List, Loader2, MessageSquarePlus, Send, Sparkles, Square, Trash2, X } from "lucide-react";
import { api, ApiError, errorMessage, postSse, qs } from "../lib/api";
import { useAiReady, useSubject, useSubjectId } from "../lib/queries";
import { useUi } from "../lib/store";
import { uuid } from "../lib/uuid";
import { relative } from "../lib/format";
import type { ConversationDetail, ConversationSummary, TutorMessage } from "../lib/types";
import { Markdown } from "./Markdown";
import { Button, ErrorNote, IconButton, Notice, Spinner } from "./ui";
import { EXAM_CONDITION_MODES, type WorkspaceMode } from "@shared/constants";

interface Pending {
  clientId: string;
  text: string;
  reply: string;
  status: "streaming" | "error" | "stopped";
  error?: string;
  imageCount: number;
}

type Link = Partial<Record<"unitId" | "topicId" | "questionId" | "attemptId", string | null>>;

const QUICK_PROMPTS = [
  { label: "Give me a hint", text: "Give me a hint for the next step, without the answer." },
  { label: "Explain this", text: "Explain the idea behind this, step by step, and check I follow." },
  { label: "Quiz me", text: "Ask me three short questions to check my understanding of this topic, one at a time." },
  { label: "I'm stuck", text: "I'm stuck and not sure where to start." },
];

export function TutorPanel({ docked }: { docked: boolean }) {
  const { tutorOpen, setTutorOpen, conversationId, setConversationId, screen, sessionId, tutorRequest, clearTutorRequest, captureWorking, shareQuestion } = useUi();
  const qc = useQueryClient();
  const subjectId = useSubjectId();
  const { subject } = useSubject();
  const { ready, status } = useAiReady();
  const [showList, setShowList] = useState(false);
  const [text, setText] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [pendingLink, setPendingLink] = useState<{ link: Link; title?: string } | null>(null);
  const [attachWorking, setAttachWorking] = useState(false);
  const [confirmExam, setConfirmExam] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const examConditions = EXAM_CONDITION_MODES.includes((screen.mode ?? "") as WorkspaceMode);

  const conv = useQuery({
    queryKey: ["conversation", conversationId],
    queryFn: () => api.get<ConversationDetail>(`/api/tutor/conversations/${conversationId}`),
    enabled: Boolean(conversationId) && tutorOpen,
    retry: (count, err) => count < 2 && !(err instanceof ApiError && err.status === 404),
  });
  useEffect(() => {
    if (conv.error instanceof ApiError && conv.error.status === 404) setConversationId(null);
  }, [conv.error, setConversationId]);

  // A conversation stays in its subject.
  const convSubject = conv.data?.conversation.subjectId;
  useEffect(() => {
    if (convSubject && subjectId && convSubject !== subjectId) setConversationId(null);
  }, [convSubject, subjectId, setConversationId]);

  const list = useQuery({
    queryKey: ["conversations", subjectId],
    queryFn: () => api.get<ConversationSummary[]>(`/api/tutor/conversations${qs({ subjectId, limit: 40 })}`),
    enabled: tutorOpen && showList && Boolean(subjectId),
  });

  // A page asked for a new conversation about something specific.
  useEffect(() => {
    if (!tutorRequest) return;
    setConversationId(null);
    setPending(null);
    setShowList(false);
    setPendingLink({ link: tutorRequest.link, title: tutorRequest.title });
    if (tutorRequest.prompt) setText(tutorRequest.prompt);
    clearTutorRequest();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [tutorRequest, clearTutorRequest, setConversationId]);

  const messages: TutorMessage[] = conv.data?.messages ?? [];
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, pending?.reply, pending?.status]);

  const deleteConv = useMutation({
    mutationFn: (id: string) => api.del(`/api/tutor/conversations/${id}`),
    onSuccess: (_d, id) => {
      if (id === conversationId) setConversationId(null);
      void qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const makeCards = useMutation({
    mutationFn: () => api.post<{ created: unknown[]; duplicates: unknown[] }>(`/api/tutor/conversations/${conversationId}/flashcards`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["flashcard-stats"] }),
  });

  async function ensureConversation(): Promise<string> {
    if (conversationId) return conversationId;
    const link = pendingLink?.link ?? { unitId: screen.unitId, topicId: screen.topicId, questionId: screen.questionId, attemptId: screen.attemptId };
    const created = await api.post<{ id: string }>("/api/tutor/conversations", { ...link, subjectId: Object.values(link).some(Boolean) ? null : subjectId, sessionId, title: pendingLink?.title ?? null });
    setPendingLink(null);
    setConversationId(created.id);
    return created.id;
  }

  async function send(messageText: string, retry?: Pending) {
    const body = messageText.trim();
    if (!body || pending?.status === "streaming") return;
    if (examConditions && !retry && !confirmExam) {
      setConfirmExam(true);
      return;
    }
    setConfirmExam(false);
    const clientId = retry?.clientId ?? uuid();
    setPending({ clientId, text: body, reply: "", status: "streaming", imageCount: 0 });
    setText("");
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      let imageFileIds: string[] = [];
      // Without its picture the tutor still knows the question's number and booklet, so a failure here is not an error.
      await shareQuestion?.().catch(() => undefined);
      if (attachWorking && captureWorking && !retry) {
        imageFileIds = await captureWorking();
        setPending((p) => (p ? { ...p, imageCount: imageFileIds.length } : p));
      }
      const id = await ensureConversation();
      let finished = false;
      await postSse(
        `/api/tutor/conversations/${id}/messages`,
        { text: body, clientId, context: { ...screen, subjectId, screen: screen.screen.slice(0, 500), imageFileIds: imageFileIds.length ? imageFileIds : null } },
        {
          onEvent: (event, data) => {
            if (event === "delta") {
              const d = (data as { text: string }).text;
              setPending((p) => (p && p.clientId === clientId ? { ...p, reply: p.reply + d } : p));
            } else if (event === "done") {
              finished = true;
            } else if (event === "error") {
              finished = true;
              setPending((p) => (p && p.clientId === clientId ? { ...p, status: "error", error: (data as { error: string }).error } : p));
            }
          },
        },
        controller.signal,
      );
      setAttachWorking(false);
      await qc.invalidateQueries({ queryKey: ["conversation", id] });
      void qc.invalidateQueries({ queryKey: ["conversations"] });
      setPending((p) => {
        if (!p || p.clientId !== clientId || p.status !== "streaming") return p;
        // The stored conversation now holds this exchange.
        if (finished) return null;
        return { ...p, status: "error", error: "The connection closed before the reply finished." };
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setPending((p) => (p && p.clientId === clientId ? { ...p, status: "stopped" } : p));
        if (conversationId) void qc.invalidateQueries({ queryKey: ["conversation", conversationId] });
      } else {
        setPending((p) => (p && p.clientId === clientId ? { ...p, status: "error", error: errorMessage(err) } : p));
      }
    } finally {
      abortRef.current = null;
    }
  }

  function newConversation() {
    setConversationId(null);
    setPending(null);
    setPendingLink(null);
    setShowList(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  const contextLabel = useMemo(() => {
    const parts = [screen.screen];
    if (screen.mode) parts.push(screen.mode.replace("_", " "));
    return parts.join(" · ");
  }, [screen]);

  if (!tutorOpen) return null;

  return (
    <aside
      className={clsx(
        "flex flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900",
        docked ? "relative w-[400px] shrink-0" : "fixed inset-y-0 right-0 z-40 w-full max-w-[440px] shadow-2xl",
      )}
      aria-label="Tutor"
    >
      <header className="safe-top flex items-center gap-1 border-b border-slate-100 px-3 py-2 dark:border-slate-800">
        <Sparkles className="size-5 text-violet-600" aria-hidden />
        <div className="min-w-0 flex-1 pl-1">
          <div className="truncate text-sm font-semibold">{conv.data?.conversation.title ?? "Tutor"}</div>
          <div className="truncate text-xs text-slate-500 dark:text-slate-400">AI tutor{subject ? ` for ${subject.name}` : ""} · {status?.tutorModel ?? status?.model ?? "model not set"}</div>
        </div>
        <IconButton label="Conversations" active={showList} onClick={() => setShowList((s) => !s)}>
          <List className="size-5" />
        </IconButton>
        <IconButton label="New conversation" onClick={newConversation}>
          <MessageSquarePlus className="size-5" />
        </IconButton>
        <IconButton label="Close tutor" onClick={() => setTutorOpen(false)}>
          <X className="size-5" />
        </IconButton>
      </header>

      {showList ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {list.isLoading && <Spinner className="p-4" />}
          <ErrorNote error={list.error} className="m-2" />
          {list.data?.length === 0 && <p className="p-4 text-sm text-slate-500">No conversations yet.</p>}
          <ul className="space-y-1">
            {list.data?.map((c) => (
              <li key={c.id} className={clsx("flex items-center gap-2 rounded-xl px-3 py-2", c.id === conversationId ? "bg-indigo-50 dark:bg-indigo-950" : "hover:bg-slate-50 dark:hover:bg-slate-800")}>
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => {
                    setConversationId(c.id);
                    setPending(null);
                    setShowList(false);
                  }}
                >
                  <div className="truncate text-sm font-medium">{c.title}</div>
                  <div className="text-xs text-slate-500">
                    {c.messageCount} messages · {relative(c.updatedAt)}
                  </div>
                </button>
                <IconButton label="Delete conversation" onClick={() => deleteConv.mutate(c.id)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <div className="border-b border-slate-100 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">On screen: {contextLabel}</div>
          {examConditions && (
            <Notice tone="warning" className="m-2">
              Examination conditions. The tutor gives no unprompted help, and any message you send now is recorded with your attempt as help received.
            </Notice>
          )}
          <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
            {!conversationId && !pending && (
              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <p>Ask about anything on screen. The tutor sees the page you are on, your progress records and past mistakes. It guides you a step at a time rather than handing over answers.</p>
                {pendingLink && <p className="text-xs text-slate-500">This conversation will be linked to the item you opened it from.</p>}
              </div>
            )}
            {conv.isLoading && <Spinner />}
            {messages.map((m) => (
              <MessageBubble key={m.id} m={m} />
            ))}
            {pending && (
              <>
                <div className="ml-8 rounded-2xl rounded-br-md bg-indigo-600 px-3 py-2 text-sm text-white">
                  {pending.imageCount > 0 && <div className="mb-1 text-xs opacity-80">With an image of your working</div>}
                  <div className="whitespace-pre-wrap">{pending.text}</div>
                </div>
                <div className="mr-4">
                  {pending.reply ? <Markdown className="text-[14px]">{pending.reply}</Markdown> : pending.status === "streaming" ? <Spinner label="Thinking" /> : null}
                  {pending.status === "error" && (
                    <ErrorNote className="mt-2" error={`Not answered: ${pending.error}`} retry={() => void send(pending.text, pending)} />
                  )}
                  {pending.status === "stopped" && <p className="mt-1 text-xs text-slate-500">Stopped. This exchange is left out of the conversation history.</p>}
                </div>
              </>
            )}
            {makeCards.data && (
              <Notice tone="success">
                Added {makeCards.data.created.length} flashcards{makeCards.data.duplicates.length ? ` (${makeCards.data.duplicates.length} duplicates skipped)` : ""}.
              </Notice>
            )}
            <ErrorNote error={makeCards.error} />
          </div>

          <div className="safe-bottom border-t border-slate-100 p-2 dark:border-slate-800">
            {!ready ? (
              <Notice tone="warning">{status?.message ?? "The tutor needs an Anthropic API key."}</Notice>
            ) : (
              <>
                {confirmExam && (
                  <Notice tone="warning" className="mb-2">
                    <p>Sending this will be recorded as help on your attempt, and it will no longer count as done under examination conditions.</p>
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" variant="primary" onClick={() => void send(text)}>
                        Send anyway
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmExam(false)}>
                        Cancel
                      </Button>
                    </div>
                  </Notice>
                )}
                {!examConditions && (
                  <div className="mb-2 flex gap-1 overflow-x-auto">
                    {QUICK_PROMPTS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        disabled={pending?.status === "streaming"}
                        onClick={() => void send(p.text)}
                        className="shrink-0 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}
                <form
                  className="flex items-end gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void send(text);
                  }}
                >
                  <textarea
                    ref={inputRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void send(text);
                      }
                    }}
                    rows={Math.min(6, Math.max(2, text.split("\n").length))}
                    placeholder="Ask the tutor…"
                    aria-label="Message to the tutor"
                    className="min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-[15px] focus:border-indigo-500 focus:outline-2 focus:outline-indigo-500/30 dark:border-slate-700 dark:bg-slate-950"
                  />
                  {pending?.status === "streaming" ? (
                    <IconButton label="Stop" onClick={() => abortRef.current?.abort()} className="bg-slate-200 dark:bg-slate-700">
                      <Square className="size-4" />
                    </IconButton>
                  ) : (
                    <IconButton label="Send" type="submit" disabled={!text.trim()} className="bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-300">
                      <Send className="size-4" />
                    </IconButton>
                  )}
                </form>
                <div className="mt-1 flex flex-wrap items-center gap-3 px-1 text-xs text-slate-500">
                  {captureWorking && (
                    <label className="inline-flex items-center gap-1">
                      <input type="checkbox" checked={attachWorking} onChange={(e) => setAttachWorking(e.target.checked)} className="accent-indigo-600" />
                      <Camera className="size-3.5" aria-hidden /> Show my working on this page
                    </label>
                  )}
                  {conversationId && conv.data?.conversation.unitId && messages.length >= 2 && (
                    <button type="button" className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200" onClick={() => makeCards.mutate()} disabled={makeCards.isPending}>
                      {makeCards.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Layers className="size-3.5" />} Make flashcards from this chat
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </aside>
  );
}

function MessageBubble({ m }: { m: TutorMessage }) {
  if (m.role === "user") {
    return (
      <div className={clsx("ml-8 rounded-2xl rounded-br-md px-3 py-2 text-sm", m.error ? "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300" : "bg-indigo-600 text-white")}>
        <div className="whitespace-pre-wrap">{m.text}</div>
        {m.error && <div className="mt-1 text-xs">Not answered{m.error !== "superseded" ? `: ${m.error}` : " (sent again)"}</div>}
      </div>
    );
  }
  if (m.error && m.error !== "refusal") {
    return m.text ? (
      <div className="mr-4 opacity-60">
        <Markdown className="text-[14px]">{m.text}</Markdown>
        <p className="text-xs text-slate-500">Interrupted reply. Left out of the conversation history.</p>
      </div>
    ) : null;
  }
  return (
    <div className="mr-4">
      <Markdown className="text-[14px]">{m.text}</Markdown>
      {m.model && <div className="mt-1 text-[11px] text-slate-400">AI-generated · {m.model}</div>}
    </div>
  );
}
