import { useState } from "react";
import { openApiFile } from "../../lib/download";
import { Link, useLocation, useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ChevronRight, Download, Loader2, PenLine, RotateCcw } from "lucide-react";
import { api, errorMessage, qs } from "../../lib/api";
import { useAiReady, useRefreshStudyData } from "../../lib/queries";
import { useScreenContext } from "../../lib/store";
import { marks, pct, plural } from "../../lib/format";
import type { AttemptListItem, DocumentBundle } from "../../lib/types";
import { WORKSPACE_MODE_LABELS, type WorkspaceMode } from "@shared/constants";
import { ReviewQueue } from "./ReviewQueue";
import { useReopen } from "../papers/YourWork";
import { ScorePill } from "../../components/badges";
import { Button, Card, EmptyState, ErrorNote, LinkButton, Notice, PageHeader, PageLoading } from "../../components/ui";

type Step = { id: string; state: "reading" | "check" | "marking" | "done" | "failed"; message?: string };

/** After submitting a workspace: the AI reads the handwriting, the student checks each reading, and what is confirmed is marked. */
export function SubmissionPage() {
  const { documentId = "" } = useParams();
  const location = useLocation();
  const qc = useQueryClient();
  const refresh = useRefreshStudyData();
  const ai = useAiReady();
  const [steps, setSteps] = useState<Record<string, Step>>({});
  const [running, setRunning] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<unknown>(null);
  const reopen = useReopen();
  const submitted = location.state as { examConditionsKept?: boolean } | null;

  const doc = useQuery({ queryKey: ["document", documentId], queryFn: () => api.get<DocumentBundle>(`/api/documents/${documentId}`) });
  const list = useQuery({
    queryKey: ["attempts", "document", documentId],
    queryFn: () => api.get<AttemptListItem[]>(`/api/attempts${qs({ documentId, limit: 100 })}`),
    enabled: Boolean(documentId),
  });
  useScreenContext({ screen: doc.data ? `Submitted work: ${doc.data.document.title}` : "Submitted work", documentId, unitId: doc.data?.document.unitId ?? doc.data?.questions[0]?.unitId ?? null });

  const order = doc.data?.document.questionIds ?? [];
  // Newest first within a question. The latest answer to a question counts, earlier ones are kept for the record.
  const attempts = [...(list.data ?? [])].sort((a, b) => order.indexOf(a.questionId) - order.indexOf(b.questionId) || Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const latest = new Set(attempts.filter((a, i) => attempts.findIndex((x) => x.questionId === a.questionId) === i).map((a) => a.id));
  const answered = latest.size;
  const outstanding = attempts.filter((a) => a.status !== "marked" && latest.has(a.id));
  const toCheck = outstanding.filter((a) => a.transcriptionStatus === "needs_review" && steps[a.id]?.state !== "marking");
  /** Not read yet, or typed or confirmed but not marked. */
  const toRead = outstanding.filter((a) => a.transcriptionStatus !== "needs_review" && steps[a.id]?.state !== "marking");
  const marked = attempts.filter((a) => a.status === "marked" && latest.has(a.id));
  const exportPdf = async () => {
    setExporting(true);
    setExportError(null);
    await openApiFile(`/api/documents/${documentId}/export.pdf?feedback=${marked.length ? "1" : "0"}`, "answers.pdf").catch(setExportError);
    setExporting(false);
  };
  const total = marked.reduce((s, a) => s + (a.marksAwarded ?? 0), 0);
  const available = marked.reduce((s, a) => s + (a.marksAvailable ?? 0), 0);

  const set = (step: Step) => setSteps((prev) => ({ ...prev, [step.id]: step }));
  const reload = () => qc.invalidateQueries({ queryKey: ["attempts", "document", documentId] });

  async function mark(id: string) {
    set({ id, state: "marking" });
    try {
      await api.post(`/api/attempts/${id}/mark`);
      set({ id, state: "done" });
    } catch (err) {
      set({ id, state: "failed", message: errorMessage(err) });
    }
    void qc.invalidateQueries({ queryKey: ["attempt", id] });
    await reload();
    refresh();
  }

  /** Reads all the handwriting. Each answer then waits for the student to check it. Typed answers are marked at once. */
  async function readAll() {
    setRunning(true);
    for (const a of outstanding) {
      if (a.transcriptionStatus === "needs_review") continue;
      // Handwriting that is not read yet is "pending", or "none" after a reading that failed.
      if (a.transcriptionStatus === "confirmed" || (a.transcriptionStatus === "none" && !a.handwritten)) {
        await mark(a.id);
        continue;
      }
      set({ id: a.id, state: "reading" });
      try {
        await api.post(`/api/attempts/${a.id}/transcribe`);
        set({ id: a.id, state: "check" });
      } catch (err) {
        set({ id: a.id, state: "failed", message: errorMessage(err) });
      }
      await reload();
    }
    setRunning(false);
  }

  if (doc.isLoading || list.isLoading) return <PageLoading />;
  if (doc.error || list.error || !doc.data) return <ErrorNote className="m-6" error={doc.error ?? list.error} />;
  const d = doc.data.document;
  const open = d.status === "in_progress";

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <PageHeader
        back={d.resourceId ? { to: `/papers/${d.resourceId}`, label: "Paper" } : { to: "/progress/history", label: "History" }}
        title={d.title}
        subtitle={`${WORKSPACE_MODE_LABELS[d.mode as WorkspaceMode] ?? d.mode} · ${answered} of ${plural(order.length, "question")} submitted`}
        actions={
          <>
            <LinkButton to={`/workspace/${documentId}`} variant={open ? "primary" : "secondary"} icon={<PenLine className="size-4" />}>
              {open ? "Continue" : "View your pages"}
            </LinkButton>
            {!open && (
              <Button icon={<RotateCcw className="size-4" />} loading={reopen.isPending} onClick={() => reopen.mutate(documentId)}>
                Reopen
              </Button>
            )}
            <Button icon={<Download className="size-4" />} loading={exporting} onClick={() => void exportPdf()}>
              Export as PDF
            </Button>
          </>
        }
      />

      <ErrorNote error={exportError ?? reopen.error} className="mb-4" />
      {submitted?.examConditionsKept && <Notice tone="success" className="mb-4">Submitted under exam conditions, with no help from the tutor.</Notice>}

      {marked.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="text-xs text-slate-500">AI-marked so far</div>
            <div className="text-2xl font-semibold tabular-nums">
              {total}/{available}
            </div>
          </div>
          {available > 0 && <ScorePill score={total / available} />}
          <span className="text-sm text-slate-500">
            {plural(marked.length, "answer")} of {answered} marked{available > 0 ? `, ${pct(total / available)}` : ""}. AI-generated marks, not official results.
          </span>
        </div>
      )}

      {(toRead.length > 0 || running) && (
        <Card className="mb-5">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {plural(outstanding.length, "answer")} still to mark. The AI reads your handwriting first. You check what it read, one answer at a time, and each one is marked when you confirm it.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant={toCheck.length ? "secondary" : "primary"} loading={running} disabled={!ai.ready} onClick={() => void readAll()}>
              Read my answers
            </Button>
            {!ai.ready && <span className="text-xs text-slate-500">AI is not configured: your answers are saved and can be marked once an API key is set.</span>}
          </div>
        </Card>
      )}

      {ai.ready && <ReviewQueue items={toCheck} onConfirmed={(id) => void mark(id)} />}

      {attempts.length === 0 && <EmptyState title="No answers submitted yet">{open ? "Submit a question from your pages and it appears here." : "You finished without submitting an answer. Reopen it to carry on."}</EmptyState>}
      {attempts.length > 0 && <Card padded={false}>
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {attempts.map((a, i) => {
            const step = steps[a.id];
            return (
              <li key={a.id}>
                <Link to={`/attempts/${a.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <span className="w-6 text-sm tabular-nums text-slate-400">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                      {a.title}
                      {!latest.has(a.id) && <span className="font-normal text-slate-500"> · earlier answer</span>}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {step?.state === "reading" && "Reading your handwriting…"}
                      {step?.state === "marking" && "Marking…"}
                      {step?.state === "failed" && <span className="text-rose-700 dark:text-rose-300">Failed: {step.message}</span>}
                      {(!step || step.state === "check") && a.status !== "marked" && (a.transcriptionStatus === "needs_review" ? <span className="text-amber-700 dark:text-amber-400">Check what the AI read</span> : a.error ? `Last step failed: ${a.error}` : "Not marked yet")}
                      {a.status === "marked" && step?.state !== "marking" && "AI-marked"}
                    </span>
                  </span>
                  {(step?.state === "reading" || step?.state === "marking") && <Loader2 className="size-4 animate-spin text-indigo-600" aria-hidden />}
                  {a.status === "marked" && (
                    <>
                      <span className="text-sm tabular-nums">{marks(a.marksAwarded, a.marksAvailable)}</span>
                      <ScorePill score={a.score} />
                      <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />
                    </>
                  )}
                  <ChevronRight className="size-4 text-slate-400" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>}
    </div>
  );
}
