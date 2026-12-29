import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ClipboardList, FileText, Layers, PenLine, Play, Sparkles, Square, Timer } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useRefreshStudyData, useSubjectId, useUnitLookup } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { answerMark, fmtDateTime, relative } from "../../lib/format";
import type { DocumentBundle, LearningSession, MistakeListItem, Profile, ResourceListItem, SessionActivity, SessionSummary, UnitDetail } from "../../lib/types";
import { LEARNING_MODE_LABELS, MISTAKE_LABELS, WORKSPACE_MODE_LABELS, type LearningMode, type MistakeCategory, type WorkspaceMode } from "@shared/constants";
import { withSubtopics } from "@shared/topicScope";
import { AiLabel, MasteryChip, ScorePill, UnitTag } from "../../components/badges";
import { Button, Card, ConfirmButton, EmptyState, ErrorNote, LinkButton, Notice, PageHeader, PageLoading, Stat } from "../../components/ui";
import { PracticeDialog, type PracticePreset } from "../questions/PracticeDialog";

export function SessionPage() {
  const { sessionId = "" } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const refresh = useRefreshStudyData();
  const { setSessionId, sessionId: current } = useUi();
  const q = useQuery({ queryKey: ["session", sessionId], queryFn: () => api.get<SessionActivity>(`/api/sessions/${sessionId}`) });
  const units = useUnitLookup();
  useScreenContext({
    screen: q.data ? `Study session: ${LEARNING_MODE_LABELS[q.data.session.mode as LearningMode]} (${q.data.session.title})` : "Study session",
    subjectId: q.data?.session.subjectId,
    unitId: q.data?.session.unitIds.length === 1 ? q.data.session.unitIds[0] : null,
    topicId: q.data?.session.topicIds.length === 1 ? q.data.session.topicIds[0] : null,
  });

  // Opening an active session makes it the current one.
  useEffect(() => {
    if (q.data?.session.status === "active" && current !== q.data.session.id) setSessionId(q.data.session.id);
  }, [q.data, current, setSessionId]);
  useEffect(() => {
    if (q.data?.session.status === "active") void api.patch(`/api/sessions/${sessionId}/state`, { resumePath: `/sessions/${sessionId}` });
  }, [q.data?.session.status, sessionId]);

  const end = useMutation({
    mutationFn: () => api.post<LearningSession>(`/api/sessions/${sessionId}/end`),
    onSuccess: () => {
      if (current === sessionId) setSessionId(null);
      void qc.invalidateQueries({ queryKey: ["session", sessionId] });
      refresh();
    },
  });
  const del = useMutation({
    mutationFn: () => api.del(`/api/sessions/${sessionId}`),
    onSuccess: () => {
      if (current === sessionId) setSessionId(null);
      refresh();
      navigate("/");
    },
  });

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} />;
  const a = q.data;
  const s = a.session;
  const mode = s.mode as LearningMode;
  const summary = s.summary as SessionSummary | null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        back={{ to: "/", label: "Home" }}
        title={s.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{LEARNING_MODE_LABELS[mode]}</span>
            {s.unitIds.map((u) => (
              <UnitTag key={u} shortCode={units.get(u)?.shortCode ?? u} subjectId={units.get(u)?.subjectId} />
            ))}
            <span>· started {fmtDateTime(s.startedAt)}</span>
            {s.status === "completed" && <span>· finished {fmtDateTime(s.endedAt)}</span>}
          </span>
        }
        actions={
          s.status === "active" ? (
            <>
              <Button icon={<Square className="size-4" />} loading={end.isPending} onClick={() => end.mutate()}>
                End session
              </Button>
              <ConfirmButton size="md" onConfirm={() => del.mutate()} confirmLabel="Delete session">
                Delete
              </ConfirmButton>
            </>
          ) : undefined
        }
      />
      <ErrorNote error={end.error ?? del.error} className="mb-4" />
      {end.isPending && <Notice className="mb-4">Writing the session summary from your activity record…</Notice>}

      {s.status === "completed" && summary && <SummaryCard summary={summary} />}

      <div className="mb-5 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 lg:grid-cols-6 dark:border-slate-800 dark:bg-slate-900">
        <Stat label="Time" value={`${a.stats.durationMin} min`} />
        <Stat label="Questions" value={a.stats.questionsAttempted} />
        <Stat label="Marks" value={a.stats.marksAvailable ? `${a.stats.marksAwarded}/${a.stats.marksAvailable}` : "–"} />
        <Stat label="Flashcards" value={a.stats.flashcardsReviewed} hint={a.stats.flashcardsForgotten ? `${a.stats.flashcardsForgotten} forgotten` : undefined} />
        <Stat label="Lessons" value={a.stats.lessonsCompleted} />
        <Stat label="Tutor messages" value={a.stats.tutorMessages} />
      </div>

      {s.status === "active" && <ModePanel session={s} />}

      <Card title="In this session" className="mt-5">
        {a.documents.length === 0 && a.attempts.length === 0 && a.conversations.length === 0 && a.events.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing recorded yet.</p>
        ) : (
          <div className="space-y-4">
            {a.documents.length > 0 && (
              <div>
                <h3 className="mb-1 text-sm font-semibold">Written work</h3>
                <ul className="space-y-1">
                  {a.documents.map((doc) => (
                    <li key={doc.id} className="flex items-center gap-2 text-sm">
                      <PenLine className="size-4 text-slate-400" aria-hidden />
                      <Link to={doc.status === "in_progress" ? `/workspace/${doc.id}` : `/workspace/${doc.id}/submitted`} className="flex-1 truncate text-indigo-700 underline dark:text-indigo-300">
                        {doc.title}
                      </Link>
                      <span className="text-xs text-slate-500">
                        {WORKSPACE_MODE_LABELS[doc.mode as WorkspaceMode]} · {doc.status.replace("_", " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {a.attempts.length > 0 && (
              <div>
                <h3 className="mb-1 text-sm font-semibold">Answers</h3>
                <ul className="space-y-1">
                  {a.attempts.map((x) => (
                    <li key={x.id}>
                      <Link to={`/attempts/${x.id}`} className="flex items-center gap-2 rounded-lg px-1 py-1 text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                        <span className="min-w-0 flex-1 truncate">{x.title}</span>
                        <span className="text-xs text-slate-500">{x.status === "marked" ? answerMark(x) : x.status}</span>
                        {x.status === "marked" && <ScorePill score={x.score} />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {a.conversations.length > 0 && (
              <div>
                <h3 className="mb-1 text-sm font-semibold">Tutor conversations</h3>
                <ul className="list-disc pl-5 text-sm">
                  {a.conversations.map((c) => (
                    <li key={c.id}>
                      {c.title} ({c.messages} messages)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function SummaryCard({ summary }: { summary: SessionSummary }) {
  const list = (title: string, items?: string[]) =>
    items && items.length > 0 ? (
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <ul className="mt-1 list-disc pl-5 text-sm">
          {items.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>
    ) : null;
  return (
    <Card title="Session summary" className="mb-5" actions={summary.source === "ai" ? <AiLabel what="AI-written from your record" model={summary.model} /> : <span className="text-xs text-slate-500">From the session record</span>}>
      <div className="space-y-3">
        {summary.overview && <p className="text-sm">{summary.overview}</p>}
        {list("What you learned", summary.learned)}
        {list("Mistakes", summary.mistakes)}
        {list("Practise more", summary.practiseMore)}
        {list("Next steps", summary.nextSteps)}
        {summary.aiError && <p className="text-xs text-amber-700">The AI summary could not be written ({summary.aiError}), so this one comes from the record alone.</p>}
      </div>
    </Card>
  );
}

/** What to do next in an active session, depending on its learning mode. */
function ModePanel({ session }: { session: LearningSession }) {
  const mode = session.mode as LearningMode;
  const [practice, setPractice] = useState<PracticePreset | null>(null);
  const base: PracticePreset = { unitIds: session.unitIds, topicIds: session.topicIds.length ? session.topicIds : undefined };

  return (
    <>
      {mode === "learn" && <TopicList session={session} filter="learn" />}
      {mode === "practice" && (
        <Card title="Practise questions">
          <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">Build a set from the question bank. Unanswered questions come first. Each answer is marked against the mark scheme, with feedback.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={<ClipboardList className="size-4" />} onClick={() => setPractice({ ...base, count: 5 })}>
              Start a practice set
            </Button>
            <LinkButton to={`/questions${qs({ unitId: session.unitIds[0] })}`}>Pick questions yourself</LinkButton>
          </div>
        </Card>
      )}
      {mode === "past_paper" && <PaperList session={session} timed={false} />}
      {mode === "timed_exam" && (
        <>
          <PaperList session={session} timed />
          <Card title="Or a timed set from the question bank" className="mt-5">
            <Button icon={<Timer className="size-4" />} onClick={() => setPractice({ ...base, mode: "timed", count: 6, timeLimitMin: 45 })}>
              Timed question set
            </Button>
          </Card>
        </>
      )}
      {mode === "revise" && (
        <>
          <Card title="Flashcards due">
            <div className="flex flex-wrap gap-2">
              <LinkButton variant="primary" icon={<Layers className="size-4" />} to={`/flashcards/review${qs({ kind: session.topicIds.length ? "topic" : "unit", unitIds: session.unitIds, topicIds: session.topicIds })}`}>
                Review flashcards for this session
              </LinkButton>
            </div>
          </Card>
          <div className="mt-5">
            <TopicList session={session} filter="revise" />
          </div>
        </>
      )}
      {mode === "review_mistakes" && <MistakeList session={session} onRetry={() => setPractice({ ...base, onlyIncorrect: true, count: 5 })} />}
      {mode === "weak_topics" && <WeakList session={session} onPractise={() => setPractice({ unitIds: session.unitIds, weakTopics: true, count: 5 })} />}
      <PracticeDialog open={practice !== null} onClose={() => setPractice(null)} preset={practice ?? undefined} />
    </>
  );
}

function useSessionUnits(unitIds: string[]) {
  return useQueries({ queries: unitIds.map((id) => ({ queryKey: ["unit", id], queryFn: () => api.get<UnitDetail>(`/api/units/${id}`) })) });
}

function TopicList({ session, filter }: { session: LearningSession; filter: "learn" | "revise" }) {
  const results = useSessionUnits(session.unitIds);
  const selected = new Set(session.topicIds);
  const rows = results.flatMap((r) => {
    if (!r.data) return [];
    const topics = r.data.topics.filter((t) => t.inScope && !t.hasChildren && t.kind !== "option");
    const chosen = withSubtopics(r.data.topics, session.topicIds);
    const scoped = selected.size ? topics.filter((t) => chosen.has(t.id)) : topics;
    return scoped.map((t) => ({ ...t, unit: r.data!.unit }));
  });
  const order = filter === "learn" ? ["studying", "not_started", "studied", "needs_revision", "understood", "applied", "mastered"] : ["needs_revision", "studied", "understood", "applied", "studying", "mastered", "not_started"];
  const sorted = [...rows].sort((a, b) => order.indexOf(a.progress?.state ?? "not_started") - order.indexOf(b.progress?.state ?? "not_started") || a.sortOrder - b.sortOrder);
  const shown = selected.size ? sorted : sorted.slice(0, 12);
  return (
    <Card title={filter === "learn" ? "Topics to learn" : "Topics to revise"}>
      {results.some((r) => r.isLoading) && <PageLoading />}
      {shown.length === 0 && !results.some((r) => r.isLoading) && <p className="text-sm text-slate-500">No topics in scope.</p>}
      <ul className="space-y-1">
        {shown.map((t) => (
          <li key={t.id}>
            <Link to={`/topics/${encodeURIComponent(t.id)}`} className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800">
              <BookOpen className="size-4 shrink-0 text-slate-400" aria-hidden />
              <span className="w-24 shrink-0 text-xs text-slate-500">
                {t.unit.shortCode} {t.code}
              </span>
              <span className="min-w-0 flex-1 text-sm">{t.title}</span>
              {t.hasLesson && <span className="hidden text-xs text-slate-500 sm:inline">lesson ready</span>}
              <MasteryChip state={t.progress?.state} />
            </Link>
          </li>
        ))}
      </ul>
      {!selected.size && rows.length > shown.length && <p className="mt-2 text-xs text-slate-500">Showing the first {shown.length} of {rows.length}. Open the unit for the full list.</p>}
    </Card>
  );
}

function PaperList({ session, timed }: { session: LearningSession; timed: boolean }) {
  const navigate = useNavigate();
  const units = useUnitLookup();
  const papers = useQuery({
    queryKey: ["resources", "question_paper", session.unitIds],
    queryFn: async () => (await Promise.all(session.unitIds.map((u) => api.get<ResourceListItem[]>(`/api/resources${qs({ unitId: u, kind: "question_paper" })}`)))).flat(),
  });
  const start = useMutation({
    mutationFn: async ({ resourceId, mode, minutes: min }: { resourceId: string; mode: WorkspaceMode; minutes?: number }) =>
      api.post<DocumentBundle>("/api/documents", { kind: "paper", resourceId, mode, timeLimitSec: min ? min * 60 : null, sessionId: session.id }),
    onSuccess: (doc) => {
      void api.patch(`/api/sessions/${session.id}/state`, { resumePath: `/workspace/${doc.document.id}` });
      navigate(`/workspace/${doc.document.id}`);
    },
  });
  return (
    <Card title={timed ? "Sit a paper under timed conditions" : "Choose a past paper"}>
      {papers.isLoading && <PageLoading />}
      {papers.data?.length === 0 && (
        <EmptyState title="No question papers for these units" action={<LinkButton to="/papers" variant="primary">Upload a paper</LinkButton>}>
          Pearson has no public papers for these units. Upload a question paper PDF you have (and its mark scheme), then index its questions.
        </EmptyState>
      )}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {papers.data?.map((p) => {
          const duration = units.get(p.unitId ?? "")?.assessment?.durationMinutes ?? 90;
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-2 py-2.5">
              <FileText className="size-5 text-slate-400" aria-hidden />
              <div className="min-w-0 flex-1">
                <Link to={`/papers/${p.id}`} className="font-medium hover:underline">
                  {p.title}
                </Link>
                <div className="text-xs text-slate-500">
                  {p.questionCount} questions indexed · {p.isOfficial ? "official" : "your upload"}
                  {!p.markSchemeId && " · no mark scheme linked"}
                </div>
              </div>
              {timed ? (
                <Button size="sm" icon={<Timer className="size-4" />} loading={start.isPending} onClick={() => start.mutate({ resourceId: p.id, mode: "timed", minutes: duration })}>
                  Start, {duration} min
                </Button>
              ) : (
                <>
                  <Button size="sm" icon={<Play className="size-4" />} loading={start.isPending} onClick={() => start.mutate({ resourceId: p.id, mode: "practice" })}>
                    Untimed
                  </Button>
                  <Button size="sm" icon={<Sparkles className="size-4" />} onClick={() => start.mutate({ resourceId: p.id, mode: "tutor_assisted" })}>
                    With tutor
                  </Button>
                  <Button size="sm" onClick={() => start.mutate({ resourceId: p.id, mode: "independent" })}>
                    Independent
                  </Button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <ErrorNote error={papers.error ?? start.error} />
    </Card>
  );
}

function MistakeList({ session, onRetry }: { session: LearningSession; onRetry: () => void }) {
  const qc = useQueryClient();
  const m = useQuery({
    queryKey: ["mistakes", session.unitIds],
    queryFn: async () => (await Promise.all(session.unitIds.map((u) => api.get<MistakeListItem[]>(`/api/mistakes${qs({ unitId: u, resolved: false })}`)))).flat(),
  });
  const resolve = useMutation({
    mutationFn: (id: string) => api.patch(`/api/mistakes/${id}`, { resolved: true }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["mistakes"] }),
  });
  const units = useSessionUnits(session.unitIds);
  const loading = m.isLoading || units.some((u) => u.isLoading);
  const chosen = withSubtopics(units.flatMap((u) => u.data?.topics ?? []), session.topicIds);
  const scoped = loading ? undefined : session.topicIds.length ? m.data?.filter((x) => x.topicId && chosen.has(x.topicId)) : m.data;
  return (
    <Card title="Unresolved mistakes" actions={<Button size="sm" variant="primary" onClick={onRetry}>Retry questions I got wrong</Button>}>
      {loading && <PageLoading />}
      {scoped?.length === 0 && <p className="text-sm text-slate-500">No unresolved mistakes here. Mistakes come from marked answers.</p>}
      <ul className="space-y-2">
        {scoped?.map((x) => (
          <li key={x.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">{MISTAKE_LABELS[x.category as MistakeCategory] ?? x.category}</span>
              {x.topicCode && (
                <Link to={`/topics/${encodeURIComponent(x.topicId!)}`} className="text-slate-500 underline">
                  {x.topicCode} {x.topicTitle}
                </Link>
              )}
              <span className="text-slate-500">· {relative(x.createdAt)}</span>
            </div>
            <p className="mt-1 text-sm">{x.description}</p>
            <div className="mt-2 flex gap-2">
              <LinkButton size="sm" to={`/attempts/${x.attemptId}`}>
                See the answer
              </LinkButton>
              <LinkButton size="sm" to={`/questions/${x.questionId}`}>
                Try the question again
              </LinkButton>
              <Button size="sm" variant="ghost" onClick={() => resolve.mutate(x.id)}>
                I understand it now
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <ErrorNote error={m.error ?? resolve.error} />
    </Card>
  );
}

function WeakList({ session, onPractise }: { session: LearningSession; onPractise: () => void }) {
  const subjectId = useSubjectId();
  const p = useQuery({ queryKey: ["profile", subjectId], queryFn: () => api.get<Profile>(`/api/profile${qs({ subjectId })}`) });
  const weak = p.data?.weakTopics.filter((w) => session.unitIds.includes(w.unitId)) ?? [];
  return (
    <Card title="Weak topics in these units" actions={weak.length > 0 && <Button size="sm" variant="primary" onClick={onPractise}>Practise weak topics</Button>}>
      {p.isLoading && <PageLoading />}
      {p.data && weak.length === 0 && <Notice>No weak topics found in these units yet. They come from marked answers, repeated mistakes and forgotten flashcards. Practise some questions first.</Notice>}
      <ul className="space-y-2">
        {weak.map((w) => (
          <li key={w.topicId} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <Link to={`/topics/${encodeURIComponent(w.topicId)}`} className="min-w-0 flex-1 font-medium hover:underline">
                {w.code} {w.title}
              </Link>
              <MasteryChip state={w.state} />
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{w.reasons.join(" ")}</p>
          </li>
        ))}
      </ul>
      <ErrorNote error={p.error} />
    </Card>
  );
}

