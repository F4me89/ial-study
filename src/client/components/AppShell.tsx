import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clsx } from "clsx";
import { BookOpen, FileText, GraduationCap, House, Layers, LogOut, Menu, Settings, Sparkles, TrendingUp, X } from "lucide-react";
import { api } from "../lib/api";
import { signOut as endSession } from "../lib/account";
import { useUi } from "../lib/store";
import { useAiStatus, useSettings, useSubject, useUnitLookup } from "../lib/queries";
import type { SessionActivity } from "../lib/types";
import { LEARNING_MODE_LABELS, type LearningMode } from "@shared/constants";
import { ChooseSubject, SubjectSwitcher } from "./SubjectSwitcher";
import { SyncIndicator } from "./SyncIndicator";
import { TutorPanel } from "./TutorPanel";
import { Button, IconButton, PageLoading } from "./ui";
import { LOCAL } from "../lib/mode";

const NAV = [
  { to: "/", label: "Home", icon: House, here: /^\/$/ },
  { to: "/topics", label: "Topics", icon: BookOpen, here: /^\/(topics|units|questions|booklets)(\/|$)/ },
  { to: "/papers", label: "Papers", icon: FileText, here: /^\/papers(\/|$)/ },
  { to: "/flashcards", label: "Flashcards", icon: Layers, here: /^\/flashcards(\/|$)/ },
  { to: "/progress", label: "Progress", icon: TrendingUp, here: /^\/(progress|attempts)(\/|$)/ },
];

