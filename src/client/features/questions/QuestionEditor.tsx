import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useStudyUnits } from "../../lib/queries";
import type { Question, UnitDetail } from "../../lib/types";
import { Markdown } from "../../components/Markdown";
import { Button, ErrorNote, Field, Input, Modal, Select, Textarea, Toggle } from "../../components/ui";

/** Topic options for one unit, indented by depth. */
export function TopicSelect({ unitId, value, onChange, id, allowNone = true }: { unitId: string; value: string | null; onChange: (v: string | null) => void; id?: string; allowNone?: boolean }) {
  const q = useQuery({ queryKey: ["unit", unitId], queryFn: () => api.get<UnitDetail>(`/api/units/${unitId}`), enabled: Boolean(unitId) });
  const topics = q.data?.topics.filter((t) => t.inScope) ?? [];
  return (
    <Select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} disabled={!unitId || q.isLoading}>
      {allowNone && <option value="">{q.isLoading ? "Loading topics…" : "No specific topic"}</option>}
      {topics.map((t) => (
        <option key={t.id} value={t.id}>
          {"\u2003".repeat(Math.max(0, t.depth))}
          {t.code} {t.title}
        </option>
      ))}
    </Select>
  );
}

interface Draft {
  unitId: string;
  topicId: string | null;
  title: string;
  marks: number;
  difficulty: number;
  contentMd: string;
  markSchemeMd: string;
  solutionMd: string;
  questionNumber: string;
  pageStart: string;
  pageEnd: string;
  msPageStart: string;
  msPageEnd: string;
}

const toInt = (s: string) => (s.trim() === "" ? null : Number.parseInt(s, 10));

/**
 * Create your own question, or edit an existing one. Official questions keep their source: only
 * the filing (topic, pages, difficulty) and your own notes can change, never the official text.
 */
