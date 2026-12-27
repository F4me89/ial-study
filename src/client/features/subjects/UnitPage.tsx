import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clsx } from "clsx";
import { BookOpen, ChevronDown, ChevronRight, ClipboardList, FileText, Layers, Library, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import { useScreenContext, useUi } from "../../lib/store";
import { pct } from "../../lib/format";
import type { UnitDetail, UnitTopic } from "../../lib/types";
import { LevelBadge, MasteryChip, VerificationBadge } from "../../components/badges";
import { MasteryBar } from "../../components/MasteryBar";
import { Button, Card, ConfirmButton, ErrorNote, Field, IconButton, Input, LinkButton, Modal, Notice, PageHeader, PageLoading, Select, Stat, Textarea } from "../../components/ui";
import { MadPapers } from "./MadAsMaths";
import { PracticeDialog } from "../questions/PracticeDialog";

export function UnitPage() {
  const { unitId = "" } = useParams();
  const q = useQuery({ queryKey: ["unit", unitId], queryFn: () => api.get<UnitDetail>(`/api/units/${unitId}`) });
  const askTutor = useUi((s) => s.askTutor);
  const [practice, setPractice] = useState(false);
  const [addTopic, setAddTopic] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  useScreenContext({ screen: q.data ? `Unit page: ${q.data.unit.shortCode} ${q.data.unit.name}` : "Unit page", unitId });

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} />;
  const { unit, summary, topics } = q.data;
  const a = unit.assessment;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader
        back={{ to: "/subjects", label: "Subjects" }}
        title={
          <span className="flex flex-wrap items-center gap-2">
            {unit.shortCode} · {unit.name} <LevelBadge level={unit.level} />
          </span>
        }
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono">{unit.id}</span>
            <VerificationBadge verification={unit.verification} />
            {unit.status === "excluded" && <span className="text-amber-700">You marked this unit as not taken.</span>}
          </span>
        }
        actions={
          <>
            <Button variant="primary" icon={<ClipboardList className="size-4" />} onClick={() => setPractice(true)}>
              Practise
            </Button>
            <LinkButton to={`/flashcards/review?kind=unit&unitIds=${unit.id}`} icon={<Layers className="size-4" />}>
              Flashcards
            </LinkButton>
            <LinkButton to={`/papers?unit=${unit.id}`} icon={<FileText className="size-4" />}>
              Papers
            </LinkButton>
            <LinkButton to={`/questions?unitId=${unit.id}`} icon={<Library className="size-4" />}>
              Questions
            </LinkButton>
            <Button icon={<Sparkles className="size-4" />} onClick={() => askTutor({ unitId: unit.id }, { title: `${unit.shortCode} questions` })}>
              Ask tutor
            </Button>
          </>
        }
      />

      {unit.verificationNote && (
        <Notice tone="info" className="mb-4">
          {unit.verificationNote}
        </Notice>
      )}

      <div className="mb-5 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card title="Progress">
          <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Understood or better" value={pct(summary.coverage)} hint={`${summary.counts.understood + summary.counts.applied + summary.counts.mastered} of ${summary.total} topics`} />
            <Stat label="Mastered" value={pct(summary.mastery)} />
            <Stat label="Accuracy" value={pct(summary.recentAccuracy)} hint="recent marked work" />
            <Stat label="Attempts" value={summary.attempts} />
          </div>
          <MasteryBar counts={summary.counts} total={summary.total} />
          <p className="mt-3 text-xs text-slate-500">States come only from evidence: lessons completed, marked answers (with accuracy over time and under exam conditions), and flashcard recall.</p>
        </Card>
        <Card title="Examination">
          {a ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-slate-500">Paper</dt>
              <dd className="font-mono">{a.paperCode}</dd>
              <dt className="text-slate-500">Time</dt>
              <dd>{a.durationMinutes} minutes</dd>
              <dt className="text-slate-500">Marks</dt>
              <dd>{a.marks}</dd>
              {a.calculator && (
                <>
                  <dt className="text-slate-500">Calculator</dt>
                  <dd>{a.calculator === "allowed" ? "Allowed" : "Not allowed"}</dd>
                </>
              )}
              <dt className="text-slate-500">Sat in</dt>
              <dd>{a.series.join(", ")}</dd>
              {a.weighting && (
                <>
                  <dt className="text-slate-500">Weighting</dt>
                  <dd>{a.weighting}</dd>
                </>
              )}
              <dt className="col-span-2 mt-1 text-slate-500">Format</dt>
              <dd className="col-span-2">{a.format}</dd>
              {a.assessmentObjectives && a.assessmentObjectives.length > 0 && (
                <>
                  <dt className="col-span-2 mt-1 text-slate-500">Assessment objectives</dt>
                  <dd className="col-span-2">
                    <ul className="list-disc pl-5">
                      {a.assessmentObjectives.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </dd>
                </>
              )}
            </dl>
          ) : (
            <p className="text-sm text-slate-500">No assessment details recorded.</p>
          )}
          {unit.assumes.length > 0 && <p className="mt-3 text-xs text-slate-500">Assumes knowledge of: {unit.assumes.join(", ")}.</p>}
          {unit.teachingNotes.length > 0 && (
            <div className="mt-3">
              <button type="button" className="text-sm font-medium text-indigo-700 dark:text-indigo-300" onClick={() => setShowNotes((s) => !s)}>
                {showNotes ? "Hide" : "Show"} how this unit is taught and marked
              </button>
              {showNotes && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  {unit.teachingNotes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>
      </div>

      {summary.optionNotSelected && (
        <Notice tone="warning" className="mb-4">
          Choose the option you study on the <Link to="/subjects" className="underline">Subjects</Link> page. Until then, every option is listed.
        </Notice>
      )}

      <Card
        title="Topics"
        padded={false}
        actions={
          <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setAddTopic(true)}>
            Add topic
          </Button>
        }
      >
        <TopicTree topics={topics} unitId={unit.id} />
      </Card>
      <MadPapers unitId={unit.id} />

      <PracticeDialog open={practice} onClose={() => setPractice(false)} preset={{ unitIds: [unit.id] }} />
      <AddTopicDialog open={addTopic} onClose={() => setAddTopic(false)} unitId={unit.id} topics={topics} />
    </div>
  );
}

function TopicTree({ topics, unitId }: { topics: UnitTopic[]; unitId: string }) {
  const children = useMemo(() => {
    const m = new Map<string | null, UnitTopic[]>();
    for (const t of topics) {
      if (!m.has(t.parentId)) m.set(t.parentId, []);
      m.get(t.parentId)!.push(t);
    }
    return m;
  }, [topics]);
  const [open, setOpen] = useState<Set<string>>(() => new Set(topics.filter((t) => t.depth === 0 && t.kind !== "option").map((t) => t.id)));
  const [editing, setEditing] = useState<UnitTopic | null>(null);
  const qc = useQueryClient();
  const del = useMutation({
    mutationFn: (id: string) => api.del(`/api/topics/${encodeURIComponent(id)}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["unit", unitId] }),
  });

  const render = (parent: string | null, depth: number): React.ReactNode =>
    (children.get(parent) ?? []).map((t) => {
      const kids = children.get(t.id) ?? [];
      const isOpen = open.has(t.id);
      return (
        <li key={t.id}>
          <div className={clsx("flex items-center gap-2 py-1.5 pr-3", !t.inScope && "opacity-50")} style={{ paddingLeft: 8 + depth * 20 }}>
            {kids.length ? (
              <IconButton label={isOpen ? "Collapse" : "Expand"} className="size-8" onClick={() => setOpen((s) => new Set(s.has(t.id) ? [...s].filter((x) => x !== t.id) : [...s, t.id]))}>
                {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              </IconButton>
            ) : (
              <span className="size-8 shrink-0" />
            )}
            <Link to={`/topics/${encodeURIComponent(t.id)}`} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-1 hover:text-indigo-700 dark:hover:text-indigo-300">
              <span className="w-12 shrink-0 font-mono text-xs text-slate-500">{t.code}</span>
              <span className={clsx("min-w-0 flex-1", t.depth === 0 && "font-medium")}>
                {t.title}
                {t.toConfirm && <span className="ml-2 text-xs text-amber-700" title="Not yet confirmed against the specification">to confirm</span>}
                {t.source === "user" && <span className="ml-2 text-xs text-slate-500">added by you</span>}
                {t.kind === "option" && !t.inScope && <span className="ml-2 text-xs text-slate-500">not your option</span>}
              </span>
            </Link>
            <span className="hidden items-center gap-3 text-xs text-slate-500 sm:flex">
              {t.hasLesson && <BookOpen className="size-3.5" aria-label="Lesson available" />}
              {t.questionCount > 0 && <span title="Questions">{t.questionCount} Q</span>}
              {t.flashcardCount > 0 && <span title="Flashcards">{t.flashcardCount} cards</span>}
            </span>
            {t.inScope && t.kind !== "option" && <MasteryChip state={t.progress?.state} />}
            {t.source === "user" && (
              <span className="flex items-center gap-1">
                <IconButton label="Edit topic" className="size-8" onClick={() => setEditing(t)}>
                  <Pencil className="size-4" />
                </IconButton>
                <ConfirmButton size="sm" variant="ghost" icon={<Trash2 className="size-4" />} onConfirm={() => del.mutate(t.id)} confirmLabel="Delete">
                  <span className="sr-only">Delete topic</span>
                </ConfirmButton>
              </span>
            )}
          </div>
          {isOpen && kids.length > 0 && <ul>{render(t.id, depth + 1)}</ul>}
        </li>
      );
    });

  return (
    <>
      <ErrorNote error={del.error} className="m-3" />
      <ul className="divide-y divide-slate-50 py-1 dark:divide-slate-800/50">{render(null, 0)}</ul>
      {editing && <EditTopicDialog topic={editing} unitId={unitId} onClose={() => setEditing(null)} />}
    </>
  );
}

function AddTopicDialog({ open, onClose, unitId, topics }: { open: boolean; onClose: () => void; unitId: string; topics: UnitTopic[] }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [parentId, setParentId] = useState("");
  const [points, setPoints] = useState("");
  const save = useMutation({
    mutationFn: () => api.post(`/api/units/${unitId}/topics`, { title, parentId: parentId || null, points: points.split("\n").map((p) => p.trim()).filter(Boolean) }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["unit", unitId] });
      setTitle("");
      setPoints("");
      onClose();
    },
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a topic"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={save.isPending} disabled={title.trim().length < 2} onClick={() => save.mutate()}>
            Add topic
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">For example a History key topic copied from your own copy of the specification. Topics you add are marked as yours.</p>
        <Field label="Title">{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
        <Field label="Inside">
          {(id) => (
            <Select id={id} value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">Top level of the unit</option>
              {topics
                .filter((t) => t.depth < 2)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {"  ".repeat(t.depth)}
                    {t.code} {t.title}
                  </option>
                ))}
            </Select>
          )}
        </Field>
        <Field label="Content points (one per line)">{(id) => <Textarea id={id} rows={4} value={points} onChange={(e) => setPoints(e.target.value)} />}</Field>
        <ErrorNote error={save.error} />
      </div>
    </Modal>
  );
}

function EditTopicDialog({ topic, unitId, onClose }: { topic: UnitTopic; unitId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(topic.title);
  const [points, setPoints] = useState(topic.points.join("\n"));
  const save = useMutation({
    mutationFn: () => api.patch(`/api/topics/${encodeURIComponent(topic.id)}`, { title, points: points.split("\n").map((p) => p.trim()).filter(Boolean) }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["unit", unitId] });
      onClose();
    },
  });
  return (
    <Modal
      open
      onClose={onClose}
      title="Edit topic"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={save.isPending} onClick={() => save.mutate()}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Title">{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
        <Field label="Content points (one per line)">{(id) => <Textarea id={id} rows={5} value={points} onChange={(e) => setPoints(e.target.value)} />}</Field>
        <ErrorNote error={save.error} />
      </div>
    </Modal>
  );
}
