import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { api } from "../../lib/api";
import { useAiReady, useStudyUnits } from "../../lib/queries";
import type { Question } from "../../lib/types";
import { TopicPicker } from "../../components/pickers";
import { AiLabel } from "../../components/badges";
import { Button, ErrorNote, Field, Input, Modal, Notice, Select, Textarea } from "../../components/ui";

/** Asks Claude for original practice questions. They are saved to the bank, labelled AI-generated. */
export function GenerateDialog({ open, onClose, unitId: initialUnit, topicIds: initialTopics }: { open: boolean; onClose: () => void; unitId?: string; topicIds?: string[] }) {
  const qc = useQueryClient();
  const { ready, status } = useAiReady();
  const { units } = useStudyUnits();
  const [unitId, setUnitId] = useState("");
  const [topicIds, setTopicIds] = useState<string[]>([]);
  const [count, setCount] = useState(3);
  const [difficulty, setDifficulty] = useState<string>("");
  const [style, setStyle] = useState("");

  useEffect(() => {
    if (!open) return;
    setUnitId(initialUnit ?? "");
    setTopicIds(initialTopics ?? []);
  }, [open, initialUnit, initialTopics]);

  const gen = useMutation({
    mutationFn: () => api.post<{ questions: Question[] }>("/api/questions/generate", { unitId, topicIds, count, difficulty: difficulty ? Number(difficulty) : null, style: style.trim() || null }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["questions"] });
      void qc.invalidateQueries({ queryKey: ["unit", unitId] });
      void qc.invalidateQueries({ queryKey: ["topic"] });
    },
  });

  return (
    <Modal
      open={open}
      onClose={() => {
        gen.reset();
        onClose();
      }}
      title="Generate practice questions"
      wide
      footer={
        gen.data ? (
          <Button
            variant="primary"
            onClick={() => {
              gen.reset();
              onClose();
            }}
          >
            Done
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" icon={<Sparkles className="size-4" />} loading={gen.isPending} disabled={!ready || !unitId} onClick={() => gen.mutate()}>
              Generate
            </Button>
          </>
        )
      }
    >
      {gen.data ? (
        <div className="space-y-3">
          <Notice tone="success">
            Added {gen.data.questions.length} question{gen.data.questions.length === 1 ? "" : "s"} to the bank.
          </Notice>
          <ul className="space-y-2">
            {gen.data.questions.map((q) => (
              <li key={q.id} className="flex items-center gap-2">
                <AiLabel />
                <Link to={`/questions/${q.id}`} className="text-sm font-medium text-indigo-700 underline dark:text-indigo-300">
                  {q.title}
                </Link>
                <span className="text-xs text-slate-500">{q.marks} marks</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="space-y-3">
          <Notice tone="ai">Claude writes original questions in the style of the unit's papers, with an AI-written mark scheme and solution. They are labelled AI-generated everywhere and are never presented as Pearson questions.</Notice>
          {!ready && <Notice tone="warning">{status?.message}</Notice>}
          <Field label="Unit">
            {(id) => (
              <Select id={id} value={unitId} onChange={(e) => (setUnitId(e.target.value), setTopicIds([]))}>
                <option value="">Choose…</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortCode} {u.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          {unitId && (
            <Field label="Topics (none ticked means any topic in the unit)">
              {() => <TopicPicker unitIds={[unitId]} selected={topicIds} onChange={setTopicIds} />}
            </Field>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="How many">{(id) => <Input id={id} type="number" min={1} max={8} value={count} onChange={(e) => setCount(Math.max(1, Math.min(8, Number(e.target.value) || 1)))} />}</Field>
            <Field label="Difficulty">
              {(id) => (
                <Select id={id} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  <option value="">A range</option>
                  <option value="1">1 · routine</option>
                  <option value="2">2</option>
                  <option value="3">3 · typical exam question</option>
                  <option value="4">4</option>
                  <option value="5">5 · hardest exam standard</option>
                </Select>
              )}
            </Field>
          </div>
          <Field label="Anything specific (optional)" hint="For example: only 'show that' questions, or an essay question on causes.">
            {(id) => <Textarea id={id} rows={2} value={style} onChange={(e) => setStyle(e.target.value)} />}
          </Field>
          <ErrorNote error={gen.error} />
        </div>
      )}
    </Modal>
  );
}
