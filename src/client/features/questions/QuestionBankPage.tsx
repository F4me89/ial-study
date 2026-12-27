import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { ClipboardList, FileText, Filter, Plus, RotateCcw, Search, Sparkles, Target, Timer, X } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useAiReady, useCurriculum, useStudyUnits, useUnitLookup } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { plural } from "../../lib/format";
import type { DocumentBundle, QuestionList } from "../../lib/types";
import { SERIES, WORKSPACE_MODE_LABELS, WORKSPACE_MODES, type WorkspaceMode } from "@shared/constants";
import { ScorePill, SourceBadge, UnitTag } from "../../components/badges";
import { Button, Card, Checkbox, EmptyState, ErrorNote, Field, Input, LinkButton, Modal, PageHeader, PageLoading, Segmented, Select } from "../../components/ui";
import { PracticeDialog, type PracticePreset } from "./PracticeDialog";
import { GenerateDialog } from "./GenerateDialog";
import { QuestionEditor, TopicSelect } from "./QuestionEditor";

const PAGE_SIZE = 40;
const FILTER_KEYS = ["subjectId", "unitId", "topicId", "source", "year", "series", "paperCode", "difficultyMin", "difficultyMax", "status", "search"] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

const STATUS_LABELS = { unattempted: "Not attempted", attempted: "Attempted", incorrect: "Lost marks last time", correct: "Full or near-full marks" } as const;

