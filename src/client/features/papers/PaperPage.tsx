import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileCheck2, Link2, Pencil, Play, Plus, Sparkles, Timer, Trash2, Upload } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useAiReady, useStudyUnits, useSubjectId, useUnitLookup } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { plural, relative } from "../../lib/format";
import type { DocumentBundle, Resource, ResourceDetail, ResourceListItem } from "../../lib/types";
import { RESOURCE_KIND_LABELS, SERIES, WORKSPACE_MODE_LABELS, type ResourceKind, type WorkspaceMode } from "@shared/constants";
import { AiLabel, Badge, UnitTag } from "../../components/badges";
import { PdfView } from "../../components/PdfView";
import { Button, Card, Checkbox, ConfirmButton, ErrorNote, Field, Input, Modal, Notice, PageHeader, PageLoading, Select, Textarea } from "../../components/ui";
import { TopicSelect } from "../questions/QuestionEditor";
import { UploadDialog, type UploadPreset } from "./UploadDialog";
import { usePaperWork, YourWork } from "./YourWork";

export function PaperPage() {
  const { resourceId = "" } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const ai = useAiReady();
  const units = useUnitLookup();
  const sessionId = useUi((s) => s.sessionId);
  const [editing, setEditing] = useState(false);
  const [upload, setUpload] = useState<(UploadPreset & { linkAs?: "examinerReportId" }) | null>(null);
  const [adding, setAdding] = useState(false);
  const q = useQuery({ queryKey: ["resource", resourceId], queryFn: () => api.get<ResourceDetail>(`/api/resources/${resourceId}`) });
  const r = q.data?.resource;
  const work = usePaperWork(resourceId);
  useScreenContext({ screen: r ? `Paper: ${r.title}` : "Paper", unitId: r?.unitId ?? null });

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["resource", resourceId] });
    void qc.invalidateQueries({ queryKey: ["resources"] });
    void qc.invalidateQueries({ queryKey: ["questions"] });
  };
  const index = useMutation({ mutationFn: () => api.post<{ questions?: number; entries?: number; linked?: number; notes?: string; unlinkedReason?: string | null; model: string }>(`/api/resources/${resourceId}/index`), onSettled: refresh });
  const link = useMutation({ mutationFn: (patch: Record<string, string | null>) => api.patch(`/api/resources/${resourceId}`, patch), onSuccess: refresh });
  const del = useMutation({
    mutationFn: () => api.del(`/api/resources/${resourceId}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["resources"] });
      navigate("/papers");
    },
  });
  const start = useMutation({
    mutationFn: ({ mode, minutes }: { mode: WorkspaceMode; minutes?: number }) => api.post<DocumentBundle>("/api/documents", { kind: "paper", resourceId, mode, timeLimitSec: minutes ? minutes * 60 : null, sessionId }),
    onSuccess: (doc) => {
      if (sessionId) void api.patch(`/api/sessions/${sessionId}/state`, { resumePath: `/workspace/${doc.document.id}` });
      navigate(`/workspace/${doc.document.id}`);
    },
  });

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data || !r) return <ErrorNote className="m-6" error={q.error} />;
  const { file, questions, markScheme, examinerReport } = q.data;
  const unit = r.unitId ? units.get(r.unitId) : undefined;
  const isPaper = r.kind === "question_paper";
  const duration = unit?.assessment?.durationMinutes ?? 90;
  const docs = work.data ?? [];
  const hasOpen = docs.some((d) => d.status === "in_progress");
  const totalMarks = questions.reduce((s, x) => s + x.marks, 0);
  const fromPearson = Boolean(r.catalogueKey);
  const firstPage = isPaper && fromPearson && unit?.assessment?.leftOut && questions.length ? Math.min(...questions.map((x) => x.pageStart ?? 1)) : undefined;
  // Catalogue papers come indexed. AI indexing is offered only for the few Pearson PDFs without a text layer.
  const offerAiIndex = !fromPearson || questions.length === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader
        back={{ to: `/papers${r.unitId ? `?unit=${r.unitId}` : ""}`, label: "Papers" }}
        title={r.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            {unit && <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />}
            <span>{RESOURCE_KIND_LABELS[r.kind as ResourceKind] ?? r.kind}</span>
            {[r.series, r.year, r.paperCode].filter(Boolean).length > 0 && <span>· {[r.series, r.year, r.paperCode].filter(Boolean).join(" ")}</span>}
            {file?.pageCount && <span>· {plural(file.pageCount, "page")}</span>}
            <Badge className={r.isOfficial ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}>{fromPearson ? "Official, from Pearson" : r.isOfficial ? "Official" : "Your upload"}</Badge>
          </span>
        }
        actions={
          <>
            <Button variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>
              Edit details
            </Button>
            {!fromPearson && (
              <ConfirmButton size="md" icon={<Trash2 className="size-4" />} confirmLabel="Delete document" loading={del.isPending} onConfirm={() => del.mutate()}>
                Delete
              </ConfirmButton>
            )}
          </>
        }
      />
      <ErrorNote error={del.error} className="mb-3" />
      {r.notes && <p className="mb-4 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-400">{r.notes}</p>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 max-lg:order-2 lg:row-span-2">{file ? <PdfView fileId={file.id} pageStart={firstPage} height="80vh" label={file.originalName} /> : <Notice tone="warning">The file for this document is missing.</Notice>}</div>

        {/* Above the paper on a tablet held upright, beside it otherwise. */}
        <div className="space-y-4 max-lg:order-1">
          {isPaper && <YourWork docs={docs} />}
          {isPaper && (
            <Card title={docs.length ? "Start a new copy" : "Answer this paper"}>
              {fromPearson && unit?.assessment?.leftOut && questions.length > 0 && <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{unit.assessment.leftOut} is left out. Your copy starts after it.</p>}
              {questions.length === 0 && <p className="mb-3 text-sm text-amber-800 dark:text-amber-300">Index the questions first (below). You can write on the paper without them, but answers can only be marked question by question.</p>}
              <div className="grid gap-2 sm:max-lg:grid-cols-2">
                <Button variant={hasOpen ? "secondary" : "primary"} icon={<Timer className="size-4" />} loading={start.isPending && start.variables?.mode === "timed"} onClick={() => start.mutate({ mode: "timed", minutes: duration })}>
                  Timed, {duration} minutes
                </Button>
                {(["practice", "tutor_assisted", "independent"] as WorkspaceMode[]).map((m) => (
                  <Button key={m} icon={<Play className="size-4" />} loading={start.isPending && start.variables?.mode === m} onClick={() => start.mutate({ mode: m })}>
                    {WORKSPACE_MODE_LABELS[m]}
                  </Button>
                ))}
              </div>
              <ErrorNote error={start.error} className="mt-2" />
            </Card>
          )}
        </div>

        <div className="space-y-4 max-lg:order-3">
          {isPaper && (
            <Card title="Mark scheme and examiner report">
              <LinkRow
                label="Mark scheme"
                linked={markScheme}
                unitId={r.unitId}
                kind="mark_scheme"
                onLink={(id) => link.mutate({ markSchemeId: id })}
                onUpload={() => setUpload({ kind: "mark_scheme", unitId: r.unitId ?? undefined, series: r.series ?? undefined, year: r.year ?? undefined, paperCode: r.paperCode ?? undefined, markSchemeFor: r.id, isOfficial: r.isOfficial })}
              />
              <div className="my-3 border-t border-slate-100 dark:border-slate-800" />
              <LinkRow
                label="Examiner report"
                linked={examinerReport}
                unitId={r.unitId}
                kind="examiner_report"
                onLink={(id) => link.mutate({ examinerReportId: id })}
                onUpload={() => setUpload({ kind: "examiner_report", unitId: r.unitId ?? undefined, series: r.series ?? undefined, year: r.year ?? undefined, isOfficial: r.isOfficial, linkAs: "examinerReportId" })}
              />
              <ErrorNote error={link.error} className="mt-2" />
            </Card>
          )}

          {(isPaper || r.kind === "mark_scheme") && (
            <Card title={isPaper ? "Questions" : "Index the mark scheme"}>
              {r.indexingStatus === "failed" && <p className="mb-2 text-sm text-rose-700">Indexing failed: {r.indexingError}</p>}
              {r.indexingStatus === "done" && r.indexingModel && (
                <div className="mb-2">
                  <AiLabel model={r.indexingModel} what="Indexed by AI" />
                  {r.indexingError && <p className="mt-1 text-xs text-slate-500">Notes from indexing: {r.indexingError}</p>}
                </div>
              )}
              {fromPearson && !offerAiIndex ? (
                <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
                  {isPaper
                    ? "This paper came indexed: each question's pages, marks, mark scheme pages and examiner report pages. Its topics were matched to the specification automatically. If a topic looks wrong, open the question and change it."
                    : "This mark scheme came indexed: marking uses the pages for each question."}
                </p>
              ) : isPaper ? (
                <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
                  {fromPearson ? "Pearson's PDF of this paper has no text layer, so it could not be indexed in advance. " : ""}
                  Indexing finds each question's number, marks, pages and topic, so it can be practised and marked on its own. Check the result: the AI can misread a page.
                </p>
              ) : (
                <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">Indexing finds the pages of the scheme for each question of the paper this scheme is linked to, so marking uses the right part.</p>
              )}
              <div className="flex flex-wrap gap-2">
                {offerAiIndex && (
                  <Button icon={<Sparkles className="size-4" />} loading={index.isPending} disabled={!ai.ready || !r.unitId} onClick={() => index.mutate()}>
                    {r.indexingStatus === "done" ? "Index again with AI" : "Index with AI"}
                  </Button>
                )}
                {isPaper && (
                  <Button icon={<Plus className="size-4" />} disabled={!r.unitId} onClick={() => setAdding(true)}>
                    Add a question by hand
                  </Button>
                )}
              </div>
              {!ai.ready && offerAiIndex && <p className="mt-2 text-xs text-slate-500">AI is not configured. You can still add questions by hand.</p>}
              {!r.unitId && <p className="mt-2 text-xs text-amber-700">Set the unit (Edit details) first.</p>}
              {index.isPending && <p className="mt-2 text-sm text-slate-500">Reading the paper. This takes a minute or two for a full paper.</p>}
              {index.data && (
                <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
                  {index.data.questions !== undefined ? `Found ${plural(index.data.questions, "question")}.` : `Found ${plural(index.data.entries ?? 0, "entry", "entries")}, linked to ${plural(index.data.linked ?? 0, "question")}.`}
                  {index.data.unlinkedReason && <span className="block text-amber-700">{index.data.unlinkedReason}</span>}
                </p>
              )}
              <ErrorNote error={index.error} className="mt-2" />
              {isPaper && questions.length > 0 && (
                <>
                  <p className="mt-4 text-xs text-slate-500">
                    {plural(questions.length, "question")}, {plural(totalMarks, "mark")}
                    {unit?.assessment?.marks && (unit.assessment.choice ? totalMarks < unit.assessment.marks : totalMarks !== unit.assessment.marks) ? ` (the paper should total ${unit.assessment.marks}: check for missing or misread questions)` : ""}.
                  </p>
                  <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                    {questions.map((x) => (
                      <li key={x.id}>
                        <Link to={`/questions/${x.id}`} className="flex items-baseline gap-2 py-2 text-sm hover:underline">
                          <span className="w-8 shrink-0 font-semibold">Q{x.questionNumber}</span>
                          <span className="min-w-0 flex-1">{x.title}</span>
                          <span className="shrink-0 text-xs text-slate-500">
                            {x.marks} · p{x.pageStart}
                            {x.pageEnd !== x.pageStart ? `–${x.pageEnd}` : ""}
                            {x.msPageStart ? ` · MS p${x.msPageStart}` : ""}
                            {x.answerPageStart ? ` · ${unit?.assessment?.sources ?? "answer book"} p${x.answerPageStart}` : ""}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Card>
          )}
          {fromPearson ? (
            <p className="text-xs text-slate-500">
              From{" "}
              {file?.sourceUrl ? (
                <a href={file.sourceUrl} target="_blank" rel="noreferrer" className="underline">
                  Pearson's website
                </a>
              ) : (
                "Pearson's website"
              )}
              . The PDF downloads the first time you open it, then stays on this device.
            </p>
          ) : (
            <p className="text-xs text-slate-500">Uploaded {relative(r.createdAt)}.</p>
          )}
        </div>
      </div>

      <EditDialog open={editing} onClose={() => setEditing(false)} resource={r} onSaved={refresh} />
      <UploadDialog
        open={upload !== null}
        onClose={() => setUpload(null)}
        preset={upload ?? undefined}
        onUploaded={(created) => {
          if (upload?.linkAs) link.mutate({ [upload.linkAs]: created.id });
          refresh();
        }}
      />
      <AddQuestionDialog open={adding} onClose={() => setAdding(false)} resource={r} pageCount={file?.pageCount ?? null} onSaved={refresh} />
    </div>
  );
}

function LinkRow({ label, linked, unitId, kind, onLink, onUpload }: { label: string; linked: { id: string; title: string } | null; unitId: string | null; kind: ResourceKind; onLink: (id: string | null) => void; onUpload: () => void }) {
  const [choosing, setChoosing] = useState(false);
  const subjectId = useSubjectId();
  const options = useQuery({
    queryKey: ["resources", unitId ?? "", kind],
    queryFn: () => api.get<ResourceListItem[]>(`/api/resources${qs({ ...(unitId ? { unitId } : { subjectId }), kind })}`),
    enabled: choosing,
  });
  return (
    <div>
      <div className="flex items-center gap-2 text-sm">
        <FileCheck2 className="size-4 text-slate-400" aria-hidden />
        <span className="font-medium">{label}</span>
      </div>
      {linked ? (
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <Link to={`/papers/${linked.id}`} className="flex-1 truncate text-indigo-700 underline dark:text-indigo-300">
            {linked.title}
          </Link>
          <Button size="sm" variant="ghost" onClick={() => onLink(null)}>
            Unlink
          </Button>
        </div>
      ) : choosing ? (
        <div className="mt-2 flex gap-2">
          <Select aria-label={`Choose the ${label.toLowerCase()}`} defaultValue="" onChange={(e) => e.target.value && (onLink(e.target.value), setChoosing(false))}>
            <option value="">{options.isLoading ? "Loading…" : options.data?.length ? `Choose an uploaded ${label.toLowerCase()}` : `No ${label.toLowerCase()} uploaded for this unit`}</option>
            {options.data?.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </Select>
          <Button size="sm" variant="ghost" onClick={() => setChoosing(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" icon={<Upload className="size-4" />} onClick={onUpload}>
            Upload
          </Button>
          <Button size="sm" variant="ghost" icon={<Link2 className="size-4" />} onClick={() => setChoosing(true)}>
            Link one already uploaded
          </Button>
        </div>
      )}
    </div>
  );
}

function EditDialog({ open, onClose, resource, onSaved }: { open: boolean; onClose: () => void; resource: Resource; onSaved: () => void }) {
  const { units } = useStudyUnits();
  const [d, setD] = useState({ title: "", unitId: "", series: "", year: "", paperCode: "", isOfficial: false, notes: "" });
  useEffect(() => {
    if (open) setD({ title: resource.title, unitId: resource.unitId ?? "", series: resource.series ?? "", year: resource.year?.toString() ?? "", paperCode: resource.paperCode ?? "", isOfficial: resource.isOfficial, notes: resource.notes ?? "" });
  }, [open, resource]);
  const save = useMutation({
    mutationFn: () =>
      api.patch(`/api/resources/${resource.id}`, {
        title: d.title.trim(),
        unitId: d.unitId || null,
        series: d.series || null,
        year: d.year ? Number(d.year) : null,
        paperCode: d.paperCode.trim() || null,
        isOfficial: d.isOfficial,
        notes: d.notes.trim() || null,
      }),
    onSuccess: () => {
      onSaved();
      onClose();
    },
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit details"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={save.isPending} disabled={!d.title.trim()} onClick={() => save.mutate()}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Title">{(id) => <Input id={id} value={d.title} maxLength={200} onChange={(e) => setD({ ...d, title: e.target.value })} />}</Field>
        <Field label="Unit">
          {(id) => (
            <Select id={id} value={d.unitId} onChange={(e) => setD({ ...d, unitId: e.target.value })}>
              <option value="">No unit</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.shortCode} {u.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Series">
            {(id) => (
              <Select id={id} value={d.series} onChange={(e) => setD({ ...d, series: e.target.value })}>
                <option value="">Not stated</option>
                {SERIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Year">{(id) => <Input id={id} type="number" min={2000} max={2100} value={d.year} onChange={(e) => setD({ ...d, year: e.target.value })} />}</Field>
          <Field label="Paper code">{(id) => <Input id={id} value={d.paperCode} maxLength={40} onChange={(e) => setD({ ...d, paperCode: e.target.value })} />}</Field>
        </div>
        <Checkbox checked={d.isOfficial} onChange={(v) => setD({ ...d, isOfficial: v })} label="This is an official Pearson document" />
        <Field label="Notes">{(id) => <Textarea id={id} rows={2} value={d.notes} maxLength={2000} onChange={(e) => setD({ ...d, notes: e.target.value })} />}</Field>
        <ErrorNote error={save.error} />
      </div>
    </Modal>
  );
}

function AddQuestionDialog({ open, onClose, resource, pageCount, onSaved }: { open: boolean; onClose: () => void; resource: Resource; pageCount: number | null; onSaved: () => void }) {
  const empty = { questionNumber: "", title: "", marks: "", pageStart: "", pageEnd: "", topicId: null as string | null, msPageStart: "", msPageEnd: "" };
  const [d, setD] = useState(empty);
  useEffect(() => {
    if (open) setD(empty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const num = (s: string) => (s.trim() ? Number(s) : null);
  const save = useMutation({
    mutationFn: () =>
      api.post(`/api/resources/${resource.id}/questions`, {
        questionNumber: d.questionNumber.trim(),
        title: d.title.trim(),
        marks: Number(d.marks),
        pageStart: Number(d.pageStart),
        pageEnd: Number(d.pageEnd || d.pageStart),
        topicId: d.topicId,
        msPageStart: num(d.msPageStart),
        msPageEnd: num(d.msPageEnd || d.msPageStart),
      }),
    onSuccess: () => {
      onSaved();
      // Keep the dialog open for the next question, with the pages moved on.
      setD({ ...empty, pageStart: d.pageEnd || d.pageStart, msPageStart: d.msPageEnd || d.msPageStart });
    },
  });
  const valid = d.questionNumber.trim() && d.title.trim().length >= 2 && Number(d.marks) >= 1 && Number(d.pageStart) >= 1;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a question by hand"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Done
          </Button>
          <Button variant="primary" disabled={!valid} loading={save.isPending} onClick={() => save.mutate()}>
            Add question
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">Enter what the paper shows: the question number, its total marks and the pages it is on{pageCount ? ` (1 to ${pageCount})` : ""}.</p>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Number">{(id) => <Input id={id} value={d.questionNumber} placeholder="3" maxLength={20} onChange={(e) => setD({ ...d, questionNumber: e.target.value })} />}</Field>
          <Field label="Marks">{(id) => <Input id={id} type="number" min={1} value={d.marks} onChange={(e) => setD({ ...d, marks: e.target.value })} />}</Field>
          <div />
          <Field label="First page">{(id) => <Input id={id} type="number" min={1} max={pageCount ?? undefined} value={d.pageStart} onChange={(e) => setD({ ...d, pageStart: e.target.value })} />}</Field>
          <Field label="Last page">{(id) => <Input id={id} type="number" min={1} max={pageCount ?? undefined} value={d.pageEnd} placeholder={d.pageStart} onChange={(e) => setD({ ...d, pageEnd: e.target.value })} />}</Field>
        </div>
        <Field label="Short title" hint="For example: Differentiation, stationary points.">
          {(id) => <Input id={id} value={d.title} maxLength={300} onChange={(e) => setD({ ...d, title: e.target.value })} />}
        </Field>
        {resource.unitId && <Field label="Topic">{(id) => <TopicSelect id={id} unitId={resource.unitId!} value={d.topicId} onChange={(v) => setD({ ...d, topicId: v })} />}</Field>}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Mark scheme first page (optional)">{(id) => <Input id={id} type="number" min={1} value={d.msPageStart} onChange={(e) => setD({ ...d, msPageStart: e.target.value })} />}</Field>
          <Field label="Mark scheme last page">{(id) => <Input id={id} type="number" min={1} value={d.msPageEnd} placeholder={d.msPageStart} onChange={(e) => setD({ ...d, msPageEnd: e.target.value })} />}</Field>
        </div>
        {save.isSuccess && <p className="text-sm text-emerald-700">Added. Enter the next question, or close.</p>}
        <ErrorNote error={save.error} />
      </div>
    </Modal>
  );
}
