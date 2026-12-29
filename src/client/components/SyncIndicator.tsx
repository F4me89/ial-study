import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { AlertTriangle, Check, CloudOff, Loader2, RefreshCw, Clock } from "lucide-react";
import { flush, useSync, type SyncStatus } from "../lib/sync";
import { relative } from "../lib/format";
import { Button } from "./ui";
import { LOCAL } from "../lib/mode";

const LABELS: Record<SyncStatus, string> = {
  saved: "Saved",
  saving: "Saving",
  offline: "Offline",
  waiting: "Waiting to synchronise",
  failed: "Failed to save",
};

export function SyncIndicator({ compact }: { compact?: boolean }) {
  const { status, pending, lastSavedAt, error, memoryOnly, dismissError } = useSync();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  const shown: SyncStatus = error && status === "saved" ? "failed" : status;
  const icon = {
    saved: <Check className="size-4" aria-hidden />,
    saving: <Loader2 className="size-4 animate-spin" aria-hidden />,
    offline: <CloudOff className="size-4" aria-hidden />,
    waiting: <Clock className="size-4" aria-hidden />,
    failed: <AlertTriangle className="size-4" aria-hidden />,
  }[shown];
  const tone = {
    saved: "text-emerald-700 dark:text-emerald-400",
    saving: "text-slate-600 dark:text-slate-300",
    offline: "text-amber-700 dark:text-amber-400",
    waiting: "text-amber-700 dark:text-amber-400",
    failed: "text-red-700 dark:text-red-400",
  }[shown];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={clsx("flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800", tone)}
        aria-label={`Save status: ${LABELS[shown]}`}
        data-sync-status={shown}
      >
        {icon}
        {!compact && <span className="hidden sm:inline">{LABELS[shown]}</span>}
        {pending > 0 && <span className="rounded-full bg-amber-100 px-1.5 text-xs text-amber-900 dark:bg-amber-900 dark:text-amber-100">{pending}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-40 w-80 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <p className={clsx("font-semibold", tone)}>{LABELS[shown]}</p>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {shown === "saved" && (LOCAL ? (lastSavedAt ? `Everything is saved on this iPad. Last saved ${relative(lastSavedAt)}.` : "Everything is saved on this iPad.") : lastSavedAt ? `Everything is on the server. Last saved ${relative(lastSavedAt)}.` : "Everything is on the server.")}
            {shown === "saving" && (LOCAL ? `Saving ${pending} change${pending === 1 ? "" : "s"}.` : `Sending ${pending} change${pending === 1 ? "" : "s"} to the server.`)}
            {shown === "offline" && `No connection. ${pending} change${pending === 1 ? " is" : "s are"} stored on this device and will be sent when you are back online.`}
            {shown === "waiting" && `${pending} change${pending === 1 ? " is" : "s are"} stored on this device and will be sent shortly.`}
            {shown === "failed" && (pending ? `${pending} change${pending === 1 ? " is" : "s are"} stored on this device. ${LOCAL ? "Saving them failed" : "The server did not accept them yet"}; retrying automatically.` : "A problem needs your attention.")}
          </p>
          {memoryOnly && <p className="mt-2 text-red-700 dark:text-red-300">Local storage is unavailable, so unsent changes exist only while this page stays open.</p>}
          {error && (
            <div className="mt-2 rounded-lg bg-red-50 p-2 text-red-800 dark:bg-red-950 dark:text-red-200">
              {error}
              <button type="button" className="mt-1 block text-xs font-medium underline" onClick={dismissError}>
                Dismiss
              </button>
            </div>
          )}
          {pending > 0 && (
            <Button className="mt-3" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => void flush()}>
              Retry now
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
