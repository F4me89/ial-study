import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, CloudDownload, KeyRound, Share, Upload } from "lucide-react";
import { api } from "../../lib/api";
import { saveBlob } from "../../lib/download";
import { fmtDateTime, relative } from "../../lib/format";
import type { AiStatus } from "../../lib/types";
import { Button, Card, ErrorNote, Field, Input, Modal, Notice, Select } from "../../components/ui";

// Settings sections for the iPad-only version, where the app's data and API key live on this device.

export interface LocalState {
  model: string;
  markingModel: string | null;
  tutorModel: string | null;
  strongModel: string;
  refusalFallback: "off" | "default";
  keySaved: boolean;
  keyEnding: string | null;
  /** The address of the student's relay for Pearson papers, once it has been checked. */
  pearsonRelay: string | null;
  lastBackupAt: string | null;
  hasWork: boolean;
}

export const localStateQuery = { queryKey: ["local-state"], queryFn: () => api.get<LocalState>("/api/local/state") };

export function useLocalState() {
  return useQuery(localStateQuery);
}

const server = () => import("../../../local/boot").then((m) => m.localServer());

const MODELS = [
  { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6" },
  { id: "claude-opus-5-6", name: "Claude Opus 5.6 (about twice the price of Sonnet)" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5 (a tenth of the price of Sonnet, or less)" },
];
const OTHER = "other";
const SAME = "same";

/** Chooses a model from a short list, or by typing its ID. The app uses exactly what is chosen. */
function ModelPicker({ label, hint, value, allowSame, busy, onChoose }: { label: string; hint: string; value: string | null; allowSame?: boolean; busy: boolean; onChoose: (model: string | null) => void }) {
  const [typing, setTyping] = useState<string | null>(null);
  const listed = value === null || MODELS.some((m) => m.id === value);
  return (
    <div className="space-y-2">
      <Field label={label} hint={hint}>
        {(id) => (
          <Select
            id={id}
            disabled={busy}
            value={typing !== null ? OTHER : (value ?? SAME)}
            onChange={(e) => {
              const v = e.target.value;
              if (v === OTHER) return setTyping("");
              setTyping(null);
              onChoose(v === SAME ? null : v);
            }}
          >
            {allowSame && <option value={SAME}>Same as the main model</option>}
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
            {!listed && <option value={value!}>{value}</option>}
            <option value={OTHER}>Another model ID</option>
          </Select>
        )}
      </Field>
      {typing !== null && (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!typing.trim()) return;
            onChoose(typing.trim());
            setTyping(null);
          }}
        >
          <Field label="Model ID" className="min-w-64 flex-1">
            {(id) => <Input id={id} autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="claude-..." value={typing} onChange={(e) => setTyping(e.target.value)} />}
          </Field>
          <Button type="submit" disabled={!typing.trim()}>
            Save model
          </Button>
        </form>
      )}
    </div>
  );
}

