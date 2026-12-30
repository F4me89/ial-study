import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clsx } from "clsx";
import { CalendarClock, ChevronDown, ChevronRight, ClipboardList, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import { useScreenContext, useUi } from "../../lib/store";
import { plural } from "../../lib/format";
import { useCurrentUnit, useSubject } from "../../lib/queries";
import type { UnitDetail, UnitTopic } from "../../lib/types";
import { MasteryChip, VerificationBadge } from "../../components/badges";
import { UnitTabs } from "../../components/pickers";
import { Button, Card, ConfirmButton, Disclosure, ErrorNote, Field, IconButton, Input, LinkButton, Modal, Notice, PageHeader, PageLoading, ProgressBar, Select, Textarea } from "../../components/ui";
import { MadPapers } from "./MadAsMaths";
import { UnitSettings } from "./UnitSettings";
import { PracticeDialog } from "../questions/PracticeDialog";
import { subjectConfig } from "@shared/subjects";

/** The topics of one unit, with a row of units on top. /topics opens the unit last looked at. */
export function TopicsPage() {
  const { unitId: asked } = useParams();
  const { units, unit: current, isLoading, error, refetch } = useCurrentUnit(asked);
  const { subject } = useSubject();
  const navigate = useNavigate();
  const setLastUnit = useUi((s) => s.setLastUnit);
  const [settings, setSettings] = useState(false);
  // A unit the student does not take can still be opened from a link.
  const unitId = asked ?? current?.id ?? null;
  useScreenContext({ screen: "Topics", unitId });

  if (isLoading) return <PageLoading />;
  if (error) return <ErrorNote className="m-6" error={error} retry={() => void refetch()} />;
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Topics"
        subtitle={subject?.name}
        actions={
          <Button icon={<CalendarClock className="size-4" />} onClick={() => setSettings(true)}>
            Units and exam dates
          </Button>
        }
      />
      <UnitTabs
        units={units}
        value={unitId}
        onChange={(id) => {
          if (subject) setLastUnit(subject.id, id);
          navigate(`/units/${id}`, { replace: true });
        }}
      />
      {unitId ? <UnitTopics key={unitId} unitId={unitId} onSettings={() => setSettings(true)} /> : <p className="mt-5 text-sm text-slate-500">You take no units of this subject. Turn one on under "Units and exam dates".</p>}
      <UnitSettings open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}

function UnitTopics({ unitId, onSettings }: { unitId: string; onSettings: () => void }) {
  const q = useQuery({ queryKey: ["unit", unitId], queryFn: () => api.get<UnitDetail>(`/api/units/${unitId}`) });
  const setLastUnit = useUi((s) => s.setLastUnit);
  const [practice, setPractice] = useState(false);
  const [addTopic, setAddTopic] = useState(false);
  const subjectId = q.data?.unit.subjectId;
  useEffect(() => {
    if (subjectId) setLastUnit(subjectId, unitId);
  }, [subjectId, unitId, setLastUnit]);

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="mt-5" error={q.error} />;
  const { unit, summary, topics } = q.data;

  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <h2 className="text-lg font-semibold">
            {unit.shortCode} {unit.name}
          </h2>
          {unit.status === "excluded" ? (
            <p className="text-sm text-amber-700 dark:text-amber-400">You marked this unit as not taken.</p>
          ) : (
            <div className="mt-1.5 flex items-center gap-3">
              <ProgressBar value={summary.coverage} label={`${unit.shortCode} topics understood`} className="max-w-60" />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {summary.counts.understood + summary.counts.applied + summary.counts.mastered} of {summary.total} topics understood
              </span>
            </div>
          )}
        </div>
        <Button size="lg" variant="primary" icon={<ClipboardList className="size-4" />} onClick={() => setPractice(true)}>
          Practise {unit.shortCode}
        </Button>
      </div>

      {summary.optionNotSelected && (
        <Notice tone="warning">
          <button type="button" className="font-medium underline" onClick={onSettings}>
            Choose {subjectConfig(unit.subjectId)?.optionsPhrase ?? "the option you study"}
          </button>
          . Until then, every option is listed.
        </Notice>
      )}

      <Card padded={false}>
        <TopicTree topics={topics} unitId={unit.id} />
      </Card>

      <Disclosure title={`About the ${unit.shortCode} exam`} hint={unit.assessment ? `${unit.assessment.durationMinutes} minutes, ${unit.assessment.marks} marks` : undefined}>
        <ExamDetails unit={unit} />
      </Disclosure>
      <MadPapers unitId={unit.id} />
      <div className="flex flex-wrap gap-2">
        <LinkButton variant="ghost" to={`/questions?unitId=${unit.id}`} icon={<Search className="size-4" />}>
          Search all {unit.shortCode} questions
        </LinkButton>
        <Button variant="ghost" icon={<Plus className="size-4" />} onClick={() => setAddTopic(true)}>
          Add a topic
        </Button>
      </div>

      <PracticeDialog open={practice} onClose={() => setPractice(false)} preset={{ unitIds: [unit.id] }} />
      <AddTopicDialog open={addTopic} onClose={() => setAddTopic(false)} unitId={unit.id} topics={topics} />
    </div>
  );
}

function ExamDetails({ unit }: { unit: UnitDetail["unit"] }) {
  const a = unit.assessment;
  const row = (label: string, value: React.ReactNode) =>
    value ? (
      <div className="flex gap-3">
        <dt className="w-28 shrink-0 text-slate-500 dark:text-slate-400">{label}</dt>
        <dd className="min-w-0 flex-1">{value}</dd>
      </div>
    ) : null;
  return (
    <div className="space-y-3 text-sm">
      <dl className="space-y-2">
        {row("Unit code", unit.id)}
        {a && (
          <>
            {row("Paper", a.paperCode)}
            {row("Format", a.format)}
            {row("Calculator", a.calculator && (a.calculator === "allowed" ? "Allowed" : "Not allowed"))}
            {row("Sat in", a.series.join(", "))}
            {row("Weighting", a.weighting)}
            {row(
              "Objectives",
              a.assessmentObjectives?.length ? (
                <ul className="list-disc pl-5">
                  {a.assessmentObjectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              ) : null,
            )}
          </>
        )}
        {row("Assumes", unit.assumes.join(", "))}
      </dl>
      {unit.teachingNotes.length > 0 && (
        <div>
          <h3 className="mb-1 font-semibold">How answers are marked</h3>
          <ul className="list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">
            {unit.teachingNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <VerificationBadge verification={unit.verification} /> {unit.verificationNote}
      </p>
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
              {t.questionCount > 0 && <span>{plural(t.questionCount, "question")}</span>}
              {t.flashcardCount > 0 && <span>{plural(t.flashcardCount, "card")}</span>}
            </span>
            {/* A topic with no label has not been started. */}
            {t.inScope && t.kind !== "option" && t.progress && t.progress.state !== "not_started" && <MasteryChip state={t.progress.state} />}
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
        <p className="text-sm text-slate-600 dark:text-slate-400">For example a topic copied from your own copy of the specification. Topics you add are marked as yours.</p>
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
