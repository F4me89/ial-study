import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, Upload } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useStudyUnits } from "../../lib/queries";
import { useScreenContext } from "../../lib/store";
import { plural } from "../../lib/format";
import type { ResourceListItem } from "../../lib/types";
import { RESOURCE_KIND_LABELS, type ResourceKind } from "@shared/constants";
import { Badge, UnitTag } from "../../components/badges";
import { Button, Card, EmptyState, ErrorNote, PageHeader, PageLoading, Select } from "../../components/ui";
import { UploadDialog } from "./UploadDialog";

const INDEX_LABELS: Record<string, string> = { none: "Not indexed", pending: "Indexing…", done: "Indexed", failed: "Indexing failed" };

export function PapersPage() {
  const [params, setParams] = useSearchParams();
  const unitFilter = params.get("unit") ?? "";
  const kindFilter = (params.get("kind") ?? "") as ResourceKind | "";
  const { units } = useStudyUnits();
  const [uploading, setUploading] = useState(false);
  useScreenContext({ screen: "Past papers", unitId: unitFilter || null });

  const list = useQuery({
    queryKey: ["resources", unitFilter, kindFilter],
    queryFn: () => api.get<ResourceListItem[]>(`/api/resources${qs({ unitId: unitFilter, kind: kindFilter })}`),
  });

  const groups = useMemo(() => {
    const map = new Map<string, ResourceListItem[]>();
    for (const r of list.data ?? []) {
      const key = r.unitId ?? "";
      map.set(key, [...(map.get(key) ?? []), r]);
    }
    return [...map.entries()];
  }, [list.data]);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Past papers"
        subtitle="Papers, mark schemes and examiner reports you upload. Pearson publishes IAL past papers on its qualifications website: download them there, then upload them here."
        actions={
          <Button variant="primary" icon={<Upload className="size-4" />} onClick={() => setUploading(true)}>
            Upload a document
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Select aria-label="Unit" value={unitFilter} onChange={(e) => setParam("unit", e.target.value)} className="w-auto">
          <option value="">All units</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.shortCode} {u.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Type" value={kindFilter} onChange={(e) => setParam("kind", e.target.value)} className="w-auto">
          <option value="">All types</option>
          {Object.entries(RESOURCE_KIND_LABELS).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </Select>
      </div>

      <ErrorNote error={list.error} retry={() => void list.refetch()} />
      {list.isLoading ? (
        <PageLoading />
      ) : groups.length === 0 ? (
        <EmptyState
          title="No documents yet"
          icon={<FileText className="size-8" />}
          action={
            <Button variant="primary" icon={<Upload className="size-4" />} onClick={() => setUploading(true)}>
              Upload a document
            </Button>
          }
        >
          Upload a question paper and its mark scheme. Then index the paper (with AI, or by entering each question's pages yourself) so its questions appear in the question bank and can be answered in the workspace.
        </EmptyState>
      ) : (
        <div className="space-y-5">
          {groups.map(([unitId, items]) => {
            const unit = units.find((u) => u.id === unitId);
            return (
              <Card
                key={unitId || "none"}
                title={
                  unit ? (
                    <span className="flex items-center gap-2">
                      <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />
                      {unit.name}
                    </span>
                  ) : (
                    "No unit"
                  )
                }
                padded={false}
              >
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((r) => (
                    <li key={r.id}>
                      <Link to={`/papers/${r.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <FileText className="size-5 shrink-0 text-slate-400" aria-hidden />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium">{r.title}</div>
                          <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500">
                            <span>{RESOURCE_KIND_LABELS[r.kind as ResourceKind] ?? r.kind}</span>
                            {r.pageCount && <span>{plural(r.pageCount, "page")}</span>}
                            {r.kind === "question_paper" && <span>{plural(r.questionCount, "question")} indexed</span>}
                            {r.kind === "question_paper" && !r.markSchemeId && <span className="text-amber-700 dark:text-amber-400">No mark scheme linked</span>}
                            {r.attemptCount > 0 && <span>{plural(r.attemptCount, "answer")}</span>}
                          </div>
                        </div>
                        <Badge className={r.isOfficial ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}>{r.isOfficial ? "Official" : "Your upload"}</Badge>
                        {(r.kind === "question_paper" || r.kind === "mark_scheme") && (
                          <Badge className={r.indexingStatus === "failed" ? "bg-rose-50 text-rose-800" : r.indexingStatus === "done" ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}>
                            {r.indexingStatus === "none" && r.questionCount > 0 ? "Indexed by hand" : (INDEX_LABELS[r.indexingStatus] ?? r.indexingStatus)}
                          </Badge>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
      <UploadDialog open={uploading} onClose={() => setUploading(false)} preset={unitFilter ? { unitId: unitFilter } : undefined} />
    </div>
  );
}