/** The API key and model form. */
export function LocalAiKey() {
  const qc = useQueryClient();
  const state = useLocalState();
  const [key, setKey] = useState("");
  const update = useMutation({
    mutationFn: (body: { apiKey?: string | null; model?: string; markingModel?: string | null; tutorModel?: string | null; strongModel?: string; refusalFallback?: "off" | "default" }) => api.patch<AiStatus>("/api/local/ai", body),
    onSuccess: (s) => {
      qc.setQueryData(["ai-status"], s);
      void qc.invalidateQueries({ queryKey: ["local-state"] });
      setKey("");
    },
  });
  const st = state.data;
  if (!st) return <ErrorNote error={state.error} />;
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <KeyRound className="mt-0.5 size-5 text-slate-400" aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="font-medium">{st.keySaved ? `An Anthropic API key ending in ${st.keyEnding} is saved on this iPad.` : "No Anthropic API key is saved."}</div>
          <p className="text-slate-600 dark:text-slate-400">
            The key is kept in this browser's storage on this iPad and sent only to Anthropic. It is not put in backup files. Anyone who can open this app on this iPad can use the key, so set a monthly spending limit in
            the Anthropic Console.
            {!st.keySaved && " Until a key is saved, the tutor, marking, handwriting reading, lessons and question generation are unavailable. Everything else works."}
          </p>
          <form
            className="mt-2 flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (key.trim()) update.mutate({ apiKey: key.trim() });
            }}
          >
            <Field label={st.keySaved ? "Replace the key" : "API key"} className="min-w-64 flex-1">
              {(id) => <Input id={id} type="password" autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="sk-ant-..." value={key} onChange={(e) => setKey(e.target.value)} />}
            </Field>
            <Button type="submit" variant="primary" disabled={!key.trim()} loading={update.isPending && update.variables?.apiKey !== undefined && update.variables.apiKey !== null}>
              Save key
            </Button>
            {st.keySaved && (
              <Button variant="danger" loading={update.isPending && update.variables?.apiKey === null} onClick={() => update.mutate({ apiKey: null })}>
                Remove key
              </Button>
            )}
          </form>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ModelPicker
          label="Main model"
          hint="Reading handwriting, lessons, questions and flashcards."
          value={st.model}
          busy={update.isPending}
          onChoose={(m) => m && update.mutate({ model: m })}
        />
        <ModelPicker
          label="Tutor model"
          hint="Answers in the tutor chat. Haiku costs far less, but its explanations can be weaker."
          value={st.tutorModel}
          allowSame
          busy={update.isPending}
          onChoose={(m) => update.mutate({ tutorModel: m })}
        />
        <ModelPicker
          label="Marking model"
          hint="Marks your answers. Each piece of feedback shows which model wrote it."
          value={st.markingModel}
          allowSame
          busy={update.isPending}
          onChoose={(m) => update.mutate({ markingModel: m })}
        />
        <ModelPicker
          label="Model for Re-mark"
          hint="The stronger model behind the Re-mark button. It costs more."
          value={st.strongModel}
          busy={update.isPending}
          onChoose={(m) => m && update.mutate({ strongModel: m })}
        />
      </div>
      <div className="rounded-xl bg-slate-50 p-3 text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
        <div className="font-medium text-slate-800 dark:text-slate-200">If the model declines a request</div>
        <label className="mt-1 flex items-start gap-2">
          <input type="radio" name="refusal" className="mt-1" checked={st.refusalFallback === "off"} onChange={() => update.mutate({ refusalFallback: "off" })} />
          <span>Tell me it was declined. Do not retry on another model.</span>
        </label>
        <label className="mt-1 flex items-start gap-2">
          <input type="radio" name="refusal" className="mt-1" checked={st.refusalFallback === "default"} onChange={() => update.mutate({ refusalFallback: "default" })} />
          <span>Retry on the API's default fallback model. Replies show which model wrote them.</span>
        </label>
      </div>
      <ErrorNote error={update.error} />
    </div>
  );
}

const DEPLOY_URL = "https://deploy.workers.cloudflare.com/?url=https://github.com/F4me89/ial-study/tree/main/relay";

/** Setting up the student's own relay, which Safari needs to read Pearson's PDFs. */
export function LocalPearsonSection() {
  const qc = useQueryClient();
  const state = useLocalState();
  const [url, setUrl] = useState("");
  const save = useMutation({
    mutationFn: (value: string | null) => api.patch<{ pearsonRelay: string | null }>("/api/local/relay", { url: value }),
    onSuccess: () => {
      setUrl("");
      void qc.invalidateQueries({ queryKey: ["local-state"] });
    },
  });
  const relay = state.data?.pearsonRelay ?? null;
  // Links from other pages end in #pearson-papers. The page has to be drawn before it can scroll here.
  const { hash } = useLocation();
  const section = useRef<HTMLDivElement>(null);
  const loaded = Boolean(state.data);
  useEffect(() => {
    if (hash === "#pearson-papers" && loaded) section.current?.scrollIntoView({ block: "start" });
  }, [hash, loaded]);
  return (
    <Card title="Pearson papers">
      <div className="scroll-mt-20 space-y-3 text-sm" id="pearson-papers" ref={section}>
        <div className="flex items-start gap-3">
          <CloudDownload className="mt-0.5 size-5 shrink-0 text-slate-400" aria-hidden />
          <div className="min-w-0 flex-1">
            <div className="font-medium break-words">{relay ? `Papers download through ${relay}.` : "Paper downloads are not set up."}</div>
            <p className="text-slate-600 dark:text-slate-400">
              Safari does not let this app read files straight from the websites of Pearson and MadAsMaths. A relay is a small free program in your own Cloudflare account that fetches a paper or a booklet and passes it to this app. It
              cannot see your work or your API key.
            </p>
          </div>
        </div>
        {!relay && (
          <ol className="list-decimal space-y-1 pl-5 text-slate-700 dark:text-slate-300">
            <li>
              Open the{" "}
              <a href={DEPLOY_URL} target="_blank" rel="noreferrer" className="text-indigo-700 underline dark:text-indigo-300">
                Cloudflare setup page
              </a>{" "}
              and sign in, or make a free account.
            </li>
            <li>Connect your GitHub account when it asks. Cloudflare puts a copy of the relay there. Leave the other boxes as they are and start the deployment.</li>
            <li>When it finishes, copy the address that ends in workers.dev.</li>
            <li>Paste it here. The app downloads one Pearson file to check it before saving.</li>
          </ol>
        )}
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (url.trim()) save.mutate(url.trim());
          }}
        >
          <Field label={relay ? "Replace the relay address" : "Relay address"} className="min-w-64 flex-1">
            {(id) => <Input id={id} type="text" inputMode="url" autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="https://ial-relay.your-name.workers.dev" value={url} onChange={(e) => setUrl(e.target.value)} />}
          </Field>
          <Button type="submit" variant="primary" disabled={!url.trim()} loading={save.isPending && save.variables !== null}>
            Check and save
          </Button>
          {relay && (
            <Button variant="danger" loading={save.isPending && save.variables === null} onClick={() => save.mutate(null)}>
              Remove
            </Button>
          )}
        </form>
        {save.data?.pearsonRelay && <Notice tone="success">It works. Papers, mark schemes, examiner reports and MadAsMaths booklets now load when you open them.</Notice>}
        <ErrorNote error={save.error} />
      </div>
    </Card>
  );
}

