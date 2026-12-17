import { useState } from "react";
import { GraduationCap } from "lucide-react";
import { api } from "../../lib/api";
import { sendPendingSignOut } from "../../lib/account";
import { Button, ErrorNote, Field, Input } from "../../components/ui";

/** First-run account creation or sign-in. The app has a single account. */
export function AuthPage({ mode, onDone }: { mode: "setup" | "login"; onDone: (username: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "setup" && password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      // End the previous session first if its sign-out never reached the server.
      await sendPendingSignOut();
      const res = await api.post<{ user: { username: string } }>(mode === "setup" ? "/api/auth/setup" : "/api/auth/login", { username, password });
      onDone(res.user.username);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-slate-100 to-slate-50 px-4 dark:from-slate-950 dark:to-slate-900">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <GraduationCap className="size-6" aria-hidden />
          </div>
          <div>
            <h1 className="text-lg font-semibold">IAL Study</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{mode === "setup" ? "Create your account" : "Sign in"}</p>
          </div>
        </div>
        {mode === "setup" && <p className="text-sm text-slate-600 dark:text-slate-300">This is a personal app with one account. Choose a username and a password of at least 8 characters.</p>}
        <Field label="Username">{(id) => <Input id={id} autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required minLength={2} />}</Field>
        <Field label="Password">
          {(id) => <Input id={id} type="password" autoComplete={mode === "setup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "setup" ? 8 : 1} />}
        </Field>
        {mode === "setup" && (
          <Field label="Repeat password">{(id) => <Input id={id} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />}</Field>
        )}
        <ErrorNote error={error} />
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={busy}>
          {mode === "setup" ? "Create account" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
