import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarClock, Layers, PenLine, Play } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useScreenContext, useUi } from "../../lib/store";
import { useSubject, useSubjectId } from "../../lib/queries";
import { daysUntil, plural, relative } from "../../lib/format";
import type { Dashboard, DocumentListItem, LearningSession } from "../../lib/types";
import { LEARNING_MODE_LABELS, type LearningMode } from "@shared/constants";
import { Button, Card, Disclosure, ErrorNote, LinkButton, Notice, PageLoading } from "../../components/ui";
import { SessionSetup } from "./SessionSetup";
import { docProgress } from "../papers/YourWork";
import { LOCAL } from "../../lib/mode";
import { useLocalState } from "../settings/LocalSections";

const WEEK = 7 * 24 * 3600 * 1000;

/** iPad-only version: reminds the student to save a backup file, since the work lives only in this browser. */
function BackupReminder() {
  const st = useLocalState().data;
  if (!st?.hasWork) return null;
  const last = st.lastBackupAt ? Date.parse(st.lastBackupAt) : null;
  if (last && Date.now() - last < WEEK) return null;
  return (
    <Notice tone="warning" className="mb-4">
      <strong className="font-semibold">{last ? `Your last backup was ${relative(st.lastBackupAt!)}.` : "Your work has never been backed up."}</strong> It is stored only in this browser on this iPad.{" "}
      <Link to="/settings" className="underline">
        Save a backup file in Settings
      </Link>
      .
    </Notice>
  );
}

export function resumePath(s: LearningSession): string {
  const p = (s.state as { resumePath?: string }).resumePath;
  return typeof p === "string" && p.startsWith("/") ? p : `/sessions/${s.id}`;
}

interface Unfinished {
  id: string;
  title: string;
  detail: string;
  at: number;
  to: string;
  sessionId: string | null;
}

/** Everything that can be continued, last used first. A paper opened from a session is listed once. */
function unfinished(sessions: LearningSession[], docs: DocumentListItem[]): Unfinished[] {
  const list: Unfinished[] = sessions.map((s) => ({
    id: s.id,
    title: s.title,
    detail: `${LEARNING_MODE_LABELS[s.mode as LearningMode] ?? s.mode} session, last used ${relative(s.lastActivityAt)}`,
    at: Date.parse(s.lastActivityAt),
    to: resumePath(s),
    sessionId: s.id,
  }));
  const covered = new Set(list.map((x) => x.to));
  for (const d of docs) {
    // A question set with every answer handed in is done with. A paper stays here until it is finished.
    if (d.kind === "questions" && d.answered >= d.questionIds.length) continue;
    const to = `/workspace/${d.id}`;
    if (covered.has(to)) continue;
    list.push({
      id: d.id,
      title: d.title,
      detail: `${d.kind === "paper" || d.kind === "questions" ? `${docProgress(d)} · ` : ""}opened ${relative(d.lastOpenedAt)}`,
      at: d.lastOpenedAt ? Date.parse(d.lastOpenedAt) : 0,
      to,
      sessionId: null,
    });
  }
  return list.sort((a, b) => b.at - a.at);
}