export function QuestionBankPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const curriculum = useCurriculum();
  const { units } = useStudyUnits();
  const lookup = useUnitLookup();
  const ai = useAiReady();
  const sessionId = useUi((s) => s.sessionId);
  const [offset, setOffset] = useState(0);
  // Selected questions, kept across result pages (with what the time suggestion needs).
  const [picked, setPicked] = useState<Map<string, { marks: number; unitId: string }>>(new Map());
  const selected = [...picked.keys()];
  const toggle = (rowsToChange: { id: string; marks: number; unitId: string }[], on: boolean) => {
    const next = new Map(picked);
    for (const r of rowsToChange) {
      if (on) next.set(r.id, { marks: r.marks, unitId: r.unitId });
      else next.delete(r.id);
    }
    setPicked(next);
  };
  const [searchText, setSearchText] = useState(params.get("search") ?? "");
  const [showFilters, setShowFilters] = useState(false);
  const [practice, setPractice] = useState<PracticePreset | null>(null);
  const [generate, setGenerate] = useState(false);
  const [create, setCreate] = useState(false);
  const [startOpen, setStartOpen] = useState(false);

  const filters = useMemo(() => {
    const f: Partial<Record<FilterKey, string>> = {};
    for (const k of FILTER_KEYS) {
      const v = params.get(k);
      if (v) f[k] = v;
    }
    return f;
  }, [params]);
  const setFilter = (k: FilterKey, v: string | null) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    if (k === "unitId") next.delete("topicId");
    if (k === "subjectId") {
      next.delete("unitId");
      next.delete("topicId");
    }
    setParams(next, { replace: true });
  };
  useEffect(() => {
    setOffset(0);
    setPicked(new Map());
  }, [params]);
  // Search applies after a short pause in typing.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("search") ?? "") !== searchText.trim()) setFilter("search", searchText.trim() || null);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useScreenContext({ screen: "Question bank", unitId: filters.unitId ?? null, topicId: filters.topicId ?? null });

  const list = useQuery({
    queryKey: ["questions", filters, offset],
    queryFn: () => api.get<QuestionList>(`/api/questions${qs({ ...filters, limit: PAGE_SIZE, offset })}`),
    placeholderData: keepPreviousData,
  });

  const visibleUnits = filters.subjectId ? units.filter((u) => u.subjectId === filters.subjectId) : units;
  const unitIdsForPractice = filters.unitId ? [filters.unitId] : visibleUnits.map((u) => u.id);
  const activeFilterCount = FILTER_KEYS.filter((k) => k !== "search" && filters[k]).length;
  const rows = list.data?.questions ?? [];
  const allOnPageSelected = rows.length > 0 && rows.every((r) => picked.has(r.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Question bank"
        subtitle="Official questions from Pearson's past papers, filed by specification topic, plus AI practice questions (labelled) and your own."
        actions={
          <>
            <Button icon={<Plus className="size-4" />} onClick={() => setCreate(true)}>
              Add a question
            </Button>
            <Button icon={<Sparkles className="size-4" />} onClick={() => setGenerate(true)} disabled={!ai.ready} title={ai.ready ? undefined : "AI is not configured"}>
              Generate practice questions
            </Button>
          </>
        }
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <QuickMode icon={<ClipboardList className="size-5" />} title="Practice set" text="Mixed questions from the filters below." onClick={() => setPractice({ unitIds: unitIdsForPractice, topicIds: filters.topicId ? [filters.topicId] : undefined, count: 5 })} />
        <QuickMode icon={<Target className="size-5" />} title="Weak topics" text="Questions on the topics your results show are weakest." onClick={() => setPractice({ unitIds: unitIdsForPractice, weakTopics: true, count: 5 })} />
        <QuickMode icon={<RotateCcw className="size-5" />} title="Retry incorrect" text="Questions where you lost marks last time." onClick={() => setPractice({ unitIds: unitIdsForPractice, onlyIncorrect: true, count: 5 })} />
        <QuickMode icon={<Timer className="size-5" />} title="Mixed timed exam" text="A timed set across several units, under exam conditions." onClick={() => setPractice({ unitIds: unitIdsForPractice, mode: "timed", count: 8, timeLimitMin: 60 })} />
      </div>

      <Card padded={false} className="mb-4">
        <div className="flex flex-wrap items-center gap-2 p-3">
          <div className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input aria-label="Search questions" placeholder="Search titles and text" value={searchText} onChange={(e) => setSearchText(e.target.value)} className="pl-9" />
          </div>
          <Select aria-label="Subject" value={filters.subjectId ?? ""} onChange={(e) => setFilter("subjectId", e.target.value || null)} className="w-auto">
            <option value="">All subjects</option>
            {curriculum.data?.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <Select aria-label="Unit" value={filters.unitId ?? ""} onChange={(e) => setFilter("unitId", e.target.value || null)} className="w-auto">
            <option value="">All units</option>
            {visibleUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.shortCode} {u.name}
              </option>
            ))}
          </Select>
          <Button variant={showFilters ? "subtle" : "ghost"} icon={<Filter className="size-4" />} onClick={() => setShowFilters((v) => !v)}>
            More filters{activeFilterCount > (filters.unitId ? 1 : 0) + (filters.subjectId ? 1 : 0) ? ` (${activeFilterCount - (filters.unitId ? 1 : 0) - (filters.subjectId ? 1 : 0)})` : ""}
          </Button>
          {(activeFilterCount > 0 || filters.search) && (
            <Button
              variant="ghost"
              icon={<X className="size-4" />}
              onClick={() => {
                setSearchText("");
                setParams(new URLSearchParams(), { replace: true });
              }}
            >
              Clear
            </Button>
          )}
        </div>
        {showFilters && (
          <div className="grid gap-3 border-t border-slate-100 p-3 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
            <Field label="Topic">
              {(id) =>
                filters.unitId ? (
                  <TopicSelect id={id} unitId={filters.unitId} value={filters.topicId ?? null} onChange={(v) => setFilter("topicId", v)} />
                ) : (
                  <Select id={id} disabled>
                    <option>Choose a unit first</option>
                  </Select>
                )
              }
            </Field>
            <Field label="Source">
              {(id) => (
                <Select id={id} value={filters.source ?? ""} onChange={(e) => setFilter("source", e.target.value || null)}>
                  <option value="">Any source</option>
                  <option value="official">Official Pearson</option>
                  <option value="ai_generated">AI-generated practice</option>
                  <option value="user">Written by you</option>
                  <option value="madasmaths">MadAsMaths booklets you opened</option>
                </Select>
              )}
            </Field>
            <Field label="Your results">
              {(id) => (
                <Select id={id} value={filters.status ?? ""} onChange={(e) => setFilter("status", e.target.value || null)}>
                  <option value="">Any</option>
                  {Object.entries(STATUS_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Difficulty">
              {(id) => (
                <div className="flex items-center gap-2">
                  <Select id={id} aria-label="Minimum difficulty" value={filters.difficultyMin ?? ""} onChange={(e) => setFilter("difficultyMin", e.target.value || null)}>
                    <option value="">From 1</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        From {n}
                      </option>
                    ))}
                  </Select>
                  <Select aria-label="Maximum difficulty" value={filters.difficultyMax ?? ""} onChange={(e) => setFilter("difficultyMax", e.target.value || null)}>
                    <option value="">To 5</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        To {n}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </Field>
            <Field label="Year">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  min={2000}
                  max={2100}
                  placeholder="Any year"
                  value={filters.year ?? ""}
                  onChange={(e) => setFilter("year", /^\d{4}$/.test(e.target.value) ? e.target.value : null)}
                />
              )}
            </Field>
            <Field label="Exam series">
              {(id) => (
                <Select id={id} value={filters.series ?? ""} onChange={(e) => setFilter("series", e.target.value || null)}>
                  <option value="">Any series</option>
                  {SERIES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Paper code">
              {(id) => <Input id={id} placeholder="For example WMA11/01" defaultValue={filters.paperCode ?? ""} onBlur={(e) => setFilter("paperCode", e.target.value.trim() || null)} />}
            </Field>
          </div>
        )}
      </Card>

      {selected.length > 0 && (
        <div className="sticky top-2 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-indigo-600 p-2 pl-4 text-white shadow-lg">
          <span className="text-sm font-medium">{plural(selected.length, "question")} selected</span>
          <span className="flex-1" />
          <Button size="sm" variant="secondary" onClick={() => setStartOpen(true)}>
            Answer in the workspace
          </Button>
          <Button size="sm" variant="ghost" className="text-white hover:bg-indigo-500" onClick={() => setPicked(new Map())}>
            Clear selection
          </Button>
        </div>
      )}

      <ErrorNote error={list.error} retry={() => void list.refetch()} className="mb-3" />
      {list.isLoading ? (
        <PageLoading />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No questions match"
          icon={<FileText className="size-8" />}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <LinkButton to="/papers" variant="primary">
                Upload a past paper
              </LinkButton>
              <Button onClick={() => setGenerate(true)} disabled={!ai.ready}>
                Generate practice questions
              </Button>
            </div>
          }
        >
          Questions come from Pearson's past papers, AI practice questions and questions you write. Try clearing a filter.
        </EmptyState>
      ) : (
        <Card padded={false}>
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-2 text-sm text-slate-500 dark:border-slate-800">
            <Checkbox
              checked={allOnPageSelected}
              onChange={(v) => toggle(rows, v)}
              label="Select all on this page"
            />
            <span className="flex-1" />
            <span>
              {list.data!.total} {list.data!.total === 1 ? "question" : "questions"}
            </span>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((q) => (
              <li key={q.id} className="flex items-start gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label={`Select ${q.title}`}
                  // Booklet questions are answered in their booklet, one at a time.
                  disabled={q.source === "madasmaths"}
                  className="mt-1 size-5 shrink-0 accent-indigo-600"
                  checked={picked.has(q.id)}
                  onChange={(e) => toggle([q], e.target.checked)}
                />
                <Link to={`/questions/${q.id}`} className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <UnitTag shortCode={q.unitShortCode} subjectId={q.subjectId} />
                    <SourceBadge source={q.source} />
                    {q.resource && (
                      <span className="text-xs text-slate-500">
                        {[q.resource.series, q.resource.year, q.resource.paperCode].filter(Boolean).join(" ")}
                        {q.questionNumber ? ` · Q${q.questionNumber}` : ""}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">{q.title}</div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500">
                    {q.marks > 0 && <span>{plural(q.marks, "mark")}</span>}
                    <span>Difficulty {q.difficulty}/5</span>
                    {q.topicCode && (
                      <span>
                        {q.topicCode} {q.topicTitle}
                      </span>
                    )}
                    {q.attemptCount > 0 && <span>{plural(q.attemptCount, "attempt")}</span>}
                  </div>
                </Link>
                {q.latestScore !== null && <ScorePill score={q.latestScore} className="mt-1" />}
              </li>
            ))}
          </ul>
          {list.data!.total > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 text-sm dark:border-slate-800">
              <Button size="sm" variant="ghost" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>
                Previous
              </Button>
              <span className="text-slate-500">
                {offset + 1}–{Math.min(offset + PAGE_SIZE, list.data!.total)} of {list.data!.total}
              </span>
              <Button size="sm" variant="ghost" disabled={offset + PAGE_SIZE >= list.data!.total} onClick={() => setOffset(offset + PAGE_SIZE)}>
                Next
              </Button>
            </div>
          )}
        </Card>
      )}

      <StartSelectedDialog
        open={startOpen}
        onClose={() => setStartOpen(false)}
        questionIds={selected}
        totalMarks={[...picked.values()].reduce((s, r) => s + r.marks, 0)}
        suggestedMinutes={Math.max(
          5,
          Math.round(
            [...picked.values()].reduce((s, r) => {
                // The unit's own exam pace (minutes per mark), where the paper format is known.
                const a = lookup.get(r.unitId)?.assessment;
                return s + r.marks * (a ? a.durationMinutes / a.marks : 1.2);
              }, 0),
          ),
        )}
        sessionId={sessionId}
        onStarted={(id) => navigate(`/workspace/${id}`)}
      />
      <PracticeDialog open={practice !== null} onClose={() => setPractice(null)} preset={practice ?? undefined} />
      <GenerateDialog open={generate} onClose={() => setGenerate(false)} unitId={filters.unitId} topicIds={filters.topicId ? [filters.topicId] : undefined} />
      <QuestionEditor open={create} onClose={() => setCreate(false)} unitId={filters.unitId} topicId={filters.topicId ?? null} />
    </div>
  );
}

function QuickMode({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="touch-target flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700">
      <span className="mt-0.5 text-indigo-600 dark:text-indigo-400">{icon}</span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-slate-500">{text}</span>
      </span>
    </button>
  );
}

function StartSelectedDialog({ open, onClose, questionIds, totalMarks, suggestedMinutes, sessionId, onStarted }: { open: boolean; onClose: () => void; questionIds: string[]; totalMarks: number; suggestedMinutes: number; sessionId: string | null; onStarted: (documentId: string) => void }) {
  const [mode, setMode] = useState<WorkspaceMode>("practice");
  const [minutes, setMinutes] = useState(30);
  useEffect(() => {
    if (open) setMinutes(suggestedMinutes);
  }, [open, suggestedMinutes]);
  const start = useMutation({
    mutationFn: () => api.post<DocumentBundle>("/api/documents", { kind: "questions", questionIds, mode, timeLimitSec: mode === "timed" ? minutes * 60 : null, sessionId }),
    onSuccess: (doc) => {
      if (sessionId) void api.patch(`/api/sessions/${sessionId}/state`, { resumePath: `/workspace/${doc.document.id}` });
      onClose();
      onStarted(doc.document.id);
    },
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Answer ${plural(questionIds.length, "question")}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={start.isPending} onClick={() => start.mutate()}>
            Open the workspace
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {plural(questionIds.length, "question")}, {plural(totalMarks, "mark")} in total. You write your answers by hand on answer pages, then submit them for marking.
        </p>
        <Field label="Conditions">{() => <Segmented value={mode} onChange={setMode} options={WORKSPACE_MODES.map((m) => ({ value: m, label: WORKSPACE_MODE_LABELS[m] }))} />}</Field>
        {mode === "timed" && <Field label="Time limit in minutes" hint="Suggested from each unit's exam: its time divided by its marks.">{(id) => <Input id={id} type="number" min={1} max={240} value={minutes} onChange={(e) => setMinutes(Math.max(1, Number(e.target.value) || 1))} />}</Field>}
        <ErrorNote error={start.error} />
      </div>
    </Modal>
  );
}
