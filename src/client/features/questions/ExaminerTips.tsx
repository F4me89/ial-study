import type { ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Lightbulb } from "lucide-react";
import { api } from "../../lib/api";
import { useAiReady } from "../../lib/queries";
import type { QuestionDetail } from "../../lib/types";
import { AiLabel } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { Button, ErrorNote } from "../../components/ui";

/** What Pearson's examiners said about a question. The AI reads the report only when asked, once per question. */
export function ExaminerTips({ questionId, tips }: { questionId: string; tips: QuestionDetail["examinerTips"] }) {
  const qc = useQueryClient();
  const ai = useAiReady();
  const write = useMutation({
    mutationFn: () => api.post(`/api/questions/${questionId}/examiner-tips`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["question", questionId] });
      void qc.invalidateQueries({ queryKey: ["attempt"] });
      void qc.invalidateQueries({ queryKey: ["ai-usage"] });
    },
  });

  if (!tips) {
    return (
      <div>
        <Button icon={<Lightbulb className="size-4" />} loading={write.isPending} disabled={!ai.ready} onClick={() => write.mutate()}>
          Examiner tips
        </Button>
        <p className="mt-1 text-xs text-slate-500">The AI reads what Pearson's examiners wrote about this question and sums it up. It does this once, then keeps the result.</p>
        <ErrorNote error={write.error} className="mt-2" />
      </div>
    );
  }
  return (
    <section aria-label="Examiner tips" className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/40 p-4 dark:border-violet-900 dark:bg-violet-950/30">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold">Examiner tips</h3>
        <AiLabel model={tips.model} what="AI summary of Pearson's examiner report" />
      </div>
      {tips.found ? (
        <>
          <Tips title="Where marks were lost" items={tips.lostMarks} />
          <Tips title="What good answers did" items={tips.didWell} />
          <Tips title="In the exam" items={tips.advice} />
        </>
      ) : (
        <p className="text-sm text-slate-600 dark:text-slate-400">The examiner report says nothing about this question.</p>
      )}
    </section>
  );
}

function Tips({ title, items }: { title: string; items: string[] }): ReactNode {
  if (!items.length) return null;
  return (
    <div>
      <h4 className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">{title}</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {items.map((x) => (
          <li key={x}>
            <Markdown inline>{x}</Markdown>
          </li>
        ))}
      </ul>
    </div>
  );
}
