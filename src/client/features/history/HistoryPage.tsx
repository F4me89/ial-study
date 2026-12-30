import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { NotebookPen } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useStudyUnits, useSubjectId, useUnitLookup } from "../../lib/queries";
import { useScreenContext } from "../../lib/store";
import { answerMark, fmtDate, fmtDateTime, fmtTime, plural } from "../../lib/format";
import type { ActivityEvent, AttemptListItem, DocumentBundle, DocumentListItem, LearningSession } from "../../lib/types";
import { LEARNING_MODE_LABELS, WORKSPACE_MODE_LABELS, type LearningMode, type WorkspaceMode } from "@shared/constants";
import { BOOKLET_WORDS } from "../booklets/kinds";
import { ProgressTabs } from "../progress/ProgressTabs";
import { ScorePill, SourceBadge, UnitTag } from "../../components/badges";
import { Button, Card, EmptyState, ErrorNote, Field, Input, Modal, PageHeader, PageLoading, Segmented, Select } from "../../components/ui";

type Tab = "timeline" | "sessions" | "answers" | "workspaces";

export function HistoryPage() {
  const [tab, setTab] = useState<Tab>("timeline");
  const [unitId, setUnitId] = useState("");
  const { units } = useStudyUnits();
  useScreenContext({ screen: "History", unitId: unitId || null });
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Progress"
        subtitle="Everything you have done, newest first."
        actions={
          tab === "timeline" || tab === "answers" ? (
            <Select aria-label="Unit" value={unitId} onChange={(e) => setUnitId(e.target.value)} className="w-auto">
              <option value="">All units</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.shortCode} {u.name}
                </option>
              ))}
            </Select>
          ) : undefined
        }
      />
      <ProgressTabs value="history" />
      <Segmented
        className="mb-4"
        value={tab}
        onChange={setTab}
        options={[
          { value: "timeline", label: "Everything" },
          { value: "answers", label: "Answers" },
          { value: "workspaces", label: "Written work" },
          { value: "sessions", label: "Sessions" },
        ]}
      />
      {tab === "timeline" && <Timeline unitId={unitId} />}
      {tab === "sessions" && <Sessions />}
      {tab === "answers" && <Answers unitId={unitId} />}
      {tab === "workspaces" && <Workspaces />}
    </div>
  );
}

function eventLink(e: ActivityEvent): string | null {
  if (e.type.startsWith("attempt.") && e.refId) return `/attempts/${e.refId}`;
  if (e.type.startsWith("document.") && e.refId) return `/workspace/${e.refId}`;
  if (e.type.startsWith("session.") && e.sessionId) return `/sessions/${e.sessionId}`;
  if ((e.type.startsWith("lesson.") || e.type === "note.saved") && e.topicId) return `/topics/${encodeURIComponent(e.topicId)}`;
  if (e.type.startsWith("paper.") && e.refId) return `/papers/${e.refId}`;
  if (e.type.startsWith("flashcard")) return "/flashcards";
  if (e.type === "question.generated" && e.unitId) return `/questions?unitId=${e.unitId}&source=ai_generated`;
  return null;
}

