import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { api } from "../../lib/api";
import { useCurriculum } from "../../lib/queries";
import { useScreenContext } from "../../lib/store";
import { pct } from "../../lib/format";
import type { CurriculumUnit } from "../../lib/types";
import { LevelBadge, SubjectDot, SUBJECT_COLORS, VerificationBadge } from "../../components/badges";
import { Card, ErrorNote, Input, Notice, PageHeader, PageLoading, ProgressBar, Select } from "../../components/ui";

export function SubjectsPage() {
  useScreenContext({ screen: "Subjects overview" });
  const q = useCurriculum();
  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} />;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader title="Subjects" subtitle="Pearson Edexcel International Advanced Level. Each unit is separate, with its own topics, questions, papers, flashcards and progress." />
      {q.data.warnings.length > 0 && (
        <Notice tone="warning" className="mb-5">
          <p className="font-semibold">Check your unit choices:</p>
          <ul className="mt-1 list-disc pl-5">
            {q.data.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Notice>
      )}
      <div className="space-y-6">
        {q.data.subjects.map((s) => (
          <Card
            key={s.id}
            padded={false}
            title={
              <span className="flex items-center gap-2">
                <SubjectDot subjectId={s.id} />
                {s.name}
                <span className="font-normal text-slate-500">
                  {s.qualification} · {s.qualificationCode}
                </span>
              </span>
            }
            actions={
              s.specificationUrl && (
                <a href={s.specificationUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-sm text-indigo-700 dark:text-indigo-300">
                  Specification <ExternalLink className="size-3.5" />
                </a>
              )
            }
          >
            {s.structure && s.structure.length > 0 && (
              <div className={`${SUBJECT_COLORS[s.id]?.soft ?? ""} px-4 py-2 text-xs text-slate-700 dark:text-slate-300`}>
                {s.structure.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {s.units.map((u) => (
                <UnitRow key={u.id} unit={u} />
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}

function UnitRow({ unit: u }: { unit: CurriculumUnit }) {
  const qc = useQueryClient();
  const update = useMutation({
    mutationFn: (patch: Record<string, unknown>) => api.patch(`/api/units/${u.id}`, patch),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["curriculum"] });
      void qc.invalidateQueries({ queryKey: ["unit", u.id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
  const excluded = u.status === "excluded";
  return (
    <li className={`flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center ${excluded ? "opacity-60" : ""}`}>
      <Link to={`/units/${u.id}`} className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{u.shortCode}</span>
          <span className="text-slate-700 dark:text-slate-300">{u.name}</span>
          <LevelBadge level={u.level} />
          <span className="font-mono text-xs text-slate-500">{u.id}</span>
          <VerificationBadge verification={u.verification} />
        </div>
        {u.statusNote && <p className="mt-0.5 text-xs text-slate-500">{u.statusNote}</p>}
        {!excluded && (
          <div className="mt-2 flex max-w-md items-center gap-2">
            <ProgressBar value={u.progress.coverage} label={`${u.shortCode} coverage`} />
            <span className="w-28 shrink-0 text-xs text-slate-500">{pct(u.progress.coverage)} understood</span>
          </div>
        )}
        {u.progress.optionNotSelected && !excluded && <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">Choose the option you study to see its topics.</p>}
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        {u.options.length > 0 && (
          <Select aria-label={`${u.shortCode} option`} className="w-56" value={u.selectedOption ?? ""} onChange={(e) => update.mutate({ selectedOption: e.target.value || null })} disabled={update.isPending}>
            <option value="">Choose option…</option>
            {u.options.map((o) => (
              <option key={o.code} value={o.code}>
                {o.code}: {o.title}
              </option>
            ))}
          </Select>
        )}
        <Select aria-label={`${u.shortCode} status`} className="w-36" value={u.status} onChange={(e) => update.mutate({ status: e.target.value })} disabled={update.isPending}>
          <option value="included">Taking</option>
          <option value="optional">Maybe</option>
          <option value="excluded">Not taking</option>
        </Select>
        <Input aria-label={`${u.shortCode} exam date`} type="date" className="w-40" value={u.examDate ?? ""} onChange={(e) => update.mutate({ examDate: e.target.value || null })} title="Exam date" />
      </div>
      <ErrorNote error={update.error} />
    </li>
  );
}
