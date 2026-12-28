import { useRef, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { CloudDownload } from "lucide-react";
import { api, errorMessage } from "../../lib/api";
import { LOCAL } from "../../lib/mode";
import { localStateQuery } from "../settings/LocalSections";
import { Button, Notice } from "../../components/ui";

/** Where the relay is set up, with the steps. */
export const RELAY_SETUP = "/settings#pearson-papers";

/** True on an iPad where Pearson's PDFs can't load because no relay is saved. */
export function useRelayMissing(): boolean {
  const state = useQuery({ ...localStateQuery, enabled: LOCAL });
  return LOCAL && Boolean(state.data) && !state.data!.pearsonRelay;
}

/** Says that papers can't load yet and where to fix it. Shows nothing once a relay is saved. */
export function RelayNotice({ className }: { className?: string }) {
  if (!useRelayMissing()) return null;
  return (
    <Notice tone="warning" className={className}>
      <span className="font-medium">Past papers can't load on this iPad yet, because no relay is set up.</span> Safari does not let an app read Pearson's PDFs by itself. The relay is free and you set it up once.{" "}
      <Link to={RELAY_SETUP} className="font-medium underline">
        See the steps
      </Link>
    </Notice>
  );
}

/** Downloads documents to this device one by one, so they open without a connection. */
export function SaveOffline({ files, label, onDone }: { files: { id: string; stored: boolean }[]; label: string; onDone: () => void }) {
  const missing = [...new Set(files.filter((f) => !f.stored).map((f) => f.id))];
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cancelled = useRef(false);

  const run = async () => {
    cancelled.current = false;
    setError(null);
    setProgress({ done: 0, total: missing.length });
    try {
      for (let i = 0; i < missing.length; i++) {
        if (cancelled.current) break;
        await api.post(`/api/files/${missing[i]}/download`);
        setProgress({ done: i + 1, total: missing.length });
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setProgress(null);
      onDone();
    }
  };

  if (progress)
    return (
      <span className="flex items-center gap-2 text-xs text-slate-500" role="status">
        Downloading {Math.min(progress.done + 1, progress.total)} of {progress.total}…
        <Button size="sm" variant="ghost" onClick={() => (cancelled.current = true)}>
          Stop
        </Button>
      </span>
    );
  if (missing.length === 0) return <span className="text-xs text-emerald-700 dark:text-emerald-400">All on this device</span>;
  return (
    <span className="flex flex-wrap items-center gap-2">
      <Button size="sm" icon={<CloudDownload className="size-4" />} onClick={() => void run()}>
        {label} ({missing.length})
      </Button>
      {error && (
        <span className="max-w-md text-xs text-rose-700 dark:text-rose-400" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
