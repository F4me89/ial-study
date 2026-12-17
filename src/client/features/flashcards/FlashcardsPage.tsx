import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Brain, Clock, Flame, History, Layers, Pause, Pencil, Play, Plus, Shuffle, Sigma, Sparkles, Trash2, Undo2 } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useAiReady, useCurriculum, useStudyUnits, useUnitLookup } from "../../lib/queries";
import { useScreenContext } from "../../lib/store";
import { fmtDateTime, pct, plural, relative, until } from "../../lib/format";
import type { Flashcard, FlashcardReview, FlashcardStats } from "../../lib/types";
import { FLASHCARD_SOURCES } from "@shared/constants";
import { SourceBadge, UnitTag } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { Button, Card, ConfirmButton, EmptyState, ErrorNote, Field, IconButton, Input, Modal, PageHeader, PageLoading, Select, Stat, Textarea } from "../../components/ui";
import { CardEditor } from "./CardEditor";
import { TopicSelect } from "../questions/QuestionEditor";

const STATE_LABELS = ["New", "Learning", "Review", "Relearning"];
const SOURCE_LABELS: Record<string, string> = { manual: "Written by you", ai_generated: "AI-generated", mistake: "From a mistake", formula: "Formula", tutor: "From a tutor chat" };

export function FlashcardsPage() {
  const navigate = useNavigate();
  const curriculum = useCurriculum();
  const { units } = useStudyUnits();
  const lookup = useUnitLookup();
  const ai = useAiReady();
  const [editor, setEditor] = useState<{ card?: Flashcard | null } | null>(null);
  const [fromText, setFromText] = useState(false);
  const [formula, setFormula] = useState(false);
  const [scoped, setScoped] = useState<"unit" | "topic" | "subject" | null>(null);
  useScreenContext({ screen: "Flashcards" });

  const stats = useQuery({ queryKey: ["flashcard-stats"], queryFn: () => api.get<FlashcardStats>("/api/flashcards/stats") });
  const s = stats.data;

  const review = (params: Record<string, string | string[] | undefined>) => navigate(`/flashcards/review${qs(params)}`);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Flashcards"
        subtitle="Spaced repetition with FSRS: each card comes back just before you would forget it."
        actions={
          <>
            <Button icon={<Plus className="size-4" />} onClick={() => setEditor({})}>
              New card
            </Button>
            <Button icon={<Sparkles className="size-4" />} disabled={!ai.ready} onClick={() => setFromText(true)}>
              Cards from your notes
            </Button>
            <Button icon={<Sigma className="size-4" />} onClick={() => setFormula(true)}>
              Formula cards
            </Button>
          </>
        }
      />
      <ErrorNote error={stats.error} retry={() => void stats.refetch()} className="mb-3" />

      {s && (
        <div className="mb-5 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 lg:grid-cols-7 dark:border-slate-800 dark:bg-slate-900">
          <Stat label="Due now" value={s.dueNow} />
          <Stat label="New" value={s.new} />
          <Stat label="Learning" value={s.learning} />
          <Stat label="In review" value={s.review} />
          <Stat label="Reviewed today" value={s.reviewedToday} />
          <Stat label="Remembered (30 days)" value={s.last30Days.retention === null ? "–" : pct(s.last30Days.retention)} hint={s.last30Days.remembered + s.last30Days.forgotten ? `${s.last30Days.forgotten} forgotten` : undefined} />
          <Stat label="Suspended" value={s.suspended} />
        </div>
      )}

      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Review</h2>
      <div className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Mode icon={<Clock className="size-5" />} title="Daily review" text={s ? `${plural(s.dueNow, "card")} due, plus new cards up to your daily limit.` : "Cards due today."} onClick={() => review({ kind: "due" })} primary />
        <Mode icon={<Shuffle className="size-5" />} title="Mixed" text="Due cards from all your units, interleaved." onClick={() => review({ kind: "mixed" })} />
        <Mode icon={<Flame className="size-5" />} title="Difficult cards" text="Cards you often forget or rate as hard." onClick={() => review({ kind: "difficult" })} />
        <Mode icon={<Undo2 className="size-5" />} title="Recently forgotten" text="Cards you forgot in the last 7 days." onClick={() => review({ kind: "recent_failed" })} />
        <Mode icon={<Layers className="size-5" />} title="By unit" text="Every card in one unit, most overdue first." onClick={() => setScoped("unit")} />
        <Mode icon={<Brain className="size-5" />} title="By topic" text="Every card in one topic and its subtopics." onClick={() => setScoped("topic")} />
        <Mode icon={<Play className="size-5" />} title="By subject" text="Every card in one subject." onClick={() => setScoped("subject")} />
      </div>

      {s && s.perUnit.length > 0 && (
        <Card title="Cards by unit" className="mb-6" padded={false}>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Unit</th>
                <th className="px-2 py-2 text-right font-medium">Cards</th>
                <th className="px-2 py-2 text-right font-medium">Due</th>
                <th className="px-2 py-2 text-right font-medium">New</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {s.perUnit.map((u) => {
                const unit = lookup.get(u.unitId);
                return (
                  <tr key={u.unitId}>
                    <td className="px-4 py-2">{unit ? <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} /> : u.unitId}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{u.total}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{u.due}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{u.fresh}</td>
                    <td className="px-4 py-2 text-right">
                      <Button size="sm" variant="ghost" onClick={() => review({ kind: "unit", unitIds: [u.unitId] })}>
                        Review
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Browser onEdit={(card) => setEditor({ card })} />

      <ScopeDialog
        kind={scoped}
        onClose={() => setScoped(null)}
        subjects={curriculum.data?.subjects ?? []}
        units={units}
        onStart={(p) => {
          setScoped(null);
          review(p);
        }}
      />
      <CardEditor open={editor !== null} onClose={() => setEditor(null)} card={editor?.card ?? null} />
      <FromTextDialog open={fromText} onClose={() => setFromText(false)} />
      <FormulaDialog open={formula} onClose={() => setFormula(false)} />
    </div>
  );
}

function Mode({ icon, title, text, onClick, primary }: { icon: React.ReactNode; title: string; text: string; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        primary
          ? "touch-target flex items-start gap-3 rounded-2xl bg-indigo-600 p-3 text-left text-white shadow-sm hover:bg-indigo-500"
          : "touch-target flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
      }
    >
      <span className={primary ? "mt-0.5" : "mt-0.5 text-indigo-600 dark:text-indigo-400"}>{icon}</span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className={primary ? "block text-xs text-indigo-100" : "block text-xs text-slate-500"}>{text}</span>
      </span>
    </button>
  );
}

function ScopeDialog({
  kind,
  onClose,
  subjects,
  units,
  onStart,
}: {
  kind: "unit" | "topic" | "subject" | null;
  onClose: () => void;
  subjects: { id: string; name: string }[];
  units: { id: string; shortCode: string; name: string }[];
  onStart: (p: Record<string, string | string[]>) => void;
}) {
  const [subjectId, setSubjectId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [topicId, setTopicId] = useState<string | null>(null);
  useEffect(() => {
    if (kind) {
      setSubjectId(subjects[0]?.id ?? "");
      setUnitId(units[0]?.id ?? "");
      setTopicId(null);
    }
  }, [kind, subjects, units]);
  const ready = kind === "subject" ? Boolean(subjectId) : kind === "unit" ? Boolean(unitId) : Boolean(topicId);
  return (
    <Modal
      open={kind !== null}
      onClose={onClose}
      title={kind === "subject" ? "Review a subject" : kind === "unit" ? "Review a unit" : "Review a topic"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!ready}
            onClick={() => onStart(kind === "subject" ? { kind: "subject", subjectId } : kind === "unit" ? { kind: "unit", unitIds: [unitId] } : { kind: "topic", unitIds: [unitId], topicIds: [topicId!] })}
          >
            Start
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {kind === "subject" ? (
          <Field label="Subject">
            {(id) => (
              <Select id={id} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                {subjects.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        ) : (
          <Field label="Unit">
            {(id) => (
              <Select
                id={id}
                value={unitId}
                onChange={(e) => {
                  setUnitId(e.target.value);
                  setTopicId(null);
                }}
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortCode} {u.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
        {kind === "topic" && unitId && <Field label="Topic">{(id) => <TopicSelect id={id} unitId={unitId} value={topicId} onChange={setTopicId} />}</Field>}
      </div>
    </Modal>
  );
}

function Browser({ onEdit }: { onEdit: (card: Flashcard) => void }) {
  const qc = useQueryClient();
  const { units } = useStudyUnits();
  const lookup = useUnitLookup();
  const [unitId, setUnitId] = useState("");
  const [source, setSource] = useState("");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [offset, setOffset] = useState(0);
  const [history, setHistory] = useState<Flashcard | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setTerm(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => setOffset(0), [unitId, source, term]);
  const PAGE = 30;
  const list = useQuery({
    queryKey: ["flashcards", unitId, source, term, offset],
    queryFn: () => api.get<{ cards: Flashcard[]; total: number }>(`/api/flashcards${qs({ unitId, source, search: term, limit: PAGE, offset })}`),
    placeholderData: keepPreviousData,
  });
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["flashcards"] });
    void qc.invalidateQueries({ queryKey: ["flashcard-stats"] });
  };
  const suspend = useMutation({ mutationFn: ({ id, suspended }: { id: string; suspended: boolean }) => api.patch(`/api/flashcards/${id}`, { suspended }), onSuccess: invalidate });
  const del = useMutation({ mutationFn: (id: string) => api.del(`/api/flashcards/${id}`), onSuccess: invalidate });

  return (
    <Card title="All cards" padded={false}>
      <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3 dark:border-slate-800">
        <Input aria-label="Search cards" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-40 flex-1" />
        <Select aria-label="Unit" value={unitId} onChange={(e) => setUnitId(e.target.value)} className="w-auto">
          <option value="">All units</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.shortCode}
            </option>
          ))}
        </Select>
        <Select aria-label="Source" value={source} onChange={(e) => setSource(e.target.value)} className="w-auto">
          <option value="">Any source</option>
          {FLASHCARD_SOURCES.map((x) => (
            <option key={x} value={x}>
              {SOURCE_LABELS[x] ?? x}
            </option>
          ))}
        </Select>
      </div>
      <ErrorNote error={list.error ?? suspend.error ?? del.error} className="m-3" />
      {list.isLoading ? (
        <PageLoading />
      ) : !list.data?.cards.length ? (
        <div className="p-4">
          <EmptyState title="No cards here">Cards are made from lessons you complete, mistakes in marked answers, tutor chats, formulas in the specification, and cards you write.</EmptyState>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {list.data.cards.map((c) => {
              const unit = lookup.get(c.unitId);
              return (
                <li key={c.id} className={c.suspended ? "px-4 py-3 opacity-60" : "px-4 py-3"}>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {unit && <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />}
                    <SourceBadge source={c.source} />
                    <span>{STATE_LABELS[c.state] ?? "New"}</span>
                    {c.state !== 0 && <span>· due {new Date(c.due) <= new Date() ? "now" : until(c.due)}</span>}
                    {c.lapses > 0 && <span>· forgotten {plural(c.lapses, "time")}</span>}
                    {c.suspended && <span className="font-medium text-amber-700">· suspended</span>}
                  </div>
                  <div className="mt-1 grid gap-2 sm:grid-cols-2">
                    <div className="text-sm font-medium">
                      <Markdown inline>{c.front}</Markdown>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-300">
                      <Markdown inline>{c.back}</Markdown>
                    </div>
                  </div>
                  <div className="mt-1 flex gap-1">
                    <IconButton label="Edit" onClick={() => onEdit(c)}>
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton label="Review history" onClick={() => setHistory(c)}>
                      <History className="size-4" />
                    </IconButton>
                    <IconButton label={c.suspended ? "Resume" : "Suspend"} onClick={() => suspend.mutate({ id: c.id, suspended: !c.suspended })}>
                      {c.suspended ? <Play className="size-4" /> : <Pause className="size-4" />}
                    </IconButton>
                    <ConfirmButton size="sm" variant="ghost" icon={<Trash2 className="size-4" />} confirmLabel="Delete card" onConfirm={() => del.mutate(c.id)}>
                      <span className="sr-only">Delete</span>
                    </ConfirmButton>
                  </div>
                </li>
              );
            })}
          </ul>
          {list.data.total > PAGE && (
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 text-sm dark:border-slate-800">
              <Button size="sm" variant="ghost" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>
                Previous
              </Button>
              <span className="text-slate-500">
                {offset + 1}–{Math.min(offset + PAGE, list.data.total)} of {list.data.total}
              </span>
              <Button size="sm" variant="ghost" disabled={offset + PAGE >= list.data.total} onClick={() => setOffset(offset + PAGE)}>
                Next
              </Button>
            </div>
          )}
        </>
      )}
      <HistoryDialog card={history} onClose={() => setHistory(null)} />
    </Card>
  );
}

const RATING_LABELS = ["", "Again", "Hard", "Good", "Easy"];

function HistoryDialog({ card, onClose }: { card: Flashcard | null; onClose: () => void }) {
  const q = useQuery({ queryKey: ["flashcard-reviews", card?.id], queryFn: () => api.get<FlashcardReview[]>(`/api/flashcards/${card!.id}/reviews`), enabled: Boolean(card) });
  return (
    <Modal open={card !== null} onClose={onClose} title="Review history">
      {card && (
        <div className="mb-3 text-sm">
          <Markdown inline>{card.front}</Markdown>
          <p className="mt-1 text-xs text-slate-500">
            Created {relative(card.createdAt)}. {card.reps} reviews, forgotten {plural(card.lapses, "time")}. Stability {card.stability.toFixed(1)} days, difficulty {card.difficulty.toFixed(1)} of 10.
          </p>
        </div>
      )}
      {q.isLoading && <PageLoading />}
      <ErrorNote error={q.error} />
      {q.data?.length === 0 && <p className="text-sm text-slate-500">Not reviewed yet.</p>}
      <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
        {q.data?.map((r) => (
          <li key={r.id} className="flex justify-between py-1.5">
            <span>{fmtDateTime(r.reviewedAt)}</span>
            <span className={r.rating === 1 ? "font-medium text-rose-700" : ""}>{RATING_LABELS[r.rating]}</span>
            <span className="text-slate-500">next in {plural(r.scheduledDays, "day")}</span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

function FromTextDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const { units } = useStudyUnits();
  const [unitId, setUnitId] = useState("");
  const [topicId, setTopicId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [max, setMax] = useState(8);
  useEffect(() => {
    if (open) {
      setUnitId((u) => u || units[0]?.id || "");
      setText("");
      make.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const make = useMutation({
    mutationFn: () => api.post<{ created: Flashcard[]; duplicates: { front: string }[] }>("/api/flashcards/from-text", { unitId, topicId, text, max }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["flashcards"] });
      void qc.invalidateQueries({ queryKey: ["flashcard-stats"] });
    },
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title="Make cards from your notes"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" icon={<Sparkles className="size-4" />} disabled={!unitId || text.trim().length < 20} loading={make.isPending} onClick={() => make.mutate()}>
            Make cards
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">Paste notes, a definition list or part of a lesson. The AI writes question-and-answer cards from it, using only what the text says. Cards that repeat one you already have are skipped.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Unit">
            {(id) => (
              <Select
                id={id}
                value={unitId}
                onChange={(e) => {
                  setUnitId(e.target.value);
                  setTopicId(null);
                }}
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortCode} {u.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Topic">{(id) => <TopicSelect id={id} unitId={unitId} value={topicId} onChange={setTopicId} />}</Field>
          <Field label="At most">{(id) => <Input id={id} type="number" min={1} max={15} value={max} onChange={(e) => setMax(Math.min(15, Math.max(1, Number(e.target.value) || 1)))} />}</Field>
        </div>
        <Field label="Text">{(id) => <Textarea id={id} rows={10} value={text} maxLength={60000} onChange={(e) => setText(e.target.value)} />}</Field>
        <ErrorNote error={make.error} />
        {make.data && (
          <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            Made {plural(make.data.created.length, "card")}
            {make.data.duplicates.length ? `, skipped ${plural(make.data.duplicates.length, "duplicate")}` : ""}. They are labelled AI-generated.
            <ul className="mt-2 list-disc pl-5">
              {make.data.created.map((c) => (
                <li key={c.id}>
                  <Markdown inline>{c.front}</Markdown>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
}

function FormulaDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const { units } = useStudyUnits();
  const withFormulas = units.filter((u) => u.subjectId === "mathematics" || u.subjectId === "further-mathematics");
  const [unitId, setUnitId] = useState("");
  useEffect(() => {
    if (open) {
      setUnitId((u) => u || withFormulas[0]?.id || "");
      make.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const make = useMutation({
    mutationFn: () => api.post<{ created: number; duplicates: number }>("/api/flashcards/formula", { unitId }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["flashcards"] });
      void qc.invalidateQueries({ queryKey: ["flashcard-stats"] });
    },
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Formula cards"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" disabled={!unitId} loading={make.isPending} onClick={() => make.mutate()}>
            Make formula cards
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">Makes a card for each formula listed in the unit's topics in this app, without AI. Formulas you already have a card for are skipped.</p>
        <Field label="Unit">
          {(id) => (
            <Select id={id} value={unitId} onChange={(e) => setUnitId(e.target.value)}>
              {(withFormulas.length ? withFormulas : units).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.shortCode} {u.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <ErrorNote error={make.error} />
        {make.data && (
          <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            Made {plural(make.data.created, "card")}
            {make.data.duplicates ? `, skipped ${plural(make.data.duplicates, "card")} you already had` : ""}.{" "}
            <Link to={`/flashcards/review?kind=unit&unitIds=${unitId}`} className="underline">
              Review them
            </Link>
          </p>
        )}
      </div>
    </Modal>
  );
}
