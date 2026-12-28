import { lazy, Suspense, useCallback, useEffect, type ComponentType } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError, onUnauthorized } from "./lib/api";
import { useSettings } from "./lib/queries";
import { startSync, flush } from "./lib/sync";
import { rememberedUser, rememberUser, sendPendingSignOut } from "./lib/account";
import { AppShell } from "./components/AppShell";
import { AuthPage } from "./features/auth/AuthPage";
import { ErrorNote, PageLoading } from "./components/ui";

/** Loads a page's code on first visit. Created once per page at module load. */
function page<T extends Record<string, unknown>>(load: () => Promise<T>, name: keyof T) {
  const C = lazy(() => load().then((m) => ({ default: m[name] as ComponentType })));
  return function LazyPage() {
    return (
      <Suspense fallback={<PageLoading />}>
        <C />
      </Suspense>
    );
  };
}

const Home = page(() => import("./features/dashboard/HomePage"), "HomePage");
const Topics = page(() => import("./features/subjects/TopicsPage"), "TopicsPage");
const TopicP = page(() => import("./features/subjects/TopicPage"), "TopicPage");
const Session = page(() => import("./features/sessions/SessionPage"), "SessionPage");
const QuestionBank = page(() => import("./features/questions/QuestionBankPage"), "QuestionBankPage");
const QuestionP = page(() => import("./features/questions/QuestionPage"), "QuestionPage");
const Papers = page(() => import("./features/papers/PapersPage"), "PapersPage");
const Paper = page(() => import("./features/papers/PaperPage"), "PaperPage");
const Booklet = page(() => import("./features/booklets/BookletPage"), "BookletPage");
const Flashcards = page(() => import("./features/flashcards/FlashcardsPage"), "FlashcardsPage");
const Review = page(() => import("./features/flashcards/ReviewPage"), "ReviewPage");
const Progress = page(() => import("./features/progress/ProgressPage"), "ProgressPage");
const HistoryP = page(() => import("./features/history/HistoryPage"), "HistoryPage");
const AttemptP = page(() => import("./features/attempts/AttemptPage"), "AttemptPage");
const Submission = page(() => import("./features/attempts/SubmissionPage"), "SubmissionPage");
const Workspace = page(() => import("./features/workspace/WorkspacePage"), "WorkspacePage");
const SettingsP = page(() => import("./features/settings/SettingsPage"), "SettingsPage");

function NotFound() {
  return (
    <div className="p-8">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        This address does not match a page.{" "}
        <a className="text-indigo-700 underline" href={import.meta.env.BASE_URL}>
          Go to Home
        </a>
        .
      </p>
    </div>
  );
}

interface AuthState {
  needsSetup: boolean;
  user: { username: string } | null;
}

function useTheme() {
  const settings = useSettings();
  const theme = settings.data?.["display.theme"] ?? "system";
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
}

function Root() {
  const qc = useQueryClient();
  const auth = useQuery({
    queryKey: ["auth"],
    queryFn: async () => {
      // A sign-out made without a connection goes first, so its session cannot sign the device back in.
      await sendPendingSignOut();
      return api.get<AuthState>("/api/auth/state");
    },
    staleTime: Infinity,
    retry: 1,
  });
  const { refetch } = auth;

  const handleUnauthorized = useCallback(() => {
    qc.setQueryData<AuthState>(["auth"], (s) => (s ? { ...s, user: null } : s));
  }, [qc]);
  useEffect(() => onUnauthorized(handleUnauthorized), [handleUnauthorized]);

  // Shows the sign-in page and forgets everything loaded for the account. The auth query is kept,
  // because this component watches it: clearing the whole cache would leave the old screen in place.
  const handleSignedOut = useCallback(() => {
    qc.setQueryData<AuthState>(["auth"], { needsSetup: false, user: null });
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth" });
  }, [qc]);

  useEffect(() => startSync(), []);
  useEffect(() => {
    if (auth.data) rememberUser(auth.data.user?.username ?? null);
  }, [auth.data]);

  // Opened offline: check the session again as soon as the connection returns.
  const offline = auth.error instanceof ApiError && auth.error.isNetwork;
  useEffect(() => {
    if (!offline) return;
    const retry = () => void refetch();
    window.addEventListener("online", retry);
    const timer = window.setInterval(retry, 30_000);
    return () => {
      window.removeEventListener("online", retry);
      window.clearInterval(timer);
    };
  }, [offline, refetch]);

  if (auth.isLoading) return <PageLoading />;
  if (auth.error || !auth.data) {
    const offlineUser = offline ? rememberedUser() : null;
    if (offlineUser) return <SignedIn username={offlineUser} onSignedOut={handleSignedOut} />;
    return (
      <div className="p-8">
        <ErrorNote error={auth.error ?? "Cannot reach the server."} retry={() => void auth.refetch()} />
      </div>
    );
  }
  if (auth.data.needsSetup || !auth.data.user) {
    return (
      <AuthPage
        mode={auth.data.needsSetup ? "setup" : "login"}
        onDone={(username) => {
          qc.setQueryData<AuthState>(["auth"], { needsSetup: false, user: { username } });
          void qc.invalidateQueries();
          // Changes made while signed out are still queued: send them now.
          void flush();
        }}
      />
    );
  }
  return (
    <SignedIn
      username={auth.data.user.username}
      onSignedOut={handleSignedOut}
    />
  );
}

function SignedIn({ username, onSignedOut }: { username: string; onSignedOut: () => void }) {
  useTheme();
  return <AppShell username={username} onSignedOut={onSignedOut} />;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: "topics", element: <Topics /> },
      { path: "units/:unitId", element: <Topics /> },
      // Addresses from before the menu was shortened.
      { path: "subjects", element: <Navigate to="/topics" replace /> },
      { path: "history", element: <Navigate to="/progress/history" replace /> },
      { path: "topics/:topicId", element: <TopicP /> },
      { path: "sessions/:sessionId", element: <Session /> },
      { path: "questions", element: <QuestionBank /> },
      { path: "questions/:questionId", element: <QuestionP /> },
      { path: "papers", element: <Papers /> },
      { path: "papers/:resourceId", element: <Paper /> },
      { path: "booklets/:name", element: <Booklet /> },
      { path: "flashcards", element: <Flashcards /> },
      { path: "flashcards/review", element: <Review /> },
      { path: "progress", element: <Progress /> },
      { path: "progress/history", element: <HistoryP /> },
      { path: "attempts/:attemptId", element: <AttemptP /> },
      { path: "workspace/:documentId", element: <Workspace /> },
      { path: "workspace/:documentId/submitted", element: <Submission /> },
      { path: "settings", element: <SettingsP /> },
      { path: "*", element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" });

function RouteError() {
  return (
    <div className="p-8">
      <h1 className="text-xl font-semibold">Something went wrong on this page</h1>
      <p className="mt-2 text-sm text-slate-600">Your saved work is not affected. Reload the page to continue.</p>
      <button type="button" className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white" onClick={() => location.reload()}>
        Reload
      </button>
    </div>
  );
}

export function App() {
  return <RouterProvider router={router} />;
}
