import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, ChevronRight, Layers, PenLine, Play } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useScreenContext, useUi } from "../../lib/store";
import { useSubject, useSubjectId, useUnitLookup } from "../../lib/queries";
import { answerMark, daysUntil, pct, relative } from "../../lib/format";
import type { Dashboard, DocumentListItem, LearningSession, Recommendation } from "../../lib/types";
import { LEARNING_MODE_LABELS, type LearningMode } from "@shared/constants";
import { MasteryChip, ScorePill, UnitTag } from "../../components/badges";
import { Button, Card, EmptyState, ErrorNote, LinkButton, Notice, PageLoading, ProgressBar } from "../../components/ui";
import { PracticeDialog, type PracticePreset } from "../questions/PracticeDialog";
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
    <Notice tone="warning" className="mb-5">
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

export function DashboardPage() {
  useScreenContext({ screen: "Dashboard" });
  const navigate = useNavigate();
  const setSessionId = useUi((s) => s.setSessionId);
  const units = useUnitLookup();
  const subjectId = useSubjectId();
  const { subject } = useSubject();
  const q = useQuery({ queryKey: ["dashboard", subjectId], queryFn: () => api.get<Dashboard>(`/api/dashboard${qs({ subjectId })}`) });
  const docs = useQuery({ queryKey: ["documents", subjectId, "in_progress"], queryFn: () => api.get<DocumentListItem[]>(`/api/documents${qs({ subjectId, status: "in_progress", limit: 20 })}`) });
  // A question set with every answer handed in is done with. A paper stays here until it is finished.
  const openDocs = (docs.data ?? []).filter((d) => d.kind !== "questions" || d.answered < d.questionIds.length).slice(0, 5);
  const [practice, setPractice] = useState<PracticePreset | null>(null);

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} retry={() => void q.refetch()} />;
  const d = q.data;

  function act(r: Recommendation) {
    switch (r.kind) {
      case "resume": {
        const s = d.activeSessions.find((x) => x.id === r.sessionId);
        if (s) {
          setSessionId(s.id);
          navigate(resumePath(s));
        } else if (r.sessionId) navigate(`/sessions/${r.sessionId}`);
        break;
      }
      case "flashcards":
        navigate("/flashcards/review?kind=due");
        break;
      case "revise_topic":
      case "start_topic":
        if (r.topicIds?.[0]) navigate(`/topics/${encodeURIComponent(r.topicIds[0])}`);
        break;
      case "practise_topic":
        setPractice({ unitIds: r.unitId ? [r.unitId] : [], topicIds: r.topicIds, count: 4 });
        break;
      case "review_mistakes":
        navigate(`/progress?unit=${r.unitId ?? ""}#mistakes`);
        break;
      case "exam_soon":
        if (r.unitId) navigate(`/units/${r.unitId}`);
        break;
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mb-5 text-sm text-slate-600 dark:text-slate-400">Pearson Edexcel International Advanced Level {subject?.name}.</p>

      {LOCAL && <BackupReminder />}
      {!d.ai.configured && (
        <Notice tone="warning" className="mb-5">
          <strong className="font-semibold">AI features are off.</strong> {d.ai.message} Lessons, the tutor, handwriting recognition, marking and question generation need it. Everything else works without it.
        </Notice>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {(d.activeSessions.length > 0 || openDocs.length > 0) && (
            <Card title="Continue where you left off">
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {d.activeSessions.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{s.title}</div>
                      <div className="text-xs text-slate-500">
                        {LEARNING_MODE_LABELS[s.mode as LearningMode]} · last activity {relative(s.lastActivityAt)}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      icon={<Play className="size-4" />}
                      onClick={() => {
                        setSessionId(s.id);
                        navigate(resumePath(s));
                      }}
                    >
                      Resume
                    </Button>
                  </li>
                ))}
                {openDocs.map((doc) => (
                  <li key={doc.id} className="flex items-center gap-3 py-2.5">
                    <PenLine className="size-5 shrink-0 text-slate-400" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{doc.title}</div>
                      <div className="text-xs text-slate-500">
                        {doc.kind === "paper" || doc.kind === "questions" ? `${docProgress(doc)} · ` : ""}opened {relative(doc.lastOpenedAt)}
                      </div>
                    </div>
                    <LinkButton size="sm" variant="primary" to={`/workspace/${doc.id}`}>
                      Continue
                    </LinkButton>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {d.pendingAttempts.length > 0 && (
            <Card title="Answers waiting for marking">
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {d.pendingAttempts.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-2">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{a.title}</div>
                      <div className="text-xs text-slate-500">
                        {a.transcriptionStatus === "needs_review" ? "Check the transcription of your handwriting" : a.transcriptionStatus === "pending" ? "Handwriting not read yet" : "Ready to mark"}
                        {a.error ? ` · last try failed: ${a.error}` : ""}
                      </div>
                    </div>
                    <LinkButton size="sm" to={`/attempts/${a.id}`}>
                      Open
                    </LinkButton>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="Start a study session">
            <SessionSetup />
          </Card>

          <Card title="Suggested next">
            {d.recommendations.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">Suggestions appear once you have started some topics. They come from your own results: marked work, flashcard reviews and lessons.</p>
            ) : (
              <ul className="space-y-2">
                {d.recommendations.map((r, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => act(r)} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 text-left hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium">{r.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{r.reason}</div>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Recent activity" actions={<Link to="/history" className="text-sm text-indigo-700 dark:text-indigo-300">All history</Link>}>
            {d.recentActivity.length === 0 ? (
              <p className="text-sm text-slate-500">Nothing yet.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {d.recentActivity.map((e) => (
                  <li key={e.id} className="flex items-baseline gap-2">
                    <span className="w-28 shrink-0 text-xs text-slate-500">{relative(e.createdAt)}</span>
                    <span className="min-w-0 flex-1">
                      {e.label}
                      {e.unitShortCode && <span className="text-slate-500"> · {e.unitShortCode}</span>}
                      {e.topicCode && (
                        <span className="text-slate-500">
                          {" "}
                          {e.topicCode} {e.topicTitle}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Flashcards">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                <Layers className="size-7" aria-hidden />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-semibold tabular-nums">{d.flashcards.dueNow}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  due now · {d.flashcards.new} new · {d.flashcards.reviewedToday} reviewed today
                </div>
              </div>
              <LinkButton to="/flashcards/review?kind=due" variant={d.flashcards.dueNow || d.flashcards.new ? "primary" : "secondary"} size="md">
                Review
              </LinkButton>
            </div>
            {d.flashcards.last30Days.retention != null && <p className="mt-3 text-xs text-slate-500">Remembered {pct(d.flashcards.last30Days.retention)} of reviews in the last 30 days.</p>}
          </Card>

          {d.upcomingExams.length > 0 && (
            <Card title="Upcoming exams">
              <ul className="space-y-2">
                {d.upcomingExams.map((x) => {
                  const days = daysUntil(x.examDate);
                  return (
                    <li key={x.unitId} className="flex items-center gap-3">
                      <CalendarClock className="size-5 shrink-0 text-slate-400" aria-hidden />
                      <Link to={`/units/${x.unitId}`} className="min-w-0 flex-1 text-sm">
                        <UnitTag shortCode={x.shortCode} subjectId={units.get(x.unitId)?.subjectId} /> <span className="text-slate-700 dark:text-slate-300">{x.name}</span>
                      </Link>
                      <span className={days <= 14 ? "text-sm font-semibold text-red-700 dark:text-red-400" : "text-sm text-slate-600"}>{days === 0 ? "today" : `${days} days`}</span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}

          <Card title="Weak topics" actions={d.weakTopics.length > 0 && <Button size="sm" onClick={() => setPractice({ weakTopics: true, unitIds: [...new Set(d.weakTopics.map((w) => w.unitId))], count: 5 })}>Practise</Button>}>
            {d.weakTopics.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">None found. Weak topics come from marked answers, repeated mistakes and forgotten flashcards.</p>
            ) : (
              <ul className="space-y-2">
                {d.weakTopics.map((w) => (
                  <li key={w.topicId}>
                    <Link to={`/topics/${encodeURIComponent(w.topicId)}`} className="flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-slate-50 dark:hover:bg-slate-800">
                      <UnitTag shortCode={units.get(w.unitId)?.shortCode ?? w.unitId} subjectId={units.get(w.unitId)?.subjectId} />
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {w.code} {w.title}
                      </span>
                      <MasteryChip state={w.state} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Recent results">
            {d.recentResults.length === 0 ? (
              <EmptyState title="No marked work yet">Answer a question in the workspace and submit it for marking.</EmptyState>
            ) : (
              <ul className="space-y-1.5">
                {d.recentResults.map((r) => (
                  <li key={r.attemptId}>
                    <Link to={`/attempts/${r.attemptId}`} className="flex items-center gap-2 rounded-lg px-1 py-1 text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                      <UnitTag shortCode={units.get(r.unitId)?.shortCode ?? r.unitId} subjectId={units.get(r.unitId)?.subjectId} />
                      <span className="min-w-0 flex-1 truncate">{r.title}</span>
                      <span className="tabular-nums text-slate-600">{answerMark(r)}</span>
                      <ScorePill score={r.score} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Progress by unit" actions={<Link to="/progress" className="text-sm text-indigo-700 dark:text-indigo-300">Details</Link>}>
            <ul className="space-y-2.5">
              {d.units.map((u) => (
                <li key={u.unitId}>
                  <Link to={`/units/${u.unitId}`} className="block">
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <UnitTag shortCode={u.shortCode} subjectId={u.subjectId} />
                      <span className="text-xs text-slate-500">
                        {pct(u.coverage)} understood{u.recentAccuracy != null ? ` · ${pct(u.recentAccuracy)} accuracy` : ""}
                      </span>
                    </div>
                    <ProgressBar value={u.coverage} label={`${u.shortCode} coverage`} />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <PracticeDialog open={practice !== null} onClose={() => setPractice(null)} preset={practice ?? undefined} />
    </div>
  );
}