export function QuestionEditor({ open, onClose, question, unitId: initialUnit, topicId: initialTopic }: { open: boolean; onClose: () => void; question?: Question | null; unitId?: string; topicId?: string | null }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { units } = useStudyUnits();
  const [d, setD] = useState<Draft | null>(null);
  const [preview, setPreview] = useState(false);
  const official = question?.source === "official";
  const fromPdf = Boolean(question?.resourceId);

  useEffect(() => {
    if (!open) return;
    setPreview(false);
    setD({
      unitId: question?.unitId ?? initialUnit ?? units[0]?.id ?? "",
      topicId: question?.topicId ?? initialTopic ?? null,
      title: question?.title ?? "",
      marks: question?.marks ?? 4,
      difficulty: question?.difficulty ?? 3,
      contentMd: question?.contentMd ?? "",
      markSchemeMd: question?.markSchemeMd ?? "",
      solutionMd: question?.solutionMd ?? "",
      questionNumber: question?.questionNumber ?? "",
      pageStart: question?.pageStart?.toString() ?? "",
      pageEnd: question?.pageEnd?.toString() ?? "",
      msPageStart: question?.msPageStart?.toString() ?? "",
      msPageEnd: question?.msPageEnd?.toString() ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, question?.id]);

  const save = useMutation({
    mutationFn: async () => {
      if (!d) throw new Error("Nothing to save.");
      if (!question) {
        return api.post<Question>("/api/questions", {
          unitId: d.unitId,
          topicId: d.topicId,
          title: d.title,
          marks: d.marks,
          difficulty: d.difficulty,
          contentMd: d.contentMd,
          markSchemeMd: d.markSchemeMd || null,
          solutionMd: d.solutionMd || null,
        });
      }
      const patch: Record<string, unknown> = { topicId: d.topicId, title: d.title, difficulty: d.difficulty, marks: d.marks };
      if (fromPdf) {
        Object.assign(patch, { questionNumber: d.questionNumber || null, pageStart: toInt(d.pageStart), pageEnd: toInt(d.pageEnd), msPageStart: toInt(d.msPageStart), msPageEnd: toInt(d.msPageEnd) });
      }
      if (!official) Object.assign(patch, { contentMd: d.contentMd || null, markSchemeMd: d.markSchemeMd || null, solutionMd: d.solutionMd || null });
      return api.patch<Question>(`/api/questions/${question.id}`, patch);
    },
    onSuccess: (saved) => {
      void qc.invalidateQueries({ queryKey: ["questions"] });
      void qc.invalidateQueries({ queryKey: ["question"] });
      void qc.invalidateQueries({ queryKey: ["unit"] });
      void qc.invalidateQueries({ queryKey: ["resource"] });
      onClose();
      if (!question) navigate(`/questions/${saved.id}`);
    },
  });

  if (!d) return null;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD({ ...d, [k]: v });
  const valid = d.unitId && d.title.trim().length >= 2 && d.marks >= 1 && (question ? true : d.contentMd.trim().length > 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={question ? "Edit question" : "Add your own question"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!valid} loading={save.isPending} onClick={() => save.mutate()}>
            {question ? "Save changes" : "Add question"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {official && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">This is an official question from a Pearson past paper. You can change how it is filed, not its wording or its mark scheme.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Unit">
            {(id) => (
              <Select id={id} value={d.unitId} disabled={Boolean(question)} onChange={(e) => setD({ ...d, unitId: e.target.value, topicId: null })}>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortCode} {u.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Topic">{(id) => <TopicSelect id={id} unitId={d.unitId} value={d.topicId} onChange={(v) => set("topicId", v)} />}</Field>
        </div>
        <Field label="Title" hint="A short description, for example: Integration by parts, definite integral.">
          {(id) => <Input id={id} value={d.title} maxLength={300} onChange={(e) => set("title", e.target.value)} />}
        </Field>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="Marks">{(id) => <Input id={id} type="number" min={1} max={200} value={d.marks} onChange={(e) => set("marks", Number(e.target.value) || 1)} />}</Field>
          <Field label="Difficulty (1 to 5)">{(id) => <Input id={id} type="number" min={1} max={5} value={d.difficulty} onChange={(e) => set("difficulty", Math.min(5, Math.max(1, Number(e.target.value) || 3)))} />}</Field>
          {fromPdf && (
            <>
              <Field label="Question number">{(id) => <Input id={id} value={d.questionNumber} maxLength={20} onChange={(e) => set("questionNumber", e.target.value)} />}</Field>
              <div />
              <Field label="Paper pages from">{(id) => <Input id={id} type="number" min={1} value={d.pageStart} onChange={(e) => set("pageStart", e.target.value)} />}</Field>
              <Field label="to">{(id) => <Input id={id} type="number" min={1} value={d.pageEnd} onChange={(e) => set("pageEnd", e.target.value)} />}</Field>
              <Field label="Mark scheme pages from">{(id) => <Input id={id} type="number" min={1} value={d.msPageStart} onChange={(e) => set("msPageStart", e.target.value)} />}</Field>
              <Field label="to">{(id) => <Input id={id} type="number" min={1} value={d.msPageEnd} onChange={(e) => set("msPageEnd", e.target.value)} />}</Field>
            </>
          )}
        </div>
        {!official && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Markdown with LaTeX maths, for example $\int_0^1 x^2\,dx$.</span>
              <Toggle checked={preview} onChange={setPreview} label="Preview" />
            </div>
            {preview ? (
              <div className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                <Markdown>{d.contentMd || "_No question text yet._"}</Markdown>
                {d.markSchemeMd && (
                  <>
                    <h3 className="text-sm font-semibold">Mark scheme</h3>
                    <Markdown>{d.markSchemeMd}</Markdown>
                  </>
                )}
              </div>
            ) : (
              <>
                <Field label="Question">{(id) => <Textarea id={id} rows={7} value={d.contentMd} onChange={(e) => set("contentMd", e.target.value)} />}</Field>
                <Field label="Mark scheme (optional)" hint="Your own scheme. Marking uses it, and says it came from you.">
                  {(id) => <Textarea id={id} rows={5} value={d.markSchemeMd} onChange={(e) => set("markSchemeMd", e.target.value)} />}
                </Field>
                <Field label="Worked solution (optional)">{(id) => <Textarea id={id} rows={4} value={d.solutionMd} onChange={(e) => set("solutionMd", e.target.value)} />}</Field>
              </>
            )}
          </>
        )}
        <ErrorNote error={save.error} />
      </div>
    </Modal>
  );
}
