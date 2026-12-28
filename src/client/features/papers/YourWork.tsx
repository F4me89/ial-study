import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { PenLine, RotateCcw } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useRefreshStudyData } from "../../lib/queries";
import { updateLocalDocMeta } from "../../lib/db";
import { marks, relative } from "../../lib/format";
import type { DocumentListItem } from "../../lib/types";
import { WORKSPACE_MODE_LABELS, type WorkspaceMode } from "@shared/constants";
import { Button, Card, ErrorNote, LinkButton } from "../../components/ui";

/** Opens a finished paper again and goes to it. Answers handed in before stay as they are. */
export function useReopen() {
  const navigate = useNavigate();
  const refresh = useRefreshStudyData();
  return useMutation({
    mutationFn: async (documentId: string) => {
      await api.post(`/api/documents/${documentId}/reopen`);
      await updateLocalDocMeta(documentId, (m) => {
        m.document.status = "in_progress";
        m.document.submittedAt = null;
      });
      return documentId;
    },
    onSuccess: (documentId) => {
      refresh();
      navigate(`/workspace/${documentId}`);
    },
  });
}

/** How far a paper or question set has got, in a few words. */
export function docProgress(d: DocumentListItem): string {
  const total = d.questionIds.length;
  if (!total) return "Questions not indexed";
  const parts = [`${d.answered} of ${total} submitted`];
  if (d.marked) parts.push(`${marks(d.marksAwarded, d.marksAvailable)} so far`);
  return parts.join(" · ");
}

export function usePaperWork(resourceId: string) {
  return useQuery({ queryKey: ["documents", "resource", resourceId], queryFn: () => api.get<DocumentListItem[]>(`/api/documents${qs({ resourceId, limit: 20 })}`) });
}

/** The student's own copies of a paper: carry on with the open one, or reopen a finished one. */
export function YourWork({ docs }: { docs: DocumentListItem[] }) {
  const reopen = useReopen();
  if (!docs.length) return null;
  const firstOpen = docs.find((d) => d.status === "in_progress");
  return (
    <Card title="Your work on this paper">
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {docs.map((d) => (
          <li key={d.id} className="py-2.5 first:pt-0 last:pb-0">
            <div className="text-sm font-medium">{WORKSPACE_MODE_LABELS[d.mode as WorkspaceMode] ?? d.mode}</div>
            <div className="text-xs text-slate-500">
              {docProgress(d)} · {d.status === "in_progress" ? `opened ${relative(d.lastOpenedAt)}` : `finished ${relative(d.submittedAt ?? d.updatedAt)}`}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {d.status === "in_progress" ? (
                <LinkButton to={`/workspace/${d.id}`} variant={d === firstOpen ? "primary" : "secondary"} icon={<PenLine className="size-4" />}>
                  Continue
                </LinkButton>
              ) : (
                <Button icon={<RotateCcw className="size-4" />} loading={reopen.isPending && reopen.variables === d.id} onClick={() => reopen.mutate(d.id)}>
                  Reopen
                </Button>
              )}
              {d.answered > 0 && (
                <LinkButton variant="ghost" to={`/workspace/${d.id}/submitted`}>
                  See marking
                </LinkButton>
              )}
            </div>
          </li>
        ))}
      </ul>
      <ErrorNote error={reopen.error} className="mt-2" />
    </Card>
  );
}
