import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, BookOpenCheck, Eye, EyeOff, Keyboard, MessageCircleQuestion, Pencil, PenLine } from "lucide-react";
import { api } from "../../lib/api";
import { useAiReady } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { answerMark, fmtDateTime, plural } from "../../lib/format";
import type { DocumentBundle, QuestionDetail } from "../../lib/types";
import { WORKSPACE_MODE_LABELS, WORKSPACE_MODES, type WorkspaceMode } from "@shared/constants";
import { AiLabel, ScorePill, SourceBadge, UnitTag } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { PdfView } from "../../components/PdfView";
import { StoredImage } from "../../components/StoredImage";
import { Button, Card, ErrorNote, Field, Input, LinkButton, Modal, Notice, PageHeader, PageLoading, Segmented, Textarea } from "../../components/ui";
import { BOOKLET_WORDS, sourceOf } from "../booklets/kinds";
import { ExaminerTips } from "./ExaminerTips";
import { QuestionEditor } from "./QuestionEditor";

export function QuestionPage() {
  const { questionId = "" } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const ai = useAiReady();
  const { sessionId, askTutor } = useUi();
  const q = useQuery({ queryKey: ["question", questionId], queryFn: () => api.get<QuestionDetail>(`/api/questions/${questionId}`) });
  // A topic's list links straight to the mark scheme.
  const [search] = useSearchParams();
  const [showScheme, setShowScheme] = useState(search.get("scheme") === "1");
  const [showReport, setShowReport] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [typing, setTyping] = useState(false);
  const [answer, setAnswer] = useState("");
  const [startOpen, setStartOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [startedAt] = useState(() => Date.now());

  useScreenContext({
    screen: q.data ? `Question: ${q.data.question.title} (${q.data.question.marks} marks, ${q.data.question.source})` : "Question",
    unitId: q.data?.unit.id ?? null,
    topicId: q.data?.topic?.id ?? null,
    questionId,
  });

  const submitTyped = useMutation({
    mutationFn: () => api.post<{ id: string }>("/api/attempts", { questionId, typedAnswer: answer, mode: "practice", sessionId, timeSpentSec: Math.round((Date.now() - startedAt) / 1000) }),
    onSuccess: ({ id }) => {
      void qc.invalidateQueries({ queryKey: ["question", questionId] });
      navigate(`/attempts/${id}${ai.ready ? "?mark=1" : ""}`);
    },
  });
  const archive = useMutation({
    mutationFn: (archived: boolean) => api.patch(`/api/questions/${questionId}`, { archived }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["question", questionId] });
      void qc.invalidateQueries({ queryKey: ["questions"] });
    },
  });

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} />;
  const { question, unit, topic, resource, markScheme, examinerReport, sourcePages, attempts } = q.data;
  const official = question.source === "official";
  const generated = question.source === "ai_generated";
  if (resource?.booklet) return <BookletQuestion d={q.data} booklet={resource.booklet} />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        back={topic ? { to: `/topics/${encodeURIComponent(topic.id)}?tab=questions`, label: `${topic.code} ${topic.title}` } : { to: `/questions?unitId=${unit.id}`, label: "Questions" }}
        title={question.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />
            <SourceBadge source={question.source} />
            <span>{plural(question.marks, "mark")}</span>
            <span>· difficulty {question.difficulty}/5</span>
            {topic && (
              <Link to={`/topics/${encodeURIComponent(topic.id)}`} className="underline">
                {topic.code} {topic.title}
              </Link>
            )}
            {question.archived && <span className="font-medium text-amber-700">· archived</span>}
          </span>
        }
        actions={
          <>
            <Button variant="primary" icon={<PenLine className="size-4" />} onClick={() => setStartOpen(true)}>
              Answer by hand
            </Button>
            <Button icon={<Keyboard className="size-4" />} onClick={() => setTyping((v) => !v)}>
              Type an answer
            </Button>
            <Button
              variant="ghost"
              icon={<MessageCircleQuestion className="size-4" />}
              onClick={() => askTutor({ questionId, unitId: unit.id, topicId: topic?.id ?? null }, { title: `Help with: ${question.title}`, prompt: "I am working on this question. Help me get started without giving me the answer." })}
            >
              Ask the tutor
            </Button>
          </>
        }
      />
      <ErrorNote error={archive.error} className="mb-3" />

      {resource && (
        <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">
          From <Link to={`/papers/${resource.id}`} className="underline">{resource.title}</Link>
          {question.questionNumber && `, question ${question.questionNumber}`}
          {question.pageStart && `, page${question.pageEnd && question.pageEnd !== question.pageStart ? `s ${question.pageStart}–${question.pageEnd}` : ` ${question.pageStart}`}`}.
          {resource.fromPearson && official && " The topic was matched to the specification automatically. If it looks wrong, choose Edit to change it."}
        </p>
      )}

      {resource ? (
        <>
          <PdfView fileId={resource.fileId} pageStart={question.pageStart} pageEnd={question.pageEnd} height="70vh" label={official ? "Official question paper" : "Your uploaded paper"} />
          {sourcePages && (
            <PdfView className="mt-3" fileId={resource.fileId} pageStart={sourcePages.start} pageEnd={sourcePages.end} height="70vh" label={sourcePages.name.replace(/^./, (c) => c.toUpperCase())} />
          )}
        </>
      ) : (
        <Card className="mb-4" actions={generated ? <AiLabel model={question.generationModel} what="AI-generated question" /> : undefined}>
          {generated && <p className="mb-3 text-xs text-slate-500">Written by AI in the style of the unit's exam. It is not an official Pearson question.</p>}
          {question.contentMd ? <Markdown>{question.contentMd}</Markdown> : <p className="text-sm text-slate-500">This question has no text.</p>}
        </Card>
      )}

      {typing && (
        <Card title="Your answer" className="mt-4">
          <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">Typing suits essays and short written answers. For working with diagrams or maths, answer by hand in the workspace.</p>
          <Textarea rows={10} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write your answer. LaTeX maths such as $x^2$ is fine." />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button disabled={!answer.trim()} loading={submitTyped.isPending} onClick={() => submitTyped.mutate()}>
              {ai.ready ? "Submit for marking" : "Save answer"}
            </Button>
            {!ai.ready && <span className="text-xs text-slate-500">AI is not configured, so the answer is saved for marking later.</span>}
          </div>
          <ErrorNote error={submitTyped.error} className="mt-2" />
        </Card>
      )}

      <Card title="Mark scheme" className="mt-4">
        {official ? (
          markScheme ? (
            <>
              <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
                The official mark scheme ({markScheme.title}
                {markScheme.pageStart ? `, page${markScheme.pageEnd && markScheme.pageEnd !== markScheme.pageStart ? `s ${markScheme.pageStart}–${markScheme.pageEnd}` : ` ${markScheme.pageStart}`}` : ""}). Look at it after you have answered.
              </p>
              <Button icon={showScheme ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowScheme((v) => !v)}>
                {showScheme ? "Hide the mark scheme" : "View the official mark scheme"}
              </Button>
              {showScheme && <PdfView className="mt-3" fileId={markScheme.fileId} pageStart={markScheme.pageStart} pageEnd={markScheme.pageEnd} height="65vh" label="Official mark scheme" />}
              {examinerReport && (
                <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
                    Pearson's examiner report says what candidates did well and where they lost marks
                    {examinerReport.pageStart
                      ? ` (page${examinerReport.pageEnd && examinerReport.pageEnd !== examinerReport.pageStart ? `s ${examinerReport.pageStart}–${examinerReport.pageEnd}` : ` ${examinerReport.pageStart}`} cover this question)`
                      : ""}
                    .
                  </p>
                  <Button icon={showReport ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowReport((v) => !v)}>
                    {showReport ? "Hide the examiner report" : "View the examiner report"}
                  </Button>
                  {showReport && <PdfView className="mt-3" fileId={examinerReport.fileId} pageStart={examinerReport.pageStart} pageEnd={examinerReport.pageEnd} height="65vh" label="Examiner report" />}
                  {q.data.canWriteTips && (
                    <div className="mt-3">
                      <ExaminerTips questionId={question.id} tips={q.data.examinerTips} />
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <Notice tone="warning">
              No mark scheme is linked to this paper yet. Upload it on the{" "}
              {resource ? (
                <Link to={`/papers/${resource.id}`} className="underline">
                  paper's page
                </Link>
              ) : (
                "paper's page"
              )}
              . Until then, AI marking can only use the question itself, and says so.
            </Notice>
          )
        ) : question.markSchemeMd ? (
          <>
            <Button icon={showScheme ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowScheme((v) => !v)}>
              {showScheme ? "Hide the mark scheme" : generated ? "Show the AI-written mark scheme" : "Show your mark scheme"}
            </Button>
            {showScheme && (
              <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50/40 p-4 dark:border-violet-900 dark:bg-violet-950/30">
                {generated && <AiLabel className="mb-2" model={question.generationModel} what="AI-written mark scheme, not official" />}
                <Markdown>{question.markSchemeMd}</Markdown>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">No mark scheme for this question.</p>
        )}
        {question.solutionMd && (
          <div className="mt-4">
            <Button variant="ghost" icon={<BookOpenCheck className="size-4" />} onClick={() => setShowSolution((v) => !v)}>
              {showSolution ? "Hide the worked solution" : "Show the worked solution"}
            </Button>
            {showSolution && (
              <div className="mt-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                {generated && <AiLabel className="mb-2" model={question.generationModel} what="AI-written solution" />}
                <Markdown>{question.solutionMd}</Markdown>
              </div>
            )}
          </div>
        )}
      </Card>

      <Attempts list={attempts} />

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button variant="ghost" icon={question.archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />} loading={archive.isPending} onClick={() => archive.mutate(!question.archived)}>
          {question.archived ? "Restore" : "Archive"}
        </Button>
      </div>

      <StartDialog open={startOpen} onClose={() => setStartOpen(false)} questionId={questionId} marks={question.marks} sessionId={sessionId} />
      <QuestionEditor open={editing} onClose={() => setEditing(false)} question={question} />
    </div>
  );
}

function Attempts({ list }: { list: QuestionDetail["attempts"] }) {
  return (
    <Card title="Your attempts" className="mt-4">
      {list.length === 0 ? (
        <p className="text-sm text-slate-500">Not attempted yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {list.map((a) => (
            <li key={a.id}>
              <Link to={`/attempts/${a.id}`} className="flex items-center gap-3 py-2 text-sm hover:underline">
                <span className="flex-1">
                  {fmtDateTime(a.submittedAt)} · {WORKSPACE_MODE_LABELS[a.mode as WorkspaceMode] ?? a.mode}
                </span>
                <span className="text-slate-500">{a.status === "marked" ? answerMark(a) : a.status.replace("_", " ")}</span>
                {a.status === "marked" && <ScorePill score={a.score} />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** A question from a booklet. It is answered and marked in the booklet itself. */
function BookletQuestion({ d, booklet }: { d: QuestionDetail; booklet: string }) {
  const { question, unit, topic, attempts, documentId } = d;
  const images = question.layout?.questionImages ?? [];
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        back={{ to: `/booklets/${booklet}`, label: d.resource?.title ?? "Booklet" }}
        title={question.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />
            <SourceBadge source={question.source} />
            {question.layout?.stars && <span>difficulty {question.layout.stars}</span>}
            {question.source === "topical" && <span>{plural(question.marks, "mark")}</span>}
            {topic && (
              <Link to={`/topics/${encodeURIComponent(topic.id)}`} className="underline">
                {topic.code} {topic.title}
              </Link>
            )}
          </span>
        }
        actions={
          <LinkButton variant="primary" to={documentId ? `/workspace/${documentId}?q=${question.id}` : `/booklets/${booklet}`}>
            Open it in the {BOOKLET_WORDS[sourceOf(question)].noun}
          </LinkButton>
        }
      />
      {images.length > 0 && (
        <Card title="The question">
          {images.map((id, i) => (
            <StoredImage key={id} fileId={id} alt={`Question ${question.questionNumber ?? ""} as printed${images.length > 1 ? `, part ${i + 1}` : ""}`} className="w-full rounded-lg bg-white" />
          ))}
        </Card>
      )}
      <Attempts list={attempts} />
    </div>
  );
}

function StartDialog({ open, onClose, questionId, marks, sessionId }: { open: boolean; onClose: () => void; questionId: string; marks: number; sessionId: string | null }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<WorkspaceMode>("practice");
  const [minutes, setMinutes] = useState(Math.max(3, Math.round(marks * 1.2)));
  const start = useMutation({
    mutationFn: () => api.post<DocumentBundle>("/api/documents", { kind: "questions", questionIds: [questionId], mode, timeLimitSec: mode === "timed" ? minutes * 60 : null, sessionId }),
    onSuccess: (doc) => {
      if (sessionId) void api.patch(`/api/sessions/${sessionId}/state`, { resumePath: `/workspace/${doc.document.id}` });
      navigate(`/workspace/${doc.document.id}`);
    },
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Answer by hand"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={start.isPending} onClick={() => start.mutate()}>
            Open the workspace
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Conditions">{() => <Segmented value={mode} onChange={setMode} options={WORKSPACE_MODES.map((m) => ({ value: m, label: WORKSPACE_MODE_LABELS[m] }))} />}</Field>
        {mode === "timed" && <Field label="Time limit in minutes">{(id) => <Input id={id} type="number" min={1} max={240} value={minutes} onChange={(e) => setMinutes(Math.max(1, Number(e.target.value) || 1))} />}</Field>}
        <ErrorNote error={start.error} />
      </div>
    </Modal>
  );
}

