import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type { AttemptDetail, AttemptListItem } from "../../lib/types";
import { Button, Card, ErrorNote, PageLoading } from "../../components/ui";
import { StoredImage } from "../../components/StoredImage";
import { TranscriptionReview } from "./TranscriptionReview";

/**
 * The answers of one paper whose reading still has to be checked, one at a time. Confirming one
 * sends it off to be marked and brings up the next straight away.
 */
export function ReviewQueue({ items, onConfirmed }: { items: AttemptListItem[]; onConfirmed: (attemptId: string) => void }) {
  const [later, setLater] = useState<string[]>([]);
  // Answers put off go to the back of the queue, in the order they were put off.
  const queue = [...items.filter((a) => !later.includes(a.id)), ...later.flatMap((id) => items.filter((a) => a.id === id))];
  const current = queue[0];
  const q = useQuery({ queryKey: ["attempt", current?.id], queryFn: () => api.get<AttemptDetail>(`/api/attempts/${current!.id}`), enabled: Boolean(current) });
  if (!current) return null;
  const a = q.data?.attempt;
  return (
    <Card
      title={`Check what the AI read: ${current.title}`}
      className="mb-5"
      actions={
        <span className="flex items-center gap-2 text-sm text-slate-500">
          {queue.length} to check
          {queue.length > 1 && (
            <Button size="sm" variant="ghost" onClick={() => setLater([...later.filter((id) => id !== current.id), current.id])}>
              Do this one later
            </Button>
          )}
        </span>
      }
    >
      {!a ? (
        q.error ? <ErrorNote error={q.error} /> : <PageLoading />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            {a.imageFileIds.map((id, i) => (
              <StoredImage key={id} fileId={id} alt={`Your handwriting, page ${i + 1}`} className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700" />
            ))}
          </div>
          {a.transcription ? (
            <TranscriptionReview key={a.id} attemptId={a.id} transcription={a.transcription} confirmed={false} confirmLabel="This is what I wrote. Mark it" onConfirmed={() => onConfirmed(a.id)} />
          ) : (
            <p className="text-sm text-slate-500">Nothing was read from this answer.</p>
          )}
        </div>
      )}
    </Card>
  );
}
