import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { AiStatus, Curriculum, CurriculumUnit, Settings } from "./types";

// Shared queries. Pages use useQuery directly for their own data.

export function useCurriculum() {
  return useQuery({ queryKey: ["curriculum"], queryFn: () => api.get<Curriculum>("/api/curriculum"), staleTime: 60_000 });
}

/** Units the student takes (included or optional), in curriculum order. */
export function useStudyUnits() {
  const q = useCurriculum();
  const units: CurriculumUnit[] = q.data ? q.data.subjects.flatMap((s) => s.units.filter((u) => u.status !== "excluded")) : [];
  return { ...q, units };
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
    for (const key of ["dashboard", "progress", "profile", "curriculum", "unit", "topic", "history", "attempts", "mistakes", "flashcard-stats", "questions", "question", "session", "sessions", "documents", "booklet", "booklets"]) {
      void qc.invalidateQueries({ queryKey: [key] });
    }
  };
}