export function HomePage() {
  useScreenContext({ screen: "Home" });
  const navigate = useNavigate();
  const setSessionId = useUi((s) => s.setSessionId);
  const subjectId = useSubjectId();
  const { subject } = useSubject();
  const [showAll, setShowAll] = useState(false);
  const q = useQuery({ queryKey: ["dashboard", subjectId], queryFn: () => api.get<Dashboard>(`/api/dashboard${qs({ subjectId })}`) });
  const docs = useQuery({ queryKey: ["documents", subjectId, "in_progress"], queryFn: () => api.get<DocumentListItem[]>(`/api/documents${qs({ subjectId, status: "in_progress", limit: 20 })}`) });

  if (q.isLoading || docs.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} retry={() => void q.refetch()} />;
  const d = q.data;
  const open = unfinished(d.activeSessions, docs.data ?? []);
  const [first, ...more] = open;
  const waiting = d.pendingAttempts;
  const cards = d.flashcards.dueNow;
  const newCards = d.flashcards.newToday;
  const topic = d.suggestedTopic;
  const exam = d.upcomingExams[0];
  // One main button: carry on if something is open, then the cards due, then the next topic.
  const main = first ? "continue" : cards + newCards > 0 ? "cards" : "topic";

  const go = (u: Unfinished) => {
    if (u.sessionId) setSessionId(u.sessionId);
    navigate(u.to);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Home</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subject?.name}</p>
        </div>
        {exam && (
          <Link to={`/units/${exam.unitId}`} className="flex items-center gap-2 rounded-xl px-2 py-1 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
            <CalendarClock className="size-4" aria-hidden />
            {exam.shortCode} exam {daysUntil(exam.examDate) === 0 ? "today" : `in ${plural(daysUntil(exam.examDate), "day")}`}
          </Link>
        )}
      </div>

      {LOCAL && <BackupReminder />}
      <ErrorNote error={docs.error} className="mb-4" />

      <div className="space-y-4">
        {first && (
          <Card title="Continue where you left off">
            <div className="flex flex-wrap items-center gap-3">
              <PenLine className="size-6 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden />
              <div className="min-w-0 flex-1 basis-56">
                <div className="font-medium">{first.title}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{first.detail}</div>
              </div>
              <Button size="lg" variant="primary" icon={<Play className="size-4" />} onClick={() => go(first)}>
                Continue
              </Button>
            </div>
            {more.length > 0 && (
              <div className="mt-3 border-t border-slate-100 pt-2 dark:border-slate-800">
                <button type="button" aria-expanded={showAll} className="touch-target py-1 text-sm font-medium text-indigo-700 dark:text-indigo-300" onClick={() => setShowAll((v) => !v)}>
                  {showAll ? "Show less" : `Show ${more.length} more`}
                </button>
                {showAll && (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {more.map((u) => (
                      <li key={u.id}>
                        <button type="button" onClick={() => go(u)} className="flex w-full items-center gap-3 rounded-lg px-1 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60">
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{u.title}</span>
                            <span className="block text-xs text-slate-500">{u.detail}</span>
                          </span>
                          <span className="text-sm text-indigo-700 dark:text-indigo-300">Continue</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Card>
        )}

        {waiting.length > 0 && (
          <Disclosure title={`${plural(waiting.length, "answer")} waiting for marking`}>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {waiting.map((a) => (
                <li key={a.id}>
                  <Link to={`/attempts/${a.id}`} className="flex items-center gap-3 rounded-lg px-1 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{a.title}</span>
                      <span className="block text-xs text-slate-500">
                        {a.transcriptionStatus === "needs_review" ? "Check what the app read from your handwriting" : a.transcriptionStatus === "pending" ? "Handwriting not read yet" : "Ready to mark"}
                        {a.error ? `. Last try failed: ${a.error}` : ""}
                      </span>
                    </span>
                    <span className="text-sm text-indigo-700 dark:text-indigo-300">Open</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Disclosure>
        )}

        <Card title="Flashcards">
          <div className="flex flex-wrap items-center gap-3">
            <Layers className="size-6 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden />
            <div className="min-w-0 flex-1 basis-56">
              <div className="font-medium">{cards > 0 ? `${plural(cards, "card")} due` : newCards > 0 ? `${plural(newCards, "new card")} to learn` : "No cards due"}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">
                {cards > 0 && newCards > 0 ? `${plural(newCards, "new card")} to learn. ` : ""}
                {d.flashcards.reviewedToday > 0 ? `${d.flashcards.reviewedToday} reviewed today.` : "None reviewed today."}
              </div>
            </div>
            <LinkButton to="/flashcards/review?kind=due" size="lg" variant={main === "cards" ? "primary" : "secondary"}>
              Review
            </LinkButton>
          </div>
        </Card>

        {topic && (
          <Card title="Suggested topic">
            <div className="flex flex-wrap items-center gap-3">
              <BookOpen className="size-6 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden />
              <div className="min-w-0 flex-1 basis-56">
                <div className="font-medium">
                  {topic.unitShortCode} {topic.code} {topic.title}
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{topic.reason}</div>
              </div>
              <LinkButton to={`/topics/${encodeURIComponent(topic.topicId)}`} size="lg" variant={main === "topic" ? "primary" : "secondary"}>
                Open topic
              </LinkButton>
            </div>
          </Card>
        )}

        <Disclosure title="Plan a study session" hint="Choose units, topics and how to study">
          <SessionSetup />
        </Disclosure>

        {!d.ai.configured && (
          <p className="px-1 text-sm text-slate-500 dark:text-slate-400">
            AI features are off. {d.ai.message} Papers, mark schemes, flashcards and your notes work without it.
          </p>
        )}
      </div>
    </div>
  );
}
