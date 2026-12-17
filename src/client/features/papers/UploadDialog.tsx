import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { api } from "../../lib/api";
import { useStudyUnits } from "../../lib/queries";
import { bytes } from "../../lib/format";
import type { Resource } from "../../lib/types";
import { RESOURCE_KIND_LABELS, RESOURCE_KINDS, SERIES, type ResourceKind } from "@shared/constants";
import { Button, Checkbox, ErrorNote, Field, Input, Modal, Select, Textarea } from "../../components/ui";
import { LOCAL } from "../../lib/mode";

const MAX_BYTES = 60 * 1024 * 1024;
const UNIT_REQUIRED: ResourceKind[] = ["question_paper", "mark_scheme", "examiner_report"];

export interface UploadPreset {
  kind?: ResourceKind;
  unitId?: string;
  series?: string;
  year?: number;
  paperCode?: string;
  /** Link the uploaded mark scheme to this paper. */
  markSchemeFor?: string;
  isOfficial?: boolean;
}

/** Upload a PDF you have (a past paper, mark scheme, examiner report or notes) with its details. */
export function UploadDialog({ open, onClose, preset, onUploaded }: { open: boolean; onClose: () => void; preset?: UploadPreset; onUploaded?: (r: Resource) => void }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { units } = useStudyUnits();
  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState<ResourceKind>("question_paper");
  const [unitId, setUnitId] = useState("");
  const [series, setSeries] = useState("");
  const [year, setYear] = useState("");
  const [paperCode, setPaperCode] = useState("");
  const [title, setTitle] = useState("");
  const [official, setOfficial] = useState(false);
  const [notes, setNotes] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setKind(preset?.kind ?? "question_paper");
    setUnitId(preset?.unitId ?? "");
    setSeries(preset?.series ?? "");
    setYear(preset?.year?.toString() ?? "");
    setPaperCode(preset?.paperCode ?? "");
    setTitle("");
    setOfficial(preset?.isOfficial ?? false);
    setNotes("");
    setLocalError(null);
  }, [open, preset]);

  // Suggest the paper code from the unit (for example WMA11/01) when it is empty.
  useEffect(() => {
    const u = units.find((x) => x.id === unitId);
    if (u?.assessment?.paperCode && !paperCode && kind === "question_paper") setPaperCode(u.assessment.paperCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitId]);

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Choose a file.");
      const form = new FormData();
      // Details go before the file: the server reads fields that arrive ahead of the file part.
      form.append("kind", kind);
      if (unitId) form.append("unitId", unitId);
      if (title.trim()) form.append("title", title.trim());
      if (series) form.append("series", series);
      if (year) form.append("year", year);
      if (paperCode.trim()) form.append("paperCode", paperCode.trim());
      form.append("isOfficial", official ? "true" : "false");
      if (notes.trim()) form.append("notes", notes.trim());
      if (preset?.markSchemeFor) form.append("markSchemeFor", preset.markSchemeFor);
      form.append("file", file, file.name);
      return api.upload<Resource>("/api/resources", form);
    },
    onSuccess: (r) => {
      void qc.invalidateQueries({ queryKey: ["resources"] });
      void qc.invalidateQueries({ queryKey: ["resource"] });
      onClose();
      if (onUploaded) onUploaded(r);
      else navigate(`/papers/${r.id}`);
    },
  });

  const pick = (f: File | null) => {
    setLocalError(null);
    if (!f) return setFile(null);
    if (f.size > MAX_BYTES) return setLocalError(`That file is ${bytes(f.size)}. The limit is 60 MB.`);
    if (f.type && f.type !== "application/pdf" && !f.type.startsWith("image/")) return setLocalError("Upload a PDF (or an image).");
    setFile(f);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title="Upload a document"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" icon={<Upload className="size-4" />} disabled={!file || (UNIT_REQUIRED.includes(kind) && !unitId)} loading={upload.isPending} onClick={() => upload.mutate()}>
            Upload
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="File" hint={LOCAL ? "PDF up to 60 MB. It is stored on this iPad only." : "PDF up to 60 MB. It is stored on your own server and in this device's cache, nowhere else."}>
          {(id) => <input id={id} type="file" accept="application/pdf,image/*" onChange={(e) => pick(e.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-300" />}
        </Field>
        {localError && <p className="text-sm text-rose-700">{localError}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type">
            {(id) => (
              <Select id={id} value={kind} onChange={(e) => setKind(e.target.value as ResourceKind)}>
                {RESOURCE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {RESOURCE_KIND_LABELS[k]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Unit" hint={kind === "question_paper" || kind === "mark_scheme" ? "Needed to index the questions." : undefined}>
            {(id) => (
              <Select id={id} value={unitId} onChange={(e) => setUnitId(e.target.value)}>
                <option value="">Choose a unit</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortCode} {u.name} ({u.id})
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Exam series">
            {(id) => (
              <Select id={id} value={series} onChange={(e) => setSeries(e.target.value)}>
                <option value="">Not stated</option>
                {SERIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Year">{(id) => <Input id={id} type="number" min={2000} max={2100} placeholder="For example 2023" value={year} onChange={(e) => setYear(e.target.value)} />}</Field>
          <Field label="Paper code" hint="As printed on the front cover, for example WMA11/01.">
            {(id) => <Input id={id} value={paperCode} maxLength={40} onChange={(e) => setPaperCode(e.target.value)} />}
          </Field>
          <Field label="Title (optional)" hint="Left empty, the title is built from the details above.">
            {(id) => <Input id={id} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />}
          </Field>
        </div>
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <Checkbox checked={official} onChange={setOfficial} label="This is an official Pearson document" />
          <p className="mt-1 pl-7 text-xs text-slate-500">
            Tick this only for a genuine Pearson paper, mark scheme or examiner report that you obtained yourself, for example from the Pearson website or your school. Its questions are then labelled official. Leave it unticked for anything else, such as revision guides or your own notes.
          </p>
        </div>
        <Field label="Notes (optional)">{(id) => <Textarea id={id} rows={2} value={notes} maxLength={2000} onChange={(e) => setNotes(e.target.value)} />}</Field>
        <ErrorNote error={upload.error} />
      </div>
    </Modal>
  );
}
