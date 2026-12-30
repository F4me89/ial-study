import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardCheck, Eye, EyeOff, MessageCircleQuestion, PenLine, RefreshCw, ScanText, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import { useAiReady, useRefreshStudyData, useUnitLookup } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { answerMark, duration, fmtDateTime, marks, plural, usd } from "../../lib/format";
import type { AttemptDetail } from "../../lib/types";
import { MISTAKE_LABELS, WORKSPACE_MODE_LABELS, type MistakeCategory, type SelfMark, type WorkspaceMode } from "@shared/constants";
import { SourceBadge, UnitTag } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { Button, Card, ConfirmButton, ErrorNote, LinkButton, Modal, Notice, PageHeader, PageLoading } from "../../components/ui";
import { ExaminerTips } from "../questions/ExaminerTips";
import { TranscriptionReview } from "./TranscriptionReview";
import { Feedback } from "./Feedback";
import { BOOKLET_WORDS, capital, sourceOf } from "../booklets/kinds";
import { Result, SelfMarkButtons } from "../booklets/MarkPanel";
import { StoredImage } from "../../components/StoredImage";
import { LOCAL } from "../../lib/mode";

export function AttemptPage() {
  const { attemptId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const refresh = useRefreshStudyData();
  const ai = useAiReady();
  const units = useUnitLookup();
  const { askTutor } = useUi();
  const [zoomed, setZoomed] = useState<string | null>(null);
  const q = useQuery({
    queryKey: ["attempt", attemptId],
    queryFn: () => api.get<AttemptDetail>(`/api/attempts/${attemptId}`),
    // Another tab or the submission page may be reading the handwriting: check again while it runs.
    refetchInterval: (query) => (query.state.data?.reading ? 4000 : false),
  });
  const a = q.data?.attempt;
  const question = q.data?.question;
  useScreenContext({
    screen: question ? `Marked answer review: ${question.title}${a?.status === "marked" ? ` (${answerMark(a)})` : ""}` : "Answer",
    unitId: question?.unitId ?? null,
    topicId: question?.topicId ?? null,
    questionId: question?.id ?? null,
    attemptId,
  });

  /** Done when this page shows the new state, so a step that has finished never looks undone for a moment. */
  const invalidate = () => {
    refresh();
    return qc.invalidateQueries({ queryKey: ["attempt", attemptId] });
  };
  const transcribe = useMutation({ mutationFn: () => api.post(`/api/attempts/${attemptId}/transcribe`), onSettled: invalidate });
  const self = useMutation({ mutationFn: (m: SelfMark) => api.post(`/api/attempts/${attemptId}/self-mark`, { mark: m }), onSuccess: invalidate });
  const [showSolution, setShowSolution] = useState(false);
  const mark = useMutation({ mutationFn: (stronger: boolean) => api.post(`/api/attempts/${attemptId}/mark`, { stronger }), onSettled: invalidate });
  const del = useMutation({
    mutationFn: () => api.del(`/api/attempts/${attemptId}`),
    onSuccess: () => {
      refresh();
      navigate(question ? `/questions/${question.id}` : "/progress/history");
    },
  });

  const handwritten = Boolean(a?.imageFileIds.length);
  const reading = transcribe.isPending || Boolean(q.data?.reading);
  /** Handwriting the AI has not read: "pending" from the workspace, "none" from a booklet or after a reading that failed. */
  const unread = handwritten && !reading && (a?.transcriptionStatus === "none" || a?.transcriptionStatus === "pending");
  const canMark = a?.transcriptionStatus === "confirmed" || (a?.transcriptionStatus === "none" && Boolean(a.typedAnswer));

  // Opened with "mark it": handwriting is read at once, for the student to check. A typed answer is marked at once.
  const started = useRef(false);
  useEffect(() => {
    if (!a || ai.loading || started.current || params.get("mark") !== "1") return;
    started.current = true;
    setParams({}, { replace: true });
    if (!ai.ready || a.status !== "submitted") return;
    if (unread) transcribe.mutate();
    else if (canMark) mark.mutate(false);
  }, [a, ai.loading, ai.ready, params, setParams, unread, canMark, transcribe, mark]);

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data || !a || !question) return <ErrorNote className="m-6" error={q.error} />;
  const { marking, earlierMarkings, costUsd, mistakes, booklet, document } = q.data;
  const openPaper = document && document.status === "in_progress" && document.kind !== "booklet" ? document : null;
  /** Where this question is answered again. */
  const answerAgain = booklet ? (a.documentId ? `/workspace/${a.documentId}?q=${question.id}` : `/booklets/${booklet}`) : `/questions/${question.id}`;
  const solutionImages = question.layout?.solutionImages ?? [];
  const words = BOOKLET_WORDS[sourceOf(question)];
  const unit = units.get(question.unitId);
  /** Confirming the reading goes straight on to marking, unless there is a marking already. */
  const markNext = ai.ready && a.transcriptionStatus === "needs_review" && !marking;
  const strong = ai.status?.strongModel ?? "";
  const examConditions = a.mode === "timed" || a.mode === "independent";

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        back={{ to: `/questions/${question.id}`, label: "Question" }}
        title={question.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            {unit && <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />}
            <SourceBadge source={question.source} />
            {question.marks > 0 && <span>{plural(question.marks, "mark")}</span>}
            <span>· {WORKSPACE_MODE_LABELS[a.mode as WorkspaceMode] ?? a.mode}</span>
            {a.submittedAt && <span>· submitted {fmtDateTime(a.submittedAt)}</span>}
            {a.timeSpentSec ? <span>· {duration(a.timeSpentSec)}</span> : null}
          </span>
        }
        actions={
          <>
            {openPaper && (
              <LinkButton to={`/workspace/${openPaper.id}`} icon={<PenLine className="size-4" />}>
                Continue {openPaper.kind === "paper" ? "the paper" : "your work"}
              </LinkButton>
            )}
            <Button
              icon={<MessageCircleQuestion className="size-4" />}
              onClick={() =>
                askTutor(
                  { attemptId, questionId: question.id, unitId: question.unitId, topicId: question.topicId },
                  { title: `My answer: ${question.title}`, prompt: marking ? "Go through my marked answer with me. Start with where I lost marks." : "Help me check my answer before it is marked, without telling me the answer." },
                )
              }
            >
              Discuss with the tutor
            </Button>
            {a.status !== "marked" && (
              <ConfirmButton size="md" icon={<Trash2 className="size-4" />} confirmLabel="Delete this answer" onConfirm={() => del.mutate()}>
                Delete
              </ConfirmButton>
            )}
          </>
        }
      />
      <ErrorNote error={del.error} className="mb-3" />

      {examConditions && (a.hintsUsed > 0 || a.tutorAssisted) && (
        <Notice tone="warning" className="mb-4">
          This answer was written under exam conditions with help from the tutor ({plural(a.hintsUsed, "message")}). The result does not count as an exam-conditions result for mastery.
        </Notice>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Your answer">
          {handwritten && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {a.imageFileIds.map((id, i) => (
                  <button key={id} type="button" onClick={() => setZoomed(id)} className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700">
                    <StoredImage fileId={id} alt={`Page ${i + 1} of your handwritten answer`} className="w-full" />
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Your handwriting, as submitted. It is never changed.
                {a.documentId && (
                  <>
                    {" "}
                    <Link to={booklet ? answerAgain : `/workspace/${a.documentId}`} className="underline">
                      {booklet ? `Open the ${words.noun}` : "Open the workspace"}
                    </Link>
                  </>
                )}
              </p>
            </>
          )}
          {a.typedAnswer && (
            <div className={handwritten ? "mt-4" : undefined}>
              {handwritten && <h3 className="mb-1 text-sm font-semibold">Typed</h3>}
              <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
                <Markdown>{a.typedAnswer}</Markdown>
              </div>
            </div>
          )}
          {!handwritten && !a.typedAnswer && <p className="text-sm text-slate-600 dark:text-slate-400">You marked this without writing in the app.</p>}
        </Card>

        {handwritten && !(booklet && a.selfMark && a.transcriptionStatus === "none") && (
          <Card title="What the AI read">
            {unread && (
              <>
                <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">Before marking, the AI reads your handwriting and shows you what it read. You correct anything that is wrong. Only what you confirm is marked.</p>
                <Button variant="primary" icon={<ScanText className="size-4" />} loading={transcribe.isPending} disabled={!ai.ready} onClick={() => transcribe.mutate()}>
                  Read my handwriting
                </Button>
                {!ai.ready && <p className="mt-2 text-xs text-slate-500">AI is not configured. Your answer is saved and can be read once an API key is set.</p>}
              </>
            )}
            {reading && (
              <p className="animate-pulse-soft text-sm text-slate-600 dark:text-slate-400" role="status">
                Reading your handwriting. This takes up to a minute.
              </p>
            )}
            {!reading && (a.transcriptionStatus === "needs_review" || a.transcriptionStatus === "confirmed") && a.transcription && (
              <TranscriptionReview
                attemptId={attemptId}
                transcription={a.transcription}
                confirmed={a.transcriptionStatus === "confirmed"}
                confirmLabel={markNext ? "This is what I wrote. Mark it" : undefined}
                onConfirmed={() => (markNext ? mark.mutate(false) : void invalidate())}
              />
            )}
            {a.error && !transcribe.isPending && !mark.isPending && <p className="mt-3 text-sm text-rose-700 dark:text-rose-300">The last step failed: {a.error}</p>}
            <ErrorNote error={transcribe.error} className="mt-2" />
          </Card>
        )}
      </div>

      {solutionImages.length > 0 && (
        <Card title={capital(words.solution)} className="mt-5">
          <Button icon={showSolution ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowSolution((v) => !v)}>
            {showSolution ? words.showSolution.replace("Show", "Hide") : words.showSolution}
          </Button>
          {showSolution && (
            <div className="mt-3 max-w-3xl space-y-3">
              {solutionImages.map((id, i) => (
                <StoredImage key={id} fileId={id} alt={`${capital(words.solution)}, part ${i + 1}`} className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700" />
              ))}
            </div>
          )}
        </Card>
      )}

      {booklet && (
        <Card title="Your own mark" className="mt-5">
          <SelfMarkButtons value={a.selfMark} disabled={self.isPending} onPick={(m) => self.mutate(m)} />
          {a.status === "marked" && (
            <div className="mt-3">
              <Result attempt={a} estimated={question.source === "madasmaths"} />
            </div>
          )}
          <ErrorNote error={self.error} className="mt-2" />
        </Card>
      )}

      <Card title={booklet ? "AI marking" : "Marking"} className="mt-5">
        {booklet && !marking && !handwritten && !a.typedAnswer ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">There is no writing or typed answer here for the AI to read.</p>
        ) : !marking ? (
          <>
            {a.transcriptionStatus === "needs_review" && <p className="mb-3 text-sm text-amber-800 dark:text-amber-300">Check what the AI read from your handwriting first. Marking uses what you confirm.</p>}
            {booklet && a.transcriptionStatus === "none" && handwritten && a.selfMark && (
              <Button variant="primary" icon={<ScanText className="size-4" />} loading={transcribe.isPending} disabled={!ai.ready} onClick={() => transcribe.mutate()}>
                Read my handwriting
              </Button>
            )}
            {(canMark || !(booklet && a.selfMark)) && <Button variant="primary" icon={<ClipboardCheck className="size-4" />} loading={mark.isPending} disabled={!ai.ready || !canMark} onClick={() => mark.mutate(false)}>
              Mark my answer
            </Button>}
            {mark.isPending && <p className="mt-2 text-sm text-slate-500">Marking against {booklet ? words.solution : "the mark scheme"}. This can take a minute.</p>}
            {!ai.ready && <p className="mt-2 text-xs text-slate-500">AI marking needs an Anthropic API key{LOCAL ? ", which you add in Settings" : " on the server"}. You can still {booklet ? "mark it yourself" : "compare your answer with the mark scheme on the question page"}.</p>}
          </>
        ) : (
          <>
            <Feedback marking={marking} questionId={question.id} />
            {earlierMarkings.length > 0 && (
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                Marked before:{" "}
                {earlierMarkings.map((m) => `${marks(m.marksAwarded, m.marksAvailable)} by ${m.model}, ${fmtDateTime(m.createdAt)}`).join("; ")}.
              </p>
            )}
            {(q.data.canWriteTips || q.data.examinerTips) && (
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <ExaminerTips questionId={question.id} tips={q.data.examinerTips} />
              </div>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <ConfirmButton
                size="md"
                variant="ghost"
                icon={<RefreshCw className="size-4" />}
                confirmLabel={`Re-mark with ${strong} (costs more)`}
                loading={mark.isPending && mark.variables === true}
                disabled={!ai.ready || !canMark || mark.isPending}
                onConfirm={() => mark.mutate(true)}
              >
                Re-mark
              </ConfirmButton>
              <Button variant="ghost" icon={<PenLine className="size-4" />} onClick={() => navigate(answerAgain)}>
                Try the question again
              </Button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Re-mark asks the stronger model, {strong}, to mark this answer from the start. This marking is kept.
              {costUsd !== null && ` The AI has cost ${usd(costUsd)} for this answer so far.`}
            </p>
            {mark.isPending && <p className="mt-2 text-sm text-slate-500">Marking again. This can take a minute or two.</p>}
          </>
        )}
        <ErrorNote error={mark.error} className="mt-3" />
      </Card>

      {mistakes.length > 0 && (
        <Card title="Mistakes recorded" className="mt-5">
          <ul className="space-y-2">
            {mistakes.map((m) => (
              <li key={m.id} className="text-sm">
                <span className="font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">{MISTAKE_LABELS[m.category as MistakeCategory] ?? m.category}</span>
                {m.marksLost > 0 && <span className="text-slate-500"> · {plural(m.marksLost, "mark")}</span>}
                {m.resolved && <span className="text-emerald-700"> · resolved</span>}
                <p>{m.description}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            These feed your weak topics and the tutor's picture of your difficulties. Resolve them on the{" "}
            <Link to={`/progress?unit=${question.unitId}#mistakes`} className="underline">
              Progress
            </Link>{" "}
            page once you understand them.
          </p>
        </Card>
      )}

      <Modal open={zoomed !== null} onClose={() => setZoomed(null)} title="Your handwriting" wide>
        {zoomed && (
          <div className="pdf-scroll max-h-[75vh] overflow-auto">
            <StoredImage fileId={zoomed} alt="Your handwritten answer" className="w-full" />
          </div>
        )}
      </Modal>
    </div>
  );
}
