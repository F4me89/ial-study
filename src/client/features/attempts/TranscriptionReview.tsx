import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import clsx from "clsx";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import type { Transcription } from "../../lib/types";
import { AiLabel } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { Button, ErrorNote, IconButton, Input, Textarea } from "../../components/ui";

interface Line {
  part: string;
  text: string;
  confidence: "high" | "medium" | "low";
  note?: string;
}

/**
 * Shows what the AI read from the handwriting and lets the student correct it. Lines the AI was
 * unsure of are marked, and its questions must be answered. Nothing is guessed: what is confirmed
 * here is exactly what gets marked. The handwriting itself is never changed.
 */
export function TranscriptionReview({
  attemptId,
  transcription,
  confirmed,
  confirmLabel = "This is what I wrote",
  onConfirmed,
}: {
  attemptId: string;
  transcription: Transcription;
  confirmed: boolean;
  confirmLabel?: string;
  onConfirmed: () => void;
}) {
  const [editing, setEditing] = useState(!confirmed);
  const [lines, setLines] = useState<Line[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setLines(transcription.lines.map((l) => ({ ...l })));
    setAnswers(Object.fromEntries(transcription.unclear.map((u) => [u.location, u.reading])));
    setEditing(!confirmed);
  }, [transcription, confirmed]);

  const save = useMutation({
    mutationFn: () =>
      api.post(`/api/attempts/${attemptId}/transcription`, {
        lines: lines.filter((l) => l.text.trim() || l.part.trim()).map((l) => ({ part: l.part.trim(), text: l.text })),
        answers: Object.entries(answers).map(([location, answer]) => ({ location, answer })),
      }),
    onSuccess: () => {
      setEditing(false);
      onConfirmed();
    },
  });

  const unsure = transcription.lines.filter((l) => l.confidence !== "high").length;

  if (!editing) {
    return (
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Confirmed by you</span>
          <span className="flex-1" />
          <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
            Correct it
          </Button>
        </div>
        <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
          {transcription.lines.map((l, i) => (
            <div key={i} className="flex gap-2">
              {l.part && <span className="w-10 shrink-0 font-semibold">{l.part}</span>}
              <div className="min-w-0 flex-1">
                <Markdown inline>{l.text || " "}</Markdown>
              </div>
            </div>
          ))}
        </div>
        {transcription.diagrams.length > 0 && <p className="mt-2 text-xs text-slate-500">Diagrams seen: {transcription.diagrams.join("; ")}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <AiLabel model={transcription.model} what="Read by AI" />
        <span className="text-xs text-slate-500">
          Overall confidence: {transcription.overallConfidence}
          {unsure > 0 && `, ${unsure} line${unsure === 1 ? "" : "s"} to check`}
        </span>
      </div>
      <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
        Compare this with your handwriting and correct anything that is wrong. Marking uses exactly what you confirm here. Your handwriting is kept as you wrote it. Write maths as LaTeX, for example <code>{"\\frac{1}{2}x^2"}</code>.
      </p>

      {transcription.unclear.length > 0 && (
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/40">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
            <AlertTriangle className="size-4" /> The AI could not read these with confidence
          </h3>
          <ul className="mt-2 space-y-3">
            {transcription.unclear.map((u) => (
              <li key={u.location} className="text-sm">
                <p>
                  <span className="font-medium">{u.location}:</span> {u.question}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Its best reading: "{u.reading}"</p>
                <Input className="mt-1" aria-label={`What you wrote at ${u.location}`} value={answers[u.location] ?? ""} onChange={(e) => setAnswers({ ...answers, [u.location]: e.target.value })} />
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-amber-900/80 dark:text-amber-200/80">Also correct the matching line below, so the transcription says what you wrote.</p>
        </div>
      )}

      <ol className="space-y-2">
        {lines.map((l, i) => (
          <li
            key={i}
            className={clsx(
              "flex items-start gap-2 rounded-xl p-2",
              l.confidence === "low" && "bg-rose-50 ring-1 ring-rose-200 dark:bg-rose-950/40 dark:ring-rose-900",
              l.confidence === "medium" && "bg-amber-50 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-900",
            )}
          >
            <Input aria-label={`Part for line ${i + 1}`} value={l.part} placeholder="(a)" className="w-16 shrink-0" onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, part: e.target.value } : x)))} />
            <div className="min-w-0 flex-1">
              <Textarea aria-label={`Line ${i + 1}`} rows={Math.min(6, Math.max(1, Math.ceil(l.text.length / 70)))} value={l.text} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, text: e.target.value, confidence: "high" } : x)))} />
              {l.confidence !== "high" && l.note && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{l.note}</p>}
              {l.text.includes("\\") || l.text.includes("$") ? (
                <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  <Markdown inline>{l.text.includes("$") ? l.text : `$${l.text}$`}</Markdown>
                </div>
              ) : null}
            </div>
            <IconButton label="Remove line" onClick={() => setLines(lines.filter((_, j) => j !== i))}>
              <Trash2 className="size-4" />
            </IconButton>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="ghost" icon={<Plus className="size-4" />} onClick={() => setLines([...lines, { part: lines.at(-1)?.part ?? "", text: "", confidence: "high" }])}>
          Add a line
        </Button>
        <span className="flex-1" />
        {confirmed && (
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        )}
        <Button variant="primary" loading={save.isPending} disabled={!lines.some((l) => l.text.trim())} onClick={() => save.mutate()}>
          {confirmLabel}
        </Button>
      </div>
      <ErrorNote error={save.error} className="mt-2" />
    </div>
  );
}
