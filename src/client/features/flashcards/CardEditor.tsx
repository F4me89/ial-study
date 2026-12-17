import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useStudyUnits } from "../../lib/queries";
import type { Flashcard, UnitDetail } from "../../lib/types";
import { Markdown } from "../../components/Markdown";
import { Button, ErrorNote, Field, Modal, Notice, Select, Textarea } from "../../components/ui";

/** Create or edit a flashcard. Fronts are checked for duplicates within the unit. */
export function CardEditor({ open, onClose, card, unitId: initialUnit, topicId: initialTopic, onSaved }: { open: boolean; onClose: () => void; card?: Flashcard | null; unitId?: string; topicId?: string | null; onSaved?: (card: Flashcard) => void }) {
  const qc = useQueryClient();
  const { units } = useStudyUnits();
  const [unitId, setUnitId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [explanation, setExplanation] = useState("");
  const [duplicate, setDuplicate] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setUnitId(card?.unitId ?? initialUnit ?? "");
    setTopicId(card?.topicId ?? initialTopic ?? "");
    setFront(card?.front ?? "");
    setBack(card?.back ?? "");
    setExplanation(card?.explanation ?? "");
    setDuplicate(null);
  }, [open, card, initialUnit, initialTopic]);

  const unit = useQuery({ queryKey: ["unit", unitId], queryFn: () => api.get<UnitDetail>(`/api/units/${unitId}`), enabled: Boolean(unitId) && open });

  const save = useMutation({
    mutationFn: async () => {
      const payload = { front: front.trim(), back: back.trim(), explanation: explanation.trim() || null, topicId: topicId || null };
      if (card) return { status: "updated" as const, card: await api.patch<Flashcard>(`/api/flashcards/${card.id}`, payload) };
      return api.post<{ status: "created"; card: Flashcard } | { status: "duplicate"; existingId: string }>("/api/flashcards", { ...payload, unitId });
    },
    onSuccess: (r) => {
      if (r.status === "duplicate") {
        setDuplicate(r.existingId);
        return;
      }
      void qc.invalidateQueries({ queryKey: ["flashcards"] });
      void qc.invalidateQueries({ queryKey: ["flashcard-stats"] });
      void qc.invalidateQueries({ queryKey: ["topic"] });
      onSaved?.(r.card);
      onClose();
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={card ? "Edit flashcard" : "New flashcard"}
      wide
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={save.isPending} disabled={!unitId || !front.trim() || !back.trim()} onClick={() => save.mutate()}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Unit">
            {(id) => (
              <Select id={id} value={unitId} disabled={Boolean(card)} onChange={(e) => (setUnitId(e.target.value), setTopicId(""))}>
                <option value="">Choose…</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortCode} {u.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Topic">
            {(id) => (
              <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)} disabled={!unitId}>
                <option value="">Whole unit</option>
                {unit.data?.topics
                  .filter((t) => t.inScope && t.kind !== "option")
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {"  ".repeat(t.depth)}
                      {t.code} {t.title}
                    </option>
                  ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label="Front" hint="Markdown. Use $...$ for maths, for example $\int x^2\,dx$.">
          {(id) => <Textarea id={id} rows={3} value={front} onChange={(e) => setFront(e.target.value)} />}
        </Field>
        <Field label="Back">{(id) => <Textarea id={id} rows={3} value={back} onChange={(e) => setBack(e.target.value)} />}</Field>
        <Field label="Explanation (optional)">{(id) => <Textarea id={id} rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />}</Field>
        {(front || back) && (
          <div className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2 dark:bg-slate-800/60">
            <div>
              <div className="mb-1 text-xs font-semibold uppercase text-slate-500">Front preview</div>
              <Markdown>{front}</Markdown>
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold uppercase text-slate-500">Back preview</div>
              <Markdown>{back}</Markdown>
            </div>
          </div>
        )}
        {duplicate && <Notice tone="warning">A card with the same or a very similar front already exists in this unit, so this one was not added.</Notice>}
        <ErrorNote error={save.error} />
      </div>
    </Modal>
  );
}
