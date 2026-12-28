import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CloudDownload, FileText, Lock, Upload } from "lucide-react";
import { api, errorMessage, qs } from "../../lib/api";
import { useCurrentUnit, useSubject, useSubjectId } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { plural } from "../../lib/format";
import type { CatalogueInfo, CurriculumUnit, ResourceListItem } from "../../lib/types";
import { RESOURCE_KIND_LABELS, type ResourceKind } from "@shared/constants";
import { Badge, UnitTag } from "../../components/badges";
import { UnitTabs } from "../../components/pickers";
import { Button, Card, Disclosure, EmptyState, ErrorNote, PageHeader, PageLoading } from "../../components/ui";
import { UploadDialog } from "./UploadDialog";

const INDEX_LABELS: Record<string, string> = { none: "Not indexed", pending: "Indexing…", done: "Indexed", failed: "Indexing failed" };
const KIND_PLURALS: Record<ResourceKind, string> = {
  question_paper: "Question papers",
  mark_scheme: "Mark schemes",
  examiner_report: "Examiner reports",
  specification: "Specifications",
  notes: "Notes",
  other: "Other documents",
};

/** Under its unit's heading, a Pearson paper only needs its sitting: "October 2025". */
const shortTitle = (r: ResourceListItem) => (r.catalogueKey && r.unitId ? r.title.replace(r.unitId, "").replace(/ question paper$/, "").replace(/^\//, "").trim() : r.title);

/** History papers carry their option in the paper code (WHI01/1D). */
const optionOf = (r: Pick<ResourceListItem, "paperCode" | "unitId">) => {
  const m = r.paperCode && r.unitId && r.paperCode.startsWith(`${r.unitId}/`) ? r.paperCode.slice(r.unitId.length + 1) : null;
  return m && /^1[A-Z]$/.test(m) ? m : null;
};

export function PapersPage() {
  const [params, setParams] = useSearchParams();
  // Question papers by default: each row links its mark scheme and examiner report.
  const kindFilter = (params.get("kind") ?? "question_paper") as ResourceKind | "all";
  const allOptions = params.get("options") === "all";
  // One unit at a time, starting with the one last looked at.
  const { units, unit } = useCurrentUnit(params.get("unit"));
  const { subject } = useSubject();
  const subjectId = useSubjectId();
  const setLastUnit = useUi((s) => s.setLastUnit);
  const [uploading, setUploading] = useState(false);
  const unitId = unit?.id ?? null;
  useScreenContext({ screen: "Papers", unitId });
  useEffect(() => {
    if (unitId) setLastUnit(subjectId, unitId);
  }, [subjectId, unitId, setLastUnit]);

  const list = useQuery({
    queryKey: ["resources", subjectId],
    queryFn: () => api.get<ResourceListItem[]>(`/api/resources${qs({ subjectId, studyOnly: "1" })}`),
  });
  const catalogue = useQuery({ queryKey: ["catalogue"], queryFn: () => api.get<CatalogueInfo>("/api/catalogue"), staleTime: Infinity });

  const items = (list.data ?? []).filter((r) => r.unitId === unitId);
  // Documents saved without a unit belong to no subject, so they are listed on their own.
  const unfiled = (list.data ?? []).filter((r) => !r.unitId);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Papers"
        subtitle={`${subject?.name ?? "Pearson"}: past papers with their mark schemes and examiner reports.`}
        actions={
          <Button icon={<Upload className="size-4" />} onClick={() => setUploading(true)}>
            Upload
          </Button>
        }
      />
      <UnitTabs units={units} value={unitId} onChange={(id) => setParam("unit", id)} />

      <ErrorNote error={list.error} retry={() => void list.refetch()} className="mt-4" />
      {list.isLoading || !unit ? (
        <PageLoading />
      ) : (
        <div className="mt-4 space-y-4">
          {items.length === 0 ? (
            <EmptyState title={`No papers for ${unit.shortCode}`} icon={<FileText className="size-8" />}>
              Upload a question paper and its mark scheme, then index the paper so its questions appear under its topics.
            </EmptyState>
          ) : (
            <UnitPapers
              unit={unit}
              items={items}
              kind={kindFilter}
              allOptions={allOptions}
              onShowAllOptions={() => setParam("options", "all")}
              locked={(catalogue.data?.locked ?? []).filter((l) => l.unit === unitId)}
            />
          )}
          {unfiled.length > 0 && <UnitPapers unit={undefined} items={unfiled} kind="all" allOptions onShowAllOptions={() => undefined} locked={[]} />}
          <Disclosure title="Show other documents" hint="Mark schemes, reports, notes">
            <div className="flex flex-wrap gap-2">
              {(["question_paper", "mark_scheme", "examiner_report", "specification", "notes", "other", "all"] as const).map((k) => (
                <Button key={k} variant={kindFilter === k ? "subtle" : "secondary"} aria-pressed={kindFilter === k} onClick={() => setParam("kind", k === "question_paper" ? "" : k)}>
                  {k === "all" ? "Everything" : KIND_PLURALS[k]}
                </Button>
              ))}
            </div>
          </Disclosure>
        </div>
      )}
      <UploadDialog open={uploading} onClose={() => setUploading(false)} preset={unitId ? { unitId } : undefined} />
    </div>
  );
}

function UnitPapers({
  unit,
  items,
  kind,
  allOptions,
  onShowAllOptions,
  locked,
}: {
  unit: CurriculumUnit | undefined;
  items: ResourceListItem[];
  kind: ResourceKind | "all";
  allOptions: boolean;
  onShowAllOptions: () => void;
  locked: CatalogueInfo["locked"];
}) {
  const option = !allOptions && unit?.selectedOption ? unit.selectedOption : null;
  const inOption = (r: ResourceListItem) => !option || !optionOf(r) || optionOf(r) === option;
  const scoped = items.filter(inOption);
  const shown = scoped.filter((r) => kind === "all" || r.kind === kind);
  const byId = new Map(items.map((r) => [r.id, r]));
  const fromPearson = scoped.filter((r) => r.catalogueKey);
  const lockedHere = locked.filter((l) => !option || !l.option || l.option === option);
  const hidden = items.length - scoped.length;

  return (
    <Card
      title={
        unit ? (
          <span className="flex items-center gap-2">
            <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />
            {unit.name}
          </span>
        ) : (
          "Your documents with no unit"
        )
      }
      actions={fromPearson.length > 0 ? <SaveOffline items={fromPearson} /> : undefined}
      padded={false}
    >
      {option && (
        <p className="border-b border-slate-100 px-4 py-2 text-xs text-slate-500 dark:border-slate-800">
          Option {option} only, the option you chose for this unit.
          {hidden > 0 && (
            <>
              {" "}
              <button type="button" className="underline" onClick={onShowAllOptions}>
                Show the other options too
              </button>
            </>
          )}
        </p>
      )}
      {shown.length === 0 ? (
        <p className="px-4 py-3 text-sm text-slate-500">No {kind === "all" ? "documents" : KIND_PLURALS[kind].toLowerCase()} for this unit yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {shown.map((r) => {
            const ms = r.markSchemeId ? byId.get(r.markSchemeId) : undefined;
            const er = r.examinerReportId ? byId.get(r.examinerReportId) : undefined;
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
                <Link to={`/papers/${r.id}`} aria-label={r.title} className="flex min-w-0 flex-1 basis-64 items-center gap-3 rounded-lg hover:underline">
                  <FileText className="size-5 shrink-0 text-slate-400" aria-hidden />
                  <div className="min-w-0">
                    <div className="font-medium">{shortTitle(r)}</div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500">
                      {kind === "all" && <span>{RESOURCE_KIND_LABELS[r.kind as ResourceKind] ?? r.kind}</span>}
                      {r.pageCount && <span>{plural(r.pageCount, "page")}</span>}
                      {r.kind === "question_paper" && <span>{plural(r.questionCount, "question")} indexed</span>}
                      {r.kind === "question_paper" && !r.markSchemeId && <span className="text-amber-700 dark:text-amber-400">No mark scheme</span>}
                      {r.attemptCount > 0 && <span>{plural(r.attemptCount, "answer")}</span>}
                      {r.catalogueKey && <span>{r.stored ? "On this device" : "Downloads when opened"}</span>}
                    </div>
                  </div>
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                  {r.kind === "question_paper" && ms && (
                    <Link to={`/papers/${ms.id}`} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                      Mark scheme
                    </Link>
                  )}
                  {r.kind === "question_paper" && er && (
                    <Link to={`/papers/${er.id}`} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                      Examiner report
                    </Link>
                  )}
                  {!r.catalogueKey && <Badge className={r.isOfficial ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}>{r.isOfficial ? "Official" : "Your upload"}</Badge>}
                  {!r.catalogueKey && (r.kind === "question_paper" || r.kind === "mark_scheme") && (
                    <Badge className={r.indexingStatus === "failed" ? "bg-rose-50 text-rose-800" : r.indexingStatus === "done" ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}>
                      {r.indexingStatus === "none" && r.questionCount > 0 ? "Indexed by hand" : (INDEX_LABELS[r.indexingStatus] ?? r.indexingStatus)}
                    </Badge>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {lockedHere.length > 0 && (
        <p className="flex gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500 dark:border-slate-800">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>
            Pearson has not released these papers publicly yet: {[...new Set(lockedHere.map((l) => `${l.option ? `${l.option} ` : ""}${l.series} ${l.year}${l.variant ? " (regional)" : ""}`))].join(", ")}. If your school gave you a copy, upload it.
          </span>
        </p>
      )}
    </Card>
  );
}

/** Downloads every Pearson document of a unit now, so they open without a connection. */
function SaveOffline({ items }: { items: ResourceListItem[] }) {
  const qc = useQueryClient();
  const missing = items.filter((r) => !r.stored);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancelled = useRef(false);

  const run = async () => {
    cancelled.current = false;
    setError(null);
    const files = [...new Set(missing.map((r) => r.fileId))];
    setProgress({ done: 0, total: files.length });
    try {
      for (let i = 0; i < files.length; i++) {
        if (cancelled.current) break;
        await api.post(`/api/files/${files[i]}/download`);
        setProgress({ done: i + 1, total: files.length });
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setProgress(null);
      void qc.invalidateQueries({ queryKey: ["resources"] });
    }
  };

  if (progress)
    return (
      <span className="flex items-center gap-2 text-xs text-slate-500">
        Downloading {progress.done + 1 > progress.total ? progress.total : progress.done + 1} of {progress.total}…
        <Button size="sm" variant="ghost" onClick={() => (cancelled.current = true)}>
          Stop
        </Button>
      </span>
    );
  if (missing.length === 0) return <span className="text-xs text-emerald-700 dark:text-emerald-400">All on this device</span>;
  return (
    <span className="flex items-center gap-2">
      {error && (
        <span className="max-w-xs text-xs text-rose-700 dark:text-rose-400" role="alert">
          {error}
        </span>
      )}
      <Button size="sm" icon={<CloudDownload className="size-4" />} onClick={() => void run()}>
        Save for offline ({missing.length})
      </Button>
    </span>
  );
}