function useWide(min: number) {
  const [wide, setWide] = useState(() => window.matchMedia(`(min-width: ${min}px)`).matches);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${min}px)`);
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [min]);
  return wide;
}

/** Pages that cover a whole subject, so they need one to be chosen first. */
const SUBJECT_PAGES = /^\/(|topics|questions|papers|flashcards(\/review)?|progress(\/history)?)\/?$/;

/**
 * Keeps the subject in step with the page. A page about something in another subject (a link, the
 * back button) switches the app to that subject, so the two are never mixed. A device that has no
 * subject yet takes the one saved in the student's settings.
 */
function useSubjectSync() {
  const { subjectId, setSubject, screen } = useUi();
  const units = useUnitLookup();
  const { data } = useSubject();
  const settings = useSettings();
  const saved = settings.data?.["study.subject"];
  const pageSubject = screen.unitId ? units.get(screen.unitId)?.subjectId : screen.subjectId;
  useEffect(() => {
    if (pageSubject && pageSubject !== subjectId) setSubject(pageSubject, { keepScreen: true });
    // Only when the page changes: choosing another subject leaves the page first.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, pageSubject]);
  useEffect(() => {
    if (!subjectId && saved) setSubject(saved, { keepScreen: true });
  }, [subjectId, saved, setSubject]);
  const known = !data || data.subjects.some((s) => s.id === subjectId);
  return { chosen: Boolean(subjectId) && known, loading: !subjectId && settings.isLoading };
}

export function AppShell({ username, onSignedOut }: { username: string; onSignedOut: () => void }) {
  const { tutorOpen, toggleTutor, focusMode } = useUi();
  const [drawer, setDrawer] = useState(false);
  const location = useLocation();
  const dockTutor = useWide(1280);
  const ai = useAiStatus();
  const subject = useSubjectSync();
  const needsSubject = !subject.chosen && SUBJECT_PAGES.test(location.pathname);

  useEffect(() => setDrawer(false), [location.pathname]);
  const writing = /^\/workspace\/[^/]+\/?$/.test(location.pathname);

  // Ends the session on the server, or keeps the sign-out to send later when there is no connection.
  const signOut = useMutation({
    mutationFn: endSession,
    onSettled: onSignedOut,
  });

  const nav = (compact: boolean) => (
    <nav className="flex flex-col gap-0.5" aria-label="Main">
      {NAV.map((n) => (
        <Link
          key={n.to}
          to={n.to}
          aria-current={n.here.test(location.pathname) ? "page" : undefined}
          className={clsx(
            "touch-target flex items-center rounded-xl font-medium transition-colors",
            compact ? "flex-col gap-1 px-1 py-2.5 text-[11px]" : "h-11 gap-3 px-3 text-sm",
            n.here.test(location.pathname) ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
          )}
        >
          <n.icon className={compact ? "size-6" : "size-[18px]"} aria-hidden />
          <span className={compact ? "text-center leading-tight" : ""}>{n.label}</span>
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex h-dvh overflow-hidden">
      {!focusMode && (
        <>
          {/* Full sidebar on wide screens, icon rail on tablets in portrait and while writing. */}
          <aside className={clsx("hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white px-3 py-4 dark:border-slate-800 dark:bg-slate-900", !writing && "lg:flex")}>
            <Brand />
            <div className="mt-6 flex-1 overflow-y-auto">{nav(false)}</div>
            <SidebarFooter username={username} aiConfigured={ai.data?.configured} onSignOut={() => signOut.mutate()} />
          </aside>
          <aside className={clsx("hidden w-[76px] shrink-0 flex-col items-stretch border-r border-slate-200 bg-white px-1.5 py-3 md:flex dark:border-slate-800 dark:bg-slate-900", !writing && "lg:hidden")}>
            <div className="mb-3 flex justify-center">
              <GraduationCap className="size-7 text-indigo-600" aria-label="IAL Study" />
            </div>
            <div className="flex-1 overflow-y-auto">{nav(true)}</div>
          </aside>
        </>
      )}

      {drawer && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-72 bg-white px-3 py-4 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <Brand />
              <IconButton label="Close menu" onClick={() => setDrawer(false)}>
                <X className="size-5" />
              </IconButton>
            </div>
            <div className="mt-6">{nav(false)}</div>
            <SidebarFooter username={username} aiConfigured={ai.data?.configured} onSignOut={() => signOut.mutate()} />
          </div>
          <button type="button" aria-label="Close menu" className="flex-1 bg-slate-900/40" onClick={() => setDrawer(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* The writing workspace has its own header with the tutor and save status. */}
        {!focusMode && !writing && (
          <header className="safe-top flex h-14 shrink-0 items-center gap-2 border-b border-slate-200 bg-white/90 px-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
            <IconButton label="Menu" className="md:hidden" onClick={() => setDrawer(true)}>
              <Menu className="size-5" />
            </IconButton>
            <SubjectSwitcher compact />
            <SessionBar />
            <div className="flex-1" />
            <SyncIndicator />
            <Button variant={tutorOpen ? "primary" : "secondary"} size="md" icon={<Sparkles className="size-4" />} onClick={toggleTutor} aria-pressed={tutorOpen}>
              Tutor
            </Button>
            <Link
              to="/settings"
              aria-label="Settings"
              title="Settings"
              aria-current={location.pathname === "/settings" ? "page" : undefined}
              className={clsx("touch-target flex size-10 shrink-0 items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800", location.pathname === "/settings" ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200" : "text-slate-600 dark:text-slate-300")}
            >
              <Settings className="size-5" aria-hidden />
            </Link>
          </header>
        )}
        <main className="min-h-0 flex-1 overflow-y-auto" id="main">
          {needsSubject ? subject.loading ? <PageLoading /> : <ChooseSubject /> : <Outlet />}
        </main>
      </div>

      <TutorPanel docked={dockTutor} />
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2 px-2">
      <div className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
        <GraduationCap className="size-5" aria-hidden />
      </div>
      <div>
        <div className="text-sm font-semibold leading-tight">IAL Study</div>
        <div className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">Pearson Edexcel IAL</div>
      </div>
    </div>
  );
}

function SidebarFooter({ username, aiConfigured, onSignOut }: { username: string; aiConfigured?: boolean; onSignOut: () => void }) {
  return (
    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
      <NavLink to="/settings" className="flex items-center gap-2 px-2 text-slate-600 dark:text-slate-400">
        <span className={clsx("size-2 rounded-full", aiConfigured ? "bg-emerald-500" : "bg-amber-500")} aria-hidden />
        {aiConfigured ? "AI connected" : "AI not configured"}
      </NavLink>
      {!LOCAL && (
      <div className="flex items-center justify-between px-2 text-slate-600 dark:text-slate-400">
        <span className="truncate">{username}</span>
        <button type="button" onClick={onSignOut} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800">
          <LogOut className="size-3.5" aria-hidden /> Sign out
        </button>
      </div>
      )}
    </div>
  );
}

/** Shows the study session in progress, with a way back to it. */
function SessionBar() {
  const { sessionId, setSessionId } = useUi();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["session", sessionId],
    queryFn: () => api.get<SessionActivity>(`/api/sessions/${sessionId}`),
    enabled: Boolean(sessionId),
    retry: false,
  });
  useEffect(() => {
    if (q.error && (q.error as { status?: number }).status === 404) setSessionId(null);
    if (q.data && q.data.session.status === "completed") setSessionId(null);
  }, [q.error, q.data, setSessionId]);
  if (!sessionId || !q.data) return null;
  const s = q.data.session;
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl bg-indigo-50 px-3 py-1.5 text-sm dark:bg-indigo-950">
      <span className="size-2 shrink-0 animate-pulse-soft rounded-full bg-indigo-600" aria-hidden />
      <button type="button" className="min-w-0 truncate font-medium text-indigo-900 dark:text-indigo-100" onClick={() => navigate(`/sessions/${s.id}`)}>
        {LEARNING_MODE_LABELS[s.mode as LearningMode] ?? s.mode}: {s.title}
      </button>
      <button
        type="button"
        className="shrink-0 text-xs text-indigo-700 underline dark:text-indigo-300"
        onClick={() => {
          setSessionId(null);
          void qc.invalidateQueries({ queryKey: ["dashboard"] });
        }}
        title="Stop showing this session here. It stays open on Home."
      >
        Hide
      </button>
    </div>
  );
}
