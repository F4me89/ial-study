import { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { SelfMark } from "@shared/constants";
import { api, errorMessage, uploadFile } from "../../lib/api";
import { useRefreshStudyData } from "../../lib/queries";
import { waitForSync } from "../../lib/sync";
import type { Attempt, AttemptDetail, BookletAttempt } from "../../lib/types";
import { canvasToJpeg } from "../workspace/rasterise";
import { addedPages, questionPictures, solutionPictures, workingPictures, workingRegions, type BookletItem, type Paper } from "./pictures";

// Marks one booklet question at a time. The work is kept here, above the marking panel, so the
// student can close the panel and carry on writing while the AI reads and marks.

export interface Job {
  step: "saving" | "reading" | "review" | "marking" | "failed";
  attemptId: string | null;
  error?: string;
}

export interface Answer {
  typed: string;
  /** Send full pages, for writing that strayed into another question's space. */
  whole: boolean;
}

export function useMarking(documentId: string, paper: () => Paper) {
  const qc = useQueryClient();
  const refresh = useRefreshStudyData();
  const [jobs, setJobs] = useState<Record<string, Job>>({});
  /** Questions whose printed pictures are saved, so they are drawn and stored once. */
  const pictured = useRef(new Set<string>());

  const setJob = (questionId: string, job: Job | null) =>
    setJobs((all) => {
      const next = { ...all };
      if (job) next[questionId] = job;
      else delete next[questionId];
      return next;
    });

  const update = (attemptId?: string) => {
    if (attemptId) void qc.invalidateQueries({ queryKey: ["attempt", attemptId] });
    refresh();
  };

  const upload = async (canvases: HTMLCanvasElement[], name: string) => {
    const ids: string[] = [];
    for (const c of canvases) ids.push((await uploadFile(await canvasToJpeg(c), `${name}.jpg`)).id);
    return ids;
  };

  const picturesOf = async (q: BookletItem) => {
    const p = paper();
    return { questionImageIds: await upload(await questionPictures(p, q), `${q.title} question`), solutionImageIds: await upload(await solutionPictures(p, q), `${q.title} solution`) };
  };

  /** Stores the printed question and solution with the question, for the AI marker and the tutor. */
  const savePictures = useCallback(async (q: BookletItem) => {
    if (pictured.current.has(q.id) || q.layout.questionImages?.length) return;
    await api.post(`/api/questions/${q.id}/images`, await picturesOf(q));
    pictured.current.add(q.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handIn = async (q: BookletItem, answer: Answer, selfMark?: SelfMark) => {
    // The server keeps the original strokes, so they must reach it before the answer does.
    if (!(await waitForSync(documentId, 30000))) throw new Error("Some of your writing has not reached the server yet. It is safe on this device. Try again when you are online.");
    const p = paper();
    const regions = workingRegions(p, q, answer.whole);
    const imageFileIds = await upload(await workingPictures(p, q, answer.whole), q.title);
    const pageIds = [...new Set([...regions.map((r) => r.page.id), ...addedPages(p, q.id).map((x) => x.id)])];
    return api.post<BookletAttempt>(`/api/documents/${documentId}/answers`, { questionId: q.id, pageIds, imageFileIds, typedAnswer: answer.typed.trim() || null, selfMark });
  };

  /** Takes an attempt through reading and marking, stopping when the student has to check the reading. */
  const advance = async (q: BookletItem, attemptId: string) => {
    const { attempt } = await api.get<AttemptDetail>(`/api/attempts/${attemptId}`);
    let status: Attempt["transcriptionStatus"] = attempt.transcriptionStatus;
    if (attempt.imageFileIds.length && (status === "none" || status === "pending")) {
      setJob(q.id, { step: "reading", attemptId });
      const { needsReview } = await api.post<{ needsReview: boolean }>(`/api/attempts/${attemptId}/transcribe`);
      status = needsReview ? "needs_review" : "confirmed";
      update(attemptId);
    }
    if (status === "needs_review") return setJob(q.id, { step: "review", attemptId });
    setJob(q.id, { step: "marking", attemptId });
    await savePictures(q);
    await api.post(`/api/attempts/${attemptId}/mark`);
    setJob(q.id, null);
  };

  const run = async (q: BookletItem, attemptId: string | null, work: () => Promise<string>) => {
    let id = attemptId;
    setJob(q.id, { step: "saving", attemptId: id });
    try {
      id = await work();
      await advance(q, id);
    } catch (err) {
      setJob(q.id, { step: "failed", attemptId: id, error: errorMessage(err) });
    } finally {
      update(id ?? undefined);
    }
  };

  return {
    jobs,
    savePictures,
    /** The AI reads and marks: a new answer, or one already handed in. */
    markWithAi: (q: BookletItem, answer: Answer) => void run(q, null, async () => (await handIn(q, answer)).id),
    continueWithAi: (q: BookletItem, attemptId: string) => void run(q, attemptId, async () => attemptId),
    /** The student's own mark: for a new answer, or changing the mark on one already handed in. */
    markMyself: async (q: BookletItem, mark: SelfMark, target: { attemptId: string } | Answer): Promise<string> => {
      const a = "attemptId" in target ? await api.post<BookletAttempt>(`/api/attempts/${target.attemptId}/self-mark`, { mark }) : await handIn(q, target, mark);
      setJob(q.id, null);
      update(a.id);
      return a.id;
    },
    dismiss: (questionId: string) => setJob(questionId, null),
  };
}

export type Marking = ReturnType<typeof useMarking>;
