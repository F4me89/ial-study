import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronRight, Info } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useStudyUnits, useSubjectId } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { daysUntil, fmtDate, pct, plural, relative } from "../../lib/format";
import type { MistakeListItem, Profile, Recommendation } from "../../lib/types";
import { MASTERY_LABELS, MISTAKE_LABELS, type MasteryState, type MistakeCategory } from "@shared/constants";
import { MASTERY_RULES } from "@shared/mastery";
import { MasteryChip, ScorePill, UnitTag } from "../../components/badges";
import { MasteryBar } from "../../components/MasteryBar";
import { Button, Card, ErrorNote, PageHeader, PageLoading, Select, Stat } from "../../components/ui";
import { ProgressTabs } from "./ProgressTabs";
import { PracticeDialog, type PracticePreset } from "../questions/PracticeDialog";
import { subjectConfig, type SubjectConfig } from "@shared/subjects";

export function ProgressPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const unitFilter = params.get("unit") ?? "";
  const { setSessionId } = useUi();
  const [practice, setPractice] = useState<PracticePreset | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  useScreenContext({ screen: "Progress", unitId: unitFilter || null });
  const subjectId = useSubjectId();
  const q = useQuery({ queryKey: ["profile", subjectId], queryFn: () => api.get<Profile>(`/api/profile${qs({ subjectId })}`) });

  // Scroll to a section named in the address (for example #mistakes from a recommendation).
  useEffect(() => {
    if (!q.data || !location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [q.data, location.hash]);

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} retry={() => void q.refetch()} />;
  const p = q.data;
  const units = unitFilter ? p.units.filter((u) => u.unitId === unitFilter) : p.units;
  const weak = unitFilter ? p.weakTopics.filter((w) => w.unitId === unitFilter) : p.weakTopics;
  const repeated = unitFilter ? p.repeatedMistakes.filter((m) => m.unitId === unitFilter) : p.repeatedMistakes;

  function act(r: Recommendation) {
    switch (r.kind) {
      case "resume":
        if (r.sessionId) {
          setSessionId(r.sessionId);
          navigate(`/sessions/${r.sessionId}`);
        }
        break;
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
        setParams(r.unitId ? { unit: r.unitId } : {}, { replace: true });
        document.getElementById("mistakes")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "exam_soon":
        if (r.unitId) navigate(`/units/${r.unitId}`);
        break;
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Progress"
        subtitle="Worked out from your marked answers, lessons, flashcards and mistakes."
        actions={
          <Select aria-label="Unit" value={unitFilter} onChange={(e) => setParams(e.target.value ? { unit: e.target.value } : {}, { replace: true })} className="w-auto">
            <option value="">All units</option>
            {p.units.map((u) => (
              <option key={u.unitId} value={u.unitId}>
                {u.shortCode} {u.name}
              </option>
            ))}
          </Select>
        }
      />
      <ProgressTabs value="overview" />

      <div className="mb-5 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <Stat label="Marked answers" value={p.totals.markedAttempts} />
        <Stat label="Average score" value={p.totals.averageScore === null ? "–" : pct(p.totals.averageScore)} />
        <Stat label="Study days (30 days)" value={p.totals.studyDaysLast30} />
        <Stat label="Flashcards remembered (30 days)" value={p.flashcards.last30Days.retention === null ? "–" : pct(p.flashcards.last30Days.retention)} hint={`${p.flashcards.last30Days.forgotten} forgotten`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card
            title="Units"
            actions={
              <button type="button" className="flex items-center gap-1 text-sm text-indigo-700 dark:text-indigo-300" onClick={() => setRulesOpen((v) => !v)}>
                <Info className="size-4" /> How mastery is decided
              </button>
            }
          >
            {rulesOpen && <MasteryRules />}
            <ul className="space-y-4">
              {units.map((u) => {
                const t = u.trend;
                const delta = t.last30.averageScore !== null && t.previous30.averageScore !== null ? t.last30.averageScore - t.previous30.averageScore : null;
                return (
                  <li key={u.unitId} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <UnitTag shortCode={u.shortCode} subjectId={u.subjectId} />
                      <Link to={`/units/${u.unitId}`} className="min-w-0 flex-1 font-medium hover:underline">
                        {u.name}
                      </Link>
                      {u.examDate && daysUntil(u.examDate) >= 0 && <span className="text-xs text-slate-500">exam {fmtDate(u.examDate)} ({plural(daysUntil(u.examDate), "day")})</span>}
                    </div>
                    {u.optionNotSelected ? (
                      <p className="text-sm text-amber-700 dark:text-amber-400">
                        Choose {subjectConfig(subjectId)?.optionsPhrase ?? "the option you study"} for this unit under <Link to={`/units/${u.unitId}`} className="underline">Topics</Link> to track its topics.
                      </p>
                    ) : (
                      <>
                        <MasteryBar counts={u.counts} total={u.total} legend={false} />
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          <span>Understood or better: {pct(u.coverage)}</span>
                          <span>Mastered: {pct(u.mastery)}</span>
                          <span>{plural(u.attempts, "marked answer")}</span>
                          {u.recentAccuracy !== null && <span>Recent accuracy {pct(u.recentAccuracy)}</span>}
                          <span className="flex items-center gap-1">
                            Last 30 days: {t.last30.attempts ? `${pct(t.last30.averageScore)} over ${plural(t.last30.attempts, "answer")}` : "no marked answers"}
                            {delta !== null &&
                              (Math.abs(delta) < 0.03 ? (
                                <ArrowRight className="size-3.5 text-slate-400" aria-label="steady" />
                              ) : delta > 0 ? (
                                <ArrowUpRight className="size-3.5 text-emerald-600" aria-label="improving" />
                              ) : (
                                <ArrowDownRight className="size-3.5 text-rose-600" aria-label="falling" />
                              ))}
                            {delta !== null && <span>{`${delta > 0 ? "+" : ""}${Math.round(delta * 100)} points on the 30 days before`}</span>}
                          </span>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card title="Weak topics" actions={weak.length > 0 && <Button size="sm" variant="primary" onClick={() => setPractice({ unitIds: [...new Set(weak.map((w) => w.unitId))], weakTopics: true, count: 5 })}>Practise these</Button>}>
            {weak.length === 0 ? (
              <p className="text-sm text-slate-500">No weak topics found. They come from low marks, repeated mistakes and forgotten flashcards.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {weak.map((w) => (
                  <li key={w.topicId} className="py-2.5">
                    <div className="flex items-center gap-2">
                      <Link to={`/topics/${encodeURIComponent(w.topicId)}`} className="min-w-0 flex-1 text-sm font-medium hover:underline">
                        {w.code} {w.title}
                      </Link>
                      {w.recentAccuracy !== null && <ScorePill score={w.recentAccuracy} />}
                      <MasteryChip state={w.state} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{w.reasons.join(" ")}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <MistakesSection unitFilter={unitFilter} repeated={repeated} />

          {subjectConfig(subjectId)?.essayMarks && <EssayTrend data={p.essayTrend} subject={subjectConfig(subjectId)!} />}
        </div>

        <div className="space-y-5">
          <Card title="What to do next">
            {p.recommendations.length === 0 ? (
              <p className="text-sm text-slate-500">Suggestions appear once you have started some topics.</p>
            ) : (
              <ul className="space-y-2">
                {p.recommendations.map((r, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => act(r)} className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-left hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{r.title}</span>
                        <span className="block text-xs text-slate-500">{r.reason}</span>
                      </span>
                      <ChevronRight className="size-4 text-slate-400" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Flashcards">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Due now</dt>
                <dd className="text-lg font-semibold">{p.flashcards.dueNow}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">In review</dt>
                <dd className="text-lg font-semibold">{p.flashcards.review}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Remembered, 30 days</dt>
                <dd className="text-lg font-semibold">{p.flashcards.last30Days.remembered}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Forgotten, 30 days</dt>
                <dd className="text-lg font-semibold">{p.flashcards.last30Days.forgotten}</dd>
              </div>
            </dl>
            <Link to="/flashcards" className="mt-3 inline-block text-sm text-indigo-700 underline dark:text-indigo-300">
              Open flashcards
            </Link>
          </Card>
          <p className="text-xs text-slate-500">Computed {relative(p.generatedAt)}.</p>
        </div>
      </div>
      <PracticeDialog open={practice !== null} onClose={() => setPractice(null)} preset={practice ?? undefined} />
    </div>
  );
}

function MasteryRules() {
  const R = MASTERY_RULES;
  const row = (state: MasteryState, text: string) => (
    <li className="flex gap-3">
      <span className="w-32 shrink-0">
        <MasteryChip state={state} />
      </span>
      <span>{text}</span>
    </li>
  );
  return (
    <div className="mb-4 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60">
      <p className="mb-2">Each topic's state comes from evidence. Reading a lesson never makes a topic more than {MASTERY_LABELS.studied.toLowerCase()}.</p>
      <ul className="space-y-1.5">
        {row("studying", "You opened the lesson or asked the tutor about it, without marked work yet.")}
        {row("studied", "You completed the lesson. No marked questions yet.")}
        {row("understood", `At least one marked answer scored ${Math.round(R.understoodMinScore * 100)}% or more.`)}
        {row("applied", `${R.appliedMinAttempts}+ marked answers on ${R.appliedMinQuestions}+ different questions, with recent accuracy of ${Math.round(R.appliedMinAccuracy * 100)}% or more.`)}
        {row(
          "mastered",
          `${R.masteredMinAttempts}+ marked answers on ${R.masteredMinDays}+ different days, recent accuracy of ${Math.round(R.masteredMinAccuracy * 100)}% or more, and at least ${Math.round(R.masteredExamMinScore * 100)}% on an answer under exam conditions (timed or independent, without help).`,
        )}
        {row(
          "needs_revision",
          `A topic you had understood drops back when recent accuracy falls below ${Math.round(R.revisionAccuracyBelow * 100)}%, after ${R.revisionInactiveDays} days without practice, or after ${R.revisionFlashcardLapses} forgotten flashcards in two weeks.`,
        )}
      </ul>
      <p className="mt-2 text-xs text-slate-500">Recent accuracy weights your latest answers most: each older answer counts {R.recencyDecay} times as much as the one after it, over the last {R.recentWindow}.</p>
    </div>
  );
}

function MistakesSection({ unitFilter, repeated }: { unitFilter: string; repeated: Profile["repeatedMistakes"] }) {
  const qc = useQueryClient();
  const { units } = useStudyUnits();
  const subjectId = useSubjectId();
  const [showResolved, setShowResolved] = useState(false);
  const m = useQuery({
    queryKey: ["mistakes", subjectId, unitFilter, showResolved],
    queryFn: () => api.get<MistakeListItem[]>(`/api/mistakes${qs({ subjectId, unitId: unitFilter, resolved: showResolved ? undefined : false, limit: 100 })}`),
  });
  const toggle = useMutation({
    mutationFn: ({ id, resolved }: { id: string; resolved: boolean }) => api.patch(`/api/mistakes/${id}`, { resolved }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["mistakes"] });
      void qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
  const unitCode = (id: string) => units.find((u) => u.id === id)?.shortCode ?? id;
  return (
    <Card
      title={<span id="mistakes">Mistakes</span>}
      actions={
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-indigo-600" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} />
          Show resolved
        </label>
      }
    >
      {repeated.length > 0 && (
        <div className="mb-4">
          <h3 className="mb-2 text-sm font-semibold">Repeated in the last 60 days</h3>
          <ul className="space-y-2">
            {repeated.map((r) => (
              <li key={`${r.unitId}:${r.category}`} className="rounded-xl bg-rose-50 p-3 text-sm dark:bg-rose-950/40">
                <span className="font-medium">
                  {r.shortCode}: {r.label}
                </span>{" "}
                <span className="text-slate-600 dark:text-slate-400">({plural(r.count, "time")})</span>
                {r.examples.length > 0 && (
                  <ul className="mt-1 list-disc pl-5 text-xs text-slate-600 dark:text-slate-400">
                    {r.examples.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {m.isLoading && <PageLoading />}
      <ErrorNote error={m.error ?? toggle.error} />
      {m.data?.length === 0 && <p className="text-sm text-slate-500">{showResolved ? "No mistakes recorded." : "No unresolved mistakes."} Mistakes are recorded when an answer is marked.</p>}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {m.data?.map((x) => (
          <li key={x.id} className={x.resolved ? "py-2.5 opacity-60" : "py-2.5"}>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">{MISTAKE_LABELS[x.category as MistakeCategory] ?? x.category}</span>
              <span className="text-slate-500">{unitCode(x.unitId)}</span>
              {x.topicCode && (
                <Link to={`/topics/${encodeURIComponent(x.topicId!)}`} className="text-slate-500 underline">
                  {x.topicCode} {x.topicTitle}
                </Link>
              )}
              {x.marksLost > 0 && <span className="text-slate-500">· {plural(x.marksLost, "mark")} lost</span>}
              <span className="text-slate-500">· {relative(x.createdAt)}</span>
            </div>
            <p className="mt-1 text-sm">{x.description}</p>
            <div className="mt-1 flex flex-wrap gap-3 text-xs">
              <Link to={`/attempts/${x.attemptId}`} className="text-indigo-700 underline dark:text-indigo-300">
                Answer and feedback
              </Link>
              <Link to={`/questions/${x.questionId}`} className="text-indigo-700 underline dark:text-indigo-300">
                {x.questionTitle}
              </Link>
              <button type="button" className="text-slate-600 underline dark:text-slate-400" onClick={() => toggle.mutate({ id: x.id, resolved: !x.resolved })}>
                {x.resolved ? "Mark as not resolved" : "I understand it now"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function EssayTrend({ data, subject }: { data: Profile["essayTrend"]; subject: SubjectConfig }) {
  return (
    <Card title={`${subject.name} essays`}>
      {data.length === 0 ? (
        <p className="text-sm text-slate-500">No marked {subject.name} essays yet (questions worth {subject.essayMarks} marks or more).</p>
      ) : (
        <>
          <div className="flex h-32 items-end gap-1.5" role="img" aria-label={`Scores of recent ${subject.name} essays, oldest first`}>
            {data.map((e) => (
              <Link key={e.attemptId} to={`/attempts/${e.attemptId}`} className="group flex h-full flex-1 flex-col justify-end" title={`${e.questionTitle}: ${e.marksAwarded}/${e.marksAvailable}`}>
                <span className="w-full rounded-t-md bg-amber-500 group-hover:bg-amber-600" style={{ height: `${Math.max(4, (e.score ?? 0) * 100)}%` }} />
              </Link>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs text-slate-500">
            <span>{fmtDate(data[0].at)}</span>
            <span>{fmtDate(data.at(-1)!.at)}</span>
          </div>
          <ul className="mt-3 space-y-1 text-sm">
            {[...data].reverse().slice(0, 5).map((e) => (
              <li key={e.attemptId} className="flex gap-2">
                <Link to={`/attempts/${e.attemptId}`} className="min-w-0 flex-1 truncate hover:underline">
                  {e.questionTitle}
                </Link>
                <span className="tabular-nums text-slate-500">
                  {e.marksAwarded}/{e.marksAvailable}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
