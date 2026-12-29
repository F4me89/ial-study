import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { clsx } from "clsx";
import { Check, ChevronDown } from "lucide-react";
import { api } from "../lib/api";
import { useSubject, useVisibleSubjects } from "../lib/queries";
import { useUi } from "../lib/store";
import type { CurriculumSubject } from "../lib/types";
import { SubjectDot } from "./badges";
import { ErrorNote, PageLoading } from "./ui";

/** Changes the subject the whole app shows, and remembers it on the device and in the student's settings. */
export function useChooseSubject() {
  const navigate = useNavigate();
  const setSubject = useUi((s) => s.setSubject);
  const save = useMutation({ mutationFn: (id: string) => api.patch("/api/settings", { "study.subject": id }) });
  return (id: string) => {
    setSubject(id);
    save.mutate(id);
    navigate("/");
  };
}

const takenUnits = (s: CurriculumSubject) => s.units.filter((u) => u.status !== "excluded").map((u) => u.shortCode);

/** The subject in use, with a menu to change it. */
export function SubjectSwitcher({ compact }: { compact?: boolean }) {
  const { subject } = useSubject();
  const { subjects } = useVisibleSubjects();
  const choose = useChooseSubject();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  if (!subject) return null;
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Subject: ${subject.name}. Change subject`}
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "touch-target flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800",
          !compact && "w-full",
        )}
      >
        <SubjectDot subjectId={subject.id} />
        <span className="min-w-0 flex-1 truncate text-left">{subject.name}</span>
        <ChevronDown className="size-4 shrink-0 text-slate-400" aria-hidden />
      </button>
      {open && (
        <div role="menu" aria-label="Subjects" className="absolute left-0 top-full z-50 mt-1 max-h-[70vh] w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          {subjects.map((s) => (
            <button
              key={s.id}
              type="button"
              role="menuitemradio"
              aria-checked={s.id === subject.id}
              onClick={() => {
                setOpen(false);
                if (s.id !== subject.id) choose(s.id);
              }}
              className="touch-target flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <SubjectDot subjectId={s.id} />
              <span className="flex-1">{s.name}</span>
              {s.id === subject.id && <Check className="size-4 text-indigo-600" aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Shown once, before a subject has been chosen. */
export function ChooseSubject() {
  const q = useVisibleSubjects();
  const choose = useChooseSubject();
  if (q.isLoading) return <PageLoading />;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Which subject are you studying?</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600 dark:text-slate-400">The app shows one subject at a time. You can change it whenever you like from the subject button.</p>
      <ErrorNote error={q.error} retry={() => void q.refetch()} />
      <div className="grid gap-3 sm:grid-cols-2">
        {q.subjects.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => choose(s.id)}
            className="touch-target flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
          >
            <SubjectDot subjectId={s.id} className="size-4" />
            <span className="min-w-0">
              <span className="block font-semibold">{s.name}</span>
              <span className="block text-xs text-slate-500">{takenUnits(s).join(", ")}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
        A subject missing? Choose which ones to show in{" "}
        <Link to="/settings" className="text-indigo-700 underline dark:text-indigo-300">
          Settings
        </Link>
        .
      </p>
    </div>
  );
}
