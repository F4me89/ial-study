import { create } from "zustand";
import { useEffect } from "react";

// UI state shared across pages: the tutor panel, what is on screen (sent to the tutor with each
// message), and the study session in progress.

export interface ScreenContext {
  screen: string;
  subjectId?: string | null;
  unitId?: string | null;
  topicId?: string | null;
  questionId?: string | null;
  attemptId?: string | null;
  documentId?: string | null;
  mode?: string | null;
  note?: string | null;
}

interface UiState {
  /** The one subject the app is showing. Null until the student has chosen. */
  subjectId: string | null;
  /** Changes the subject. The tutor chat and study session of the old subject are put away. */
  setSubject: (id: string, opts?: { keepScreen?: boolean }) => void;
  /** The unit last looked at in each subject, so Topics and Papers open where the student left off. */
  lastUnit: Record<string, string>;
  setLastUnit: (subjectId: string, unitId: string) => void;
  tutorOpen: boolean;
  setTutorOpen: (open: boolean) => void;
  toggleTutor: () => void;
  /** Conversation shown in the tutor panel. */
  conversationId: string | null;
  setConversationId: (id: string | null) => void;
  screen: ScreenContext;
  setScreen: (ctx: ScreenContext) => void;
  /** Learning session the student is working in, if any. */
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  /** Hides navigation for full-screen writing. */
  focusMode: boolean;
  setFocusMode: (on: boolean) => void;
  /** A request from a page to open the tutor with a fresh conversation about something. */
  tutorRequest: { key: number; title?: string; prompt?: string; link: Partial<Record<"unitId" | "topicId" | "questionId" | "attemptId", string | null>> } | null;
  askTutor: (link: Partial<Record<"unitId" | "topicId" | "questionId" | "attemptId", string | null>>, opts?: { title?: string; prompt?: string }) => void;
  clearTutorRequest: () => void;
  /** Set by the workspace: renders and uploads the current page so the tutor can see the working. */
  captureWorking: (() => Promise<string[]>) | null;
  setCaptureWorking: (fn: (() => Promise<string[]>) | null) => void;
  /** Set by a booklet: saves a picture of the question on screen, so the tutor can read it. */
  shareQuestion: (() => Promise<void>) | null;
  setShareQuestion: (fn: (() => Promise<void>) | null) => void;
}

const stored = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const store = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // storage unavailable (private browsing): state lasts for this visit only
  }
};

function storedUnits(): Record<string, string> {
  try {
    const v = JSON.parse(stored("ui.lastUnit") ?? "{}") as unknown;
    return v && typeof v === "object" ? (v as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export const useUi = create<UiState>((set) => ({
  subjectId: stored("ui.subjectId"),
  setSubject: (id, opts) => {
    store("ui.subjectId", id);
    store("ui.conversationId", null);
    store("ui.sessionId", null);
    set({ subjectId: id, conversationId: null, sessionId: null, tutorRequest: null, ...(opts?.keepScreen ? {} : { screen: { screen: "Home" } }) });
  },
  lastUnit: storedUnits(),
  setLastUnit: (subjectId, unitId) =>
    set((s) => {
      if (s.lastUnit[subjectId] === unitId) return s;
      const lastUnit = { ...s.lastUnit, [subjectId]: unitId };
      store("ui.lastUnit", JSON.stringify(lastUnit));
      return { lastUnit };
    }),
  tutorOpen: stored("ui.tutorOpen") === "1",
  setTutorOpen: (open) => {
    store("ui.tutorOpen", open ? "1" : "0");
    set({ tutorOpen: open });
  },
  toggleTutor: () =>
    set((s) => {
      store("ui.tutorOpen", s.tutorOpen ? "0" : "1");
      return { tutorOpen: !s.tutorOpen };
    }),
  conversationId: stored("ui.conversationId"),
  setConversationId: (id) => {
    store("ui.conversationId", id);
    set({ conversationId: id });
  },
  screen: { screen: "Home" },
  setScreen: (ctx) => set({ screen: ctx }),
  sessionId: stored("ui.sessionId"),
  setSessionId: (id) => {
    store("ui.sessionId", id);
    set({ sessionId: id });
  },
  focusMode: false,
  setFocusMode: (on) => set({ focusMode: on }),
  tutorRequest: null,
  askTutor: (link, opts) => {
    store("ui.tutorOpen", "1");
    set({ tutorOpen: true, tutorRequest: { key: Date.now(), link, title: opts?.title, prompt: opts?.prompt } });
  },
  clearTutorRequest: () => set({ tutorRequest: null }),
  captureWorking: null,
  setCaptureWorking: (fn) => set({ captureWorking: fn }),
  shareQuestion: null,
  setShareQuestion: (fn) => set({ shareQuestion: fn }),
}));

/** Pages call this so the tutor knows what the student is looking at. */
export function useScreenContext(ctx: ScreenContext) {
  const setScreen = useUi((s) => s.setScreen);
  const key = JSON.stringify(ctx);
  useEffect(() => {
    setScreen(JSON.parse(key) as ScreenContext);
  }, [key, setScreen]);
}
