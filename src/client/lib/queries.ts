import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useUi } from "./store";
import { DEFAULT_SUBJECTS } from "@shared/subjects";
import type { AiStatus, Curriculum, CurriculumUnit, Settings } from "./types";

// Shared queries. Pages use useQuery directly for their own data.

export function useCurriculum() {
  return useQuery({ queryKey: ["curriculum"], queryFn: () => api.get<Curriculum>("/api/curriculum"), staleTime: 60_000 });
}

/** The subject the app is showing. Empty until one is chosen, when only the chooser is on screen. */
export function useSubjectId(): string {
  return useUi((s) => s.subjectId) ?? "";
}

export function useSubject() {
  const id = useSubjectId();
  const q = useCurriculum();
  return { ...q, subject: q.data?.subjects.find((s) => s.id === id) ?? null };
}

/** The subjects the student wants to see. The one in use is always among them. */
export function useVisibleSubjects() {
  const q = useCurriculum();
  const settings = useSettings();
  const current = useSubjectId();
  const shown = settings.data?.["study.visibleSubjects"] ?? DEFAULT_SUBJECTS;
  return { ...q, isLoading: q.isLoading || settings.isLoading, subjects: q.data?.subjects.filter((s) => shown.includes(s.id) || s.id === current) ?? [] };
}

/** Units of the chosen subject that the student takes (included or optional), in curriculum order. */
export function useStudyUnits() {
  const { subject, ...q } = useSubject();
  const units = useMemo<CurriculumUnit[]>(() => subject?.units.filter((u) => u.status !== "excluded") ?? [], [subject]);
  return { ...q, units };
}

/** The unit to show when a page covers one unit at a time: the one asked for, the one last seen, or the first. */
export function useCurrentUnit(asked?: string | null) {
  const { units, ...q } = useStudyUnits();
  const subjectId = useSubjectId();
  const last = useUi((s) => s.lastUnit)[subjectId];
  const unit = units.find((u) => u.id === asked) ?? units.find((u) => u.id === last) ?? units.find((u) => u.status === "included") ?? units[0] ?? null;
  return { ...q, units, unit };
}

export function useUnitLookup() {
  const q = useCurriculum();
  const map = new Map<string, CurriculumUnit>();
  for (const s of q.data?.subjects ?? []) for (const u of s.units) map.set(u.id, u);
  return map;
}

export function useAiStatus() {
  return useQuery({ queryKey: ["ai-status"], queryFn: () => api.get<AiStatus>("/api/ai/status"), staleTime: 5 * 60_000 });
}

/** True when AI requests can be made (an API key is configured). */
export function useAiReady() {
  const q = useAiStatus();
  return { ready: Boolean(q.data?.configured), status: q.data, loading: q.isLoading };
}

export function useSettings() {
  return useQuery({ queryKey: ["settings"], queryFn: () => api.get<Settings>("/api/settings"), staleTime: 5 * 60_000 });
}

/** Invalidates everything that summarises the student's work (after marking, reviews, lessons). */
export function useRefreshStudyData() {
  const qc = useQueryClient();
  return () => {
    for (const key of ["dashboard", "progress", "profile", "curriculum", "unit", "topic", "history", "attempts", "mistakes", "flashcard-stats", "questions", "question", "session", "sessions", "documents", "booklet", "booklets", "topical"]) {
      void qc.invalidateQueries({ queryKey: [key] });
    }
  };
}