function Timeline({ unitId }: { unitId: string }) {
  const PAGE = 50;
  const subjectId = useSubjectId();
  const q = useInfiniteQuery({
    queryKey: ["history", subjectId, unitId],
    queryFn: ({ pageParam }) => api.get<ActivityEvent[]>(`/api/history${qs({ subjectId, unitId, limit: PAGE, before: pageParam ?? undefined })}`),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => (last.length < PAGE ? null : new Date(last[last.length - 1].oldestAt).getTime()),
  });
  if (q.isLoading) return <PageLoading />;
  if (q.error) return <ErrorNote error={q.error} retry={() => void q.refetch()} />;
  const events = q.data?.pages.flat() ?? [];
  if (events.length === 0) return <EmptyState title="Nothing recorded yet">Lessons, answers, flashcard reviews, tutor chats and uploads appear here.</EmptyState>;

  // Group by day.
  const days: [string, ActivityEvent[]][] = [];
  for (const e of events) {
    const day = fmtDate(e.createdAt);
    const last = days[days.length - 1];
    if (last && last[0] === day) last[1].push(e);
    else days.push([day, [e]]);
  }
  return (
    <div className="space-y-5">
      {days.map(([day, list]) => (
        <Card key={day} title={day} padded={false}>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {list.map((e) => {
              const to = eventLink(e);
              const body = (
                <>
                  <span className="w-14 shrink-0 text-xs tabular-nums text-slate-500">{fmtTime(e.createdAt)}</span>
                  <span className="min-w-0 flex-1 text-sm">
                    {e.label}
                    {e.unitShortCode && <span className="text-slate-500"> · {e.unitShortCode}</span>}
                    {e.topicCode && (
                      <span className="text-slate-500">
                        {" "}
                        {e.topicCode} {e.topicTitle}
                      </span>
                    )}
                  </span>
                </>
              );
              return (
                <li key={e.id}>
                  {to ? (
                    <Link to={to} className="flex items-baseline gap-3 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      {body}
                    </Link>
                  ) : (
                    <div className="flex items-baseline gap-3 px-4 py-2">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
      {q.hasNextPage && (
        <div className="text-center">
          <Button loading={q.isFetchingNextPage} onClick={() => void q.fetchNextPage()}>
            Show older
          </Button>
        </div>
      )}
    </div>
  );
}

function Sessions() {
  const [status, setStatus] = useState<"" | "active" | "completed">("");
  const [limit, setLimit] = useState(30);
  const subjectId = useSubjectId();
  const q = useQuery({ queryKey: ["sessions", subjectId, status, limit], queryFn: () => api.get<LearningSession[]>(`/api/sessions${qs({ subjectId, status, limit })}`) });
  const lookup = useUnitLookup();
  return (
    <>
      <div className="mb-3">
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-auto">
          <option value="">All sessions</option>
          <option value="active">Active</option>
          <option value="completed">Finished</option>
        </Select>
      </div>
      {q.isLoading && <PageLoading />}
      <ErrorNote error={q.error} />
      {q.data?.length === 0 && <EmptyState title="No sessions yet">Plan one on Home.</EmptyState>}
      {q.data && q.data.length > 0 && (
        <Card padded={false}>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {q.data.map((s) => (
              <li key={s.id}>
                <Link to={`/sessions/${s.id}`} className="flex flex-wrap items-center gap-2 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{s.title}</span>
                    <span className="block text-xs text-slate-500">
                      {LEARNING_MODE_LABELS[s.mode as LearningMode] ?? s.mode} · {fmtDateTime(s.startedAt)}
                      {s.status === "active" ? " · active" : ""}
                    </span>
                  </span>
                  {s.unitIds.map((u) => (
                    <UnitTag key={u} shortCode={lookup.get(u)?.shortCode ?? u} subjectId={lookup.get(u)?.subjectId} />
                  ))}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {q.data && q.data.length >= limit && (
        <div className="mt-3 text-center">
          <Button onClick={() => setLimit(limit + 30)}>Show more</Button>
        </div>
      )}
    </>
  );
}

function Answers({ unitId }: { unitId: string }) {
  const PAGE = 50;
  const subjectId = useSubjectId();
  const lookup = useUnitLookup();
  const q = useInfiniteQuery({
    queryKey: ["attempts", subjectId, unitId],
    queryFn: ({ pageParam }) => api.get<AttemptListItem[]>(`/api/attempts${qs({ subjectId, unitId, limit: PAGE, before: pageParam ?? undefined })}`),
    initialPageParam: null as number | null,
    getNextPageParam: (last) => (last.length < PAGE ? null : Date.parse(last[last.length - 1].createdAt)),
  });
  if (q.isLoading) return <PageLoading />;
  if (q.error) return <ErrorNote error={q.error} retry={() => void q.refetch()} />;
  const rows = q.data?.pages.flat() ?? [];
  if (rows.length === 0) return <EmptyState title="No answers yet">Answers you submit from the workspace, mark in a booklet or type on a question page appear here.</EmptyState>;
  return (
    <>
      <Card padded={false}>
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((a) => {
            const unit = lookup.get(a.unitId);
            return (
              <li key={a.id}>
                <Link to={`/attempts/${a.id}`} className="flex flex-wrap items-center gap-2 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  {unit && <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />}
                  <SourceBadge source={a.source} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{a.title}</span>
                    <span className="block text-xs text-slate-500">
                      {fmtDateTime(a.submittedAt ?? a.createdAt)} · {WORKSPACE_MODE_LABELS[a.mode as WorkspaceMode] ?? a.mode}
                      {a.status !== "marked" && ` · ${a.transcriptionStatus === "needs_review" ? "handwriting to check" : a.status.replace("_", " ")}`}
                      {a.error && " · last step failed"}
                    </span>
                  </span>
                  {a.status === "marked" && (
                    <>
                      <span className="text-sm tabular-nums text-slate-600 dark:text-slate-300">{answerMark(a)}</span>
                      <ScorePill score={a.score} />
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>
      {q.hasNextPage && (
        <div className="mt-3 text-center">
          <Button loading={q.isFetchingNextPage} onClick={() => void q.fetchNextPage()}>
            Show older
          </Button>
        </div>
      )}
    </>
  );
}

function Workspaces() {
  const [status, setStatus] = useState("");
  const [creating, setCreating] = useState(false);
  const subjectId = useSubjectId();
  const q = useQuery({ queryKey: ["documents", subjectId, status], queryFn: () => api.get<DocumentListItem[]>(`/api/documents${qs({ subjectId, status, limit: 100 })}`) });
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
          <option value="">All written work</option>
          <option value="in_progress">In progress</option>
          <option value="submitted">Finished</option>
          <option value="marked">Marked</option>
        </Select>
        <span className="flex-1" />
        <Button icon={<NotebookPen className="size-4" />} onClick={() => setCreating(true)}>
          New notebook
        </Button>
      </div>
      <NewNotebookDialog open={creating} onClose={() => setCreating(false)} />
      {q.isLoading && <PageLoading />}
      <ErrorNote error={q.error} />
      {q.data?.length === 0 && <EmptyState title="No written work yet">Answer a paper or a set of questions by hand to create one.</EmptyState>}
      {q.data && q.data.length > 0 && (
        <Card padded={false}>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {q.data.map((d) => (
              <li key={d.id}>
                <Link to={d.status === "in_progress" ? `/workspace/${d.id}` : `/workspace/${d.id}/submitted`} className="flex flex-wrap items-center gap-2 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{d.title}</span>
                    <span className="block text-xs text-slate-500">
                      {d.kind === "notebook" ? "Notebook" : d.kind === "booklet" ? `${BOOKLET_WORDS[d.bookletSource ?? "madasmaths"].kind} · ${plural(d.questionIds.length, "question")}` : `${WORKSPACE_MODE_LABELS[d.mode as WorkspaceMode] ?? d.mode} · ${plural(d.questionIds.length, "question")}`} · last opened {fmtDateTime(d.lastOpenedAt)}
                    </span>
                  </span>
                  {d.kind !== "notebook" && <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{d.status === "in_progress" ? "In progress" : d.status === "submitted" ? "Finished" : "Marked"}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

/** A free handwriting notebook, for working that is not an answer to a set question. */
function NewNotebookDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { units } = useStudyUnits();
  const [title, setTitle] = useState("");
  const [unitId, setUnitId] = useState("");
  const create = useMutation({
    mutationFn: () => api.post<DocumentBundle>("/api/documents", { kind: "notebook", title: title.trim() || "Notebook", unitId: unitId || units[0]?.id }),
    onSuccess: (b) => navigate(`/workspace/${b.document.id}`),
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New notebook"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" loading={create.isPending} onClick={() => create.mutate()}>
            Create and open
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Title">{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example: S1 correlation working" maxLength={200} autoFocus />}</Field>
        <Field label="Unit" hint="The notebook is filed here. The tutor uses it for context when you ask for help.">
          {(id) => (
            <Select id={id} value={unitId || units[0]?.id} onChange={(e) => setUnitId(e.target.value)}>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.shortCode}: {u.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <ErrorNote error={create.error} />
      </div>
    </Modal>
  );
}