/** Saving a backup file to Files, and restoring from one. */
export function LocalBackupSection() {
  const qc = useQueryClient();
  const state = useLocalState();
  const [prepared, setPrepared] = useState<{ blob: Blob; name: string; createdAt: string } | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const prepare = useMutation({
    mutationFn: async () => (await server()).exportBackup(),
    onSuccess: (b) => {
      setPrepared(b);
      setResult(null);
    },
  });
  // Sharing must start straight from a tap, so the file is made first and shared from a second tap.
  const share = useMutation({
    mutationFn: async () => {
      if (!prepared) return "cancelled" as const;
      const how = await saveBlob(prepared.blob, prepared.name, "application/x-tar");
      if (how !== "cancelled") (await server()).markBackedUp(prepared.createdAt);
      return how;
    },
    onSuccess: (how) => {
      if (how === "cancelled") return setResult("Not saved. Tap Save to Files again when you are ready.");
      setResult(how === "shared" ? "Backup saved. Check that it is in Files, ideally in iCloud Drive." : "Backup downloaded. Safari puts it in the Downloads folder in Files.");
      setPrepared(null);
      void qc.invalidateQueries({ queryKey: ["local-state"] });
    },
  });
  const restore = useMutation({
    mutationFn: async (file: File) => {
      await (await server()).restoreBackup(new Uint8Array(await file.arrayBuffer()));
    },
    onSuccess: () => location.reload(),
  });

  const last = state.data?.lastBackupAt;
  return (
    <Card title="Backups">
      <div className="space-y-3 text-sm">
        <p className="text-slate-600 dark:text-slate-400">
          Everything you do is stored only in this browser on this iPad. If Safari's website data is cleared, or the iPad is lost or reset, it is gone. A backup file holds all your work and uploaded files (not the API
          key, and not Pearson's papers, which download again when you open them). Save one to iCloud Drive in Files every week.
        </p>
        <p className="font-medium">{last ? `Last backup: ${fmtDateTime(last)} (${relative(last)}).` : "No backup has been saved from this iPad yet."}</p>
        <div className="flex flex-wrap gap-2">
          {prepared ? (
            <Button variant="primary" icon={<Share className="size-4" />} loading={share.isPending} onClick={() => share.mutate()}>
              Save to Files
            </Button>
          ) : (
            <Button variant="primary" icon={<Archive className="size-4" />} loading={prepare.isPending} onClick={() => prepare.mutate()}>
              Make a backup file
            </Button>
          )}
          <Button icon={<Upload className="size-4" />} onClick={() => input.current?.click()}>
            Restore from a backup file
          </Button>
          <input
            ref={input}
            type="file"
            accept=".tar,application/x-tar"
            className="hidden"
            data-testid="restore-input"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) setRestoreFile(f);
            }}
          />
        </div>
        {prepared && <p className="text-slate-600 dark:text-slate-400">{prepared.name} is ready. Tap Save to Files, then choose Save to Files in the share sheet.</p>}
        {result && <Notice tone={result.startsWith("Not") ? "warning" : "success"}>{result}</Notice>}
        <ErrorNote error={prepare.error ?? share.error} />
      </div>
      <Modal
        open={restoreFile !== null}
        onClose={() => !restore.isPending && (setRestoreFile(null), restore.reset())}
        title="Replace everything with this backup?"
        footer={
          <>
            <Button disabled={restore.isPending} onClick={() => (setRestoreFile(null), restore.reset())}>
              Cancel
            </Button>
            <Button variant="danger" loading={restore.isPending} onClick={() => restoreFile && restore.mutate(restoreFile)}>
              Replace and restart
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-sm">
          <p>
            All work on this iPad will be replaced by the contents of <span className="font-medium">{restoreFile?.name}</span>. Anything done since that backup was made will be lost. Your API key stays as it is.
          </p>
          <p className="text-slate-600 dark:text-slate-400">If the file is not a backup from this app, or is damaged, nothing is changed.</p>
          <ErrorNote error={restore.error} />
        </div>
      </Modal>
    </Card>
  );
}
