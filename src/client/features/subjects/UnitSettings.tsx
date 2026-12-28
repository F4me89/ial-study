import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { api } from "../../lib/api";
import { useCurriculum, useSubject } from "../../lib/queries";
import type { CurriculumUnit } from "../../lib/types";
import { Button, ErrorNote, Input, Modal, Notice, Select } from "../../components/ui";

/** Which units of the subject the student takes, their options and exam dates. */
export function UnitSettings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { subject } = useSubject();
  const all = useCurriculum().data?.warnings ?? [];
  if (!subject) return null;
  // Each warning starts with its subject's name.
  const prefix = `${subject.name}: `;
  const warnings = all.filter((w) => w.startsWith(prefix)).map((w) => w.slice(prefix.length));
  return (
    <Modal open={open} onClose={onClose} wide title={`${subject.name} units`} footer={<Button onClick={onClose}>Done</Button>}>
      {warnings.length > 0 && (
        <Notice tone="warning" className="mb-3">
          <p className="font-semibold">Check your unit choices:</p>
          <ul className="mt-1 list-disc pl-5">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Notice>
      )}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {subject.units.map((u) => (
          <UnitRow key={u.id} unit={u} />
        ))}
      </ul>
      {subject.structure && subject.structure.length > 0 && (
        <div className="mt-3 text-xs text-slate-500">
          {subject.structure.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
      {subject.specificationUrl && (
        <a href={subject.specificationUrl} target="_blank" rel="noreferrer noopener" className="mt-3 inline-flex items-center gap-1 text-sm text-indigo-700 dark:text-indigo-300">
          Pearson specification ({subject.qualificationCode}) <ExternalLink className="size-3.5" aria-hidden />
        </a>
      )}
    </Modal>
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
    <li className={`flex flex-col gap-2 py-3 ${excluded ? "opacity-60" : ""}`}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{u.shortCode}</span>
          <span className="text-slate-700 dark:text-slate-300">{u.name}</span>
        </div>
        {u.statusNote && <p className="mt-0.5 text-xs text-slate-500">{u.statusNote}</p>}
        {u.progress.optionNotSelected && !excluded && <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">Choose the option you study to see its topics.</p>}
      </div>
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
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          Exam date
          <Input aria-label={`${u.shortCode} exam date`} type="date" className="w-40" value={u.examDate ?? ""} onChange={(e) => update.mutate({ examDate: e.target.value || null })} title="Exam date" />
        </label>
      </div>
      <ErrorNote error={update.error} />
    </li>
  );
}
