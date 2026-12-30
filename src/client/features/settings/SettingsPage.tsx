import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, CheckCircle2, Download, HardDrive, KeyRound, ShieldCheck, XCircle } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useAiStatus, useSettings, useSubject, useSubjectId } from "../../lib/queries";
import { DEFAULT_SUBJECTS, SUBJECT_CONFIGS } from "@shared/subjects";
import { SubjectDot } from "../../components/badges";
import { useScreenContext } from "../../lib/store";
import { queueCount, requestPersistentStorage, storageEstimate } from "../../lib/db";
import { flush, useSync } from "../../lib/sync";
import { bytes, fmtDate, fmtDateTime, fmtNum, plural, relative, usd } from "../../lib/format";
import type { AiCosts, AiStatus, BackupInfo, ModelCheck, Settings } from "../../lib/types";
import { Button, Card, Disclosure, ErrorNote, Field, Input, PageHeader, PageLoading, Segmented, Select, Toggle } from "../../components/ui";
import { DEFAULT_PEN_WIDTH, INK_COLORS, PEN_WIDTHS } from "../workspace/presets";
import { LOCAL } from "../../lib/mode";
import { LocalAiKey, LocalBackupSection, LocalPearsonSection } from "./LocalSections";

const FEATURE_LABELS: Record<string, string> = {
  tutor: "Tutor",
  marking: "Marking",
  remark: "Re-marking",
  tips: "Examiner tips",
  transcription: "Reading handwriting",
  lesson: "Lessons",
  generation: "Practice questions",
  indexing: "Indexing papers",
  flashcards: "Flashcards",
  summary: "Session summaries",
  verify: "Model check",
};

export function SettingsPage() {
  useScreenContext({ screen: "Settings" });
  const settings = useSettings();
  if (settings.isLoading) return <PageLoading />;
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <PageHeader title="Settings" />
      <ErrorNote error={settings.error} className="mb-4" />
      <div className="space-y-5">
        <AiSection />
        <CostSection />
        {LOCAL && <LocalPearsonSection />}
        <Preferences settings={settings.data ?? {}} />
        <Card title="Units, options and exam dates">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Choose which units you take, your options or set texts and exam dates under Topics, with the "Units and exam dates" button. Further Pure units and options marked as unconfirmed should be checked against the specification.
          </p>
          <Link to="/topics" className="mt-2 inline-block text-sm text-indigo-700 underline dark:text-indigo-300">
            Open Topics
          </Link>
        </Card>
        {LOCAL ? <LocalBackupSection /> : <BackupSection />}
        <DeviceSection />
      </div>
    </div>
  );
}

function CheckLine({ check }: { check: ModelCheck }) {
  return (
    <p className={check.ok ? "mt-1 flex items-center gap-1 text-emerald-700 dark:text-emerald-400" : "mt-1 flex items-center gap-1 text-rose-700 dark:text-rose-300"}>
      {check.ok ? <CheckCircle2 className="size-4 shrink-0" /> : <XCircle className="size-4 shrink-0" />}
      {check.ok ? `${check.displayName ?? check.model} is available, checked ${relative(check.checkedAt)}.` : `${check.model} is not available: ${check.error ?? "unknown error"} (checked ${relative(check.checkedAt)}).`}
    </p>
  );
}

function AiSection() {
  const qc = useQueryClient();
  const status = useAiStatus();
  const verify = useMutation({
    mutationFn: () => api.post<AiStatus & { check: ModelCheck }>("/api/ai/verify"),
    onSuccess: (s) => qc.setQueryData(["ai-status"], s),
  });
  const s = status.data;
  const check = s?.check;
  const models = s ? [...new Set([s.model, s.tutorModel, s.markingModel].filter((m) => m !== null))] : [];

  return (
    <Card title="AI">
      {!s ? (
        <PageLoading />
      ) : (
        <div className="space-y-4 text-sm">
          {LOCAL ? (
            <LocalAiKey />
          ) : (
            <div className="flex items-start gap-3">
              <KeyRound className="mt-0.5 size-5 text-slate-400" aria-hidden />
              <div>
                <div className="font-medium">{s.configured ? "An Anthropic API key is set on the server." : "No Anthropic API key is set."}</div>
                <p className="text-slate-600 dark:text-slate-400">
                  {s.configured
                    ? "The key stays on the server and is never sent to this device."
                    : "Set ANTHROPIC_API_KEY in the server's .env file and restart it. Until then, the tutor, marking, handwriting reading, lessons and question generation are unavailable; everything else works."}
                </p>
              </div>
            </div>
          )}
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 text-slate-400" aria-hidden />
            <div className="min-w-0 flex-1">
              {!LOCAL && (
                <div className="font-medium">
                  Model: <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">{s.model}</code>
                  {s.tutorModel && (
                    <>
                      , tutor: <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">{s.tutorModel}</code>
                    </>
                  )}
                  {s.markingModel && (
                    <>
                      , marking: <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">{s.markingModel}</code>
                    </>
                  )}
                </div>
              )}
              {LOCAL ? (
                <p className="text-slate-600 dark:text-slate-400">
                  Checks that your key works and that{" "}
                  {models.map((m, i) => (
                    <Fragment key={m}>
                      {i > 0 && (i === models.length - 1 ? " and " : ", ")}
                      <code>{m}</code>
                    </Fragment>
                  ))}{" "}
                  {models.length > 1 ? "are" : "is"} available to it.
                </p>
              ) : (
                <p className="text-slate-600 dark:text-slate-400">Set with CLAUDE_MODEL on the server, and CLAUDE_TUTOR_MODEL and CLAUDE_MARKING_MODEL for the tutor and for marking. The app uses exactly what is set and never switches to another one without telling you.</p>
              )}
              {check && <CheckLine check={check} />}
              {s.tutorCheck && <CheckLine check={s.tutorCheck} />}
              {s.markingCheck && s.markingModel !== s.tutorModel && <CheckLine check={s.markingCheck} />}
              <Button size="sm" className="mt-2" loading={verify.isPending} disabled={!s.configured} onClick={() => verify.mutate()}>
                {models.length > 1 ? "Check the models now" : "Check the model now"}
              </Button>
              <ErrorNote error={verify.error} className="mt-2" />
            </div>
          </div>
          {!LOCAL && (
            <div className="rounded-xl bg-slate-50 p-3 text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
              <span className="font-medium text-slate-800 dark:text-slate-200">If the model declines a request:</span>{" "}
              {s.refusalFallback === "default"
                ? "the server retries it on the API's default fallback model (AI_REFUSAL_FALLBACK=default). Replies show which model wrote them."
                : "the app tells you it was declined. It does not retry on another model (AI_REFUSAL_FALLBACK=off). Set AI_REFUSAL_FALLBACK=default on the server to allow a labelled retry."}
            </div>
          )}
          <p className="text-slate-600 dark:text-slate-400">{s.message}</p>
        </div>
      )}
    </Card>
  );
}

/** What the AI has cost since the start of the month, worked out by the app from Anthropic's prices. */
function CostSection() {
  const { subject } = useSubject();
  const now = new Date();
  const since = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const q = useQuery({
    queryKey: ["ai-usage", since, subject?.id],
    queryFn: () => api.get<AiCosts>(`/api/ai/usage${qs({ since, subjectId: subject?.id })}`),
  });
  const c = q.data;
  const month = now.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <Card title="What the AI costs">
      {!c ? (
        q.error ? <ErrorNote error={q.error} /> : <PageLoading />
      ) : (
        <div className="space-y-4 text-sm">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <dt className="text-slate-600 dark:text-slate-400">Total for {month}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{usd(c.totalUsd)}</dd>
              <dd className="text-xs text-slate-500">{plural(c.requests, "request")}, all subjects</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <dt className="text-slate-600 dark:text-slate-400">Cost per question marked</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{c.perAnswer ? usd(c.perAnswer.averageUsd) : "None yet"}</dd>
              <dd className="text-xs text-slate-500">{c.perAnswer ? `Average of ${plural(c.perAnswer.answers, "answer")} this month, with reading the handwriting` : "Shown after the first answer is marked this month"}</dd>
            </div>
          </dl>
          {c.unpriced.length > 0 && <p className="text-amber-700 dark:text-amber-400">The app does not know the price of {c.unpriced.join(", ")}, so its requests are missing from the total.</p>}
          {c.questions.length > 0 && (
            <Disclosure title={`${subject?.name ?? "Your"} questions that cost most`} hint="Everything the AI did for each one, this month">
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {c.questions.map((x) => (
                  <li key={x.questionId} className="flex items-center gap-3 py-2">
                    <Link to={`/questions/${x.questionId}`} className="min-w-0 flex-1 truncate underline-offset-2 hover:underline">
                      {x.unit} · {x.title}
                    </Link>
                    <span className="tabular-nums">{usd(x.costUsd)}</span>
                  </li>
                ))}
              </ul>
            </Disclosure>
          )}
          {c.features.length > 0 && (
            <Disclosure title="By feature" hint="Requests and tokens">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="py-1 pr-3 font-medium">Feature</th>
                      <th className="py-1 pr-3 font-medium">Model</th>
                      <th className="py-1 pr-3 text-right font-medium">Requests</th>
                      <th className="py-1 pr-3 text-right font-medium">Tokens in</th>
                      <th className="py-1 pr-3 text-right font-medium">From cache</th>
                      <th className="py-1 pr-3 text-right font-medium">Tokens out</th>
                      <th className="py-1 text-right font-medium">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {c.features.map((r) => (
                      <tr key={`${r.feature}:${r.model}`}>
                        <td className="py-1 pr-3">{FEATURE_LABELS[r.feature] ?? r.feature}</td>
                        <td className="py-1 pr-3 font-mono">{r.model}</td>
                        <td className="py-1 pr-3 text-right tabular-nums">{fmtNum(r.requests)}</td>
                        <td className="py-1 pr-3 text-right tabular-nums">{fmtNum(r.inputTokens + r.cacheWriteTokens)}</td>
                        <td className="py-1 pr-3 text-right tabular-nums">{fmtNum(r.cacheReadTokens)}</td>
                        <td className="py-1 pr-3 text-right tabular-nums">{fmtNum(r.outputTokens)}</td>
                        <td className="py-1 text-right tabular-nums">{r.costUsd === null ? "not known" : usd(r.costUsd)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Disclosure>
          )}
          <p className="text-xs text-slate-500">
            US dollars before tax, worked out by the app from{" "}
            <a href={c.prices.source} target="_blank" rel="noreferrer noopener" className="underline">
              Anthropic's prices
            </a>{" "}
            as they were on {fmtDate(c.prices.checked)}. The bill in the Anthropic Console is the one that counts.
          </p>
        </div>
      )}
    </Card>
  );
}

function Preferences({ settings }: { settings: Settings }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Settings>(settings);
  useEffect(() => setDraft(settings), [settings]);
  const save = useMutation({
    mutationFn: (patch: Settings) => api.patch("/api/settings", patch),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["settings"] }),
  });
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    save.mutate({ [key]: value } as Settings);
  };
  const visible = draft["study.visibleSubjects"] ?? DEFAULT_SUBJECTS;
  const current = useSubjectId();
  const retention = draft["flashcards.retention"] ?? 0.9;
  const newPerDay = draft["flashcards.newPerDay"] ?? 20;

  return (
    <>
      <Card title="Subjects">
        <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">The subjects you can switch between. Hiding one deletes nothing: your work in it is there when you show it again.</p>
        <ul className="grid gap-x-6 sm:grid-cols-2">
          {SUBJECT_CONFIGS.map((s) => {
            const on = visible.includes(s.id) || s.id === current;
            return (
              <li key={s.id} className="flex items-center gap-3 py-1.5">
                <SubjectDot subjectId={s.id} />
                <span className="flex-1 text-sm">
                  {s.name}
                  {s.id === current && <span className="text-slate-500"> (in use)</span>}
                </span>
                <Toggle
                  label={`Show ${s.name}`}
                  checked={on}
                  disabled={s.id === current}
                  onChange={(show) => set("study.visibleSubjects", SUBJECT_CONFIGS.map((x) => x.id as string).filter((id) => (id === s.id ? show : visible.includes(id) || id === current)))}
                />
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title="Display">
        <Field label="Theme">
          {() => (
            <Segmented
              value={draft["display.theme"] ?? "system"}
              onChange={(v) => set("display.theme", v)}
              options={[
                { value: "system", label: "Match the device" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
          )}
        </Field>
      </Card>

      <Card title="Tutor">
        <Field label="Reply length">
          {() => (
            <Segmented
              value={draft["tutor.style"] ?? "concise"}
              onChange={(v) => set("tutor.style", v)}
              options={[
                { value: "concise", label: "Short, one step at a time" },
                { value: "detailed", label: "Fuller explanations" },
              ]}
            />
          )}
        </Field>
      </Card>

      <Card title="Flashcards">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`Target recall: ${Math.round(retention * 100)}%`} hint="The chance of remembering a card when it comes back. Higher means more frequent reviews.">
            {(id) => (
              <input
                id={id}
                type="range"
                min={0.75}
                max={0.97}
                step={0.01}
                value={retention}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    "flashcards.retention": Number(e.target.value),
                  })
                }
                onPointerUp={() => save.mutate({ "flashcards.retention": retention })}
                onKeyUp={() => save.mutate({ "flashcards.retention": retention })}
                className="w-full accent-indigo-600"
              />
            )}
          </Field>
          <Field label="New cards per day" hint="New cards added to the daily review of each subject, at most.">
            {(id) => (
              <Input
                id={id}
                type="number"
                min={0}
                max={200}
                value={newPerDay}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    "flashcards.newPerDay": Math.max(0, Math.min(200, Number(e.target.value) || 0)),
                  })
                }
                onBlur={() => save.mutate({ "flashcards.newPerDay": newPerDay })}
              />
            )}
          </Field>
        </div>
      </Card>

      <Card title="Handwriting">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Default pen colour">
            {() => (
              <div className="flex gap-2">
                {INK_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    aria-label={c.label}
                    title={c.label}
                    aria-pressed={(draft["ink.defaultColor"] ?? INK_COLORS[0].value) === c.value}
                    onClick={() => set("ink.defaultColor", c.value)}
                    className="touch-target size-9 rounded-full ring-offset-2 aria-pressed:ring-2 aria-pressed:ring-indigo-500 dark:ring-offset-slate-900"
                    style={{ background: c.value }}
                  />
                ))}
              </div>
            )}
          </Field>
          <Field label="Default pen width">
            {(id) => (
              <Select id={id} value={String(draft["ink.defaultWidth"] ?? DEFAULT_PEN_WIDTH)} onChange={(e) => set("ink.defaultWidth", Number(e.target.value))}>
                {PEN_WIDTHS.map((w) => (
                  <option key={w.value} value={String(w.value)}>
                    {w.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <div className="mt-4">
          <Toggle checked={draft["ink.palmRejection"] ?? true} onChange={(v) => set("ink.palmRejection", v)} label="Palm rejection: while the pencil is writing, ignore touches from your hand" />
        </div>
      </Card>
      <ErrorNote error={save.error} />
    </>
  );
}

function BackupSection() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["backups"],
    queryFn: () => api.get<{ backups: BackupInfo[]; intervalHours: number; keep: number }>("/api/backups"),
  });
  const create = useMutation({
    mutationFn: () => api.post("/api/backups"),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["backups"] }),
  });
  return (
    <Card title="Backups and export">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        The database on the server is the record of everything. It is backed up automatically
        {q.data ? ` every ${q.data.intervalHours} hours, keeping the last ${q.data.keep}` : ""}. A full export includes the database and every file you uploaded. Pearson's papers are left out, because they download again from Pearson.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button icon={<Archive className="size-4" />} loading={create.isPending} onClick={() => create.mutate()}>
          Back up now
        </Button>
        <a
          href="/api/export.tar"
          className="touch-target inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          <Download className="size-4" /> Download everything
        </a>
      </div>
      <ErrorNote error={q.error ?? create.error} className="mt-2" />
      {q.data && q.data.backups.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
          {q.data.backups.map((b) => (
            <li key={b.name} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1 truncate">{fmtDateTime(b.createdAt)}</span>
              <span className="text-xs text-slate-500">{bytes(b.size)}</span>
              <a href={`/api/backups/${encodeURIComponent(b.name)}`} className="text-indigo-700 underline dark:text-indigo-300">
                Download
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-slate-500">To restore, stop the server and run npm run db:restore with the backup file. See the README.</p>
    </Card>
  );
}

function DeviceSection() {
  const sync = useSync();
  const [estimate, setEstimate] = useState<{
    usage: number;
    quota: number;
    persisted: boolean;
  } | null>(null);
  const [queued, setQueued] = useState<number | null>(null);
  const [asked, setAsked] = useState<boolean | null>(null);
  const load = () => {
    void storageEstimate().then(setEstimate);
    void queueCount().then(setQueued);
  };
  useEffect(load, [sync.pending]);
  return (
    <Card title="This device">
      <div className="space-y-3 text-sm">
        <div className="flex items-start gap-3">
          <HardDrive className="mt-0.5 size-5 text-slate-400" aria-hidden />
          <div>
            <p>
              {LOCAL ? "All your work, papers and uploads are stored in this browser on this iPad." : "Handwriting is saved on this device first, then sent to the server. Papers you open are kept here for offline use."}
              {estimate && ` This app uses ${bytes(estimate.usage)} of the ${bytes(estimate.quota)} the browser allows.`}
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              {queued === null || (LOCAL && queued === 0) ? "" : queued === 0 ? "Everything on this device has reached the server." : `${queued} change${queued === 1 ? "" : "s"} waiting to ${LOCAL ? "be saved" : "reach the server"}.`}
            </p>
            {queued !== null && queued > 0 && (
              <Button size="sm" className="mt-2" onClick={() => void flush().then(load)}>
                Send now
              </Button>
            )}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
          {estimate?.persisted || asked ? (
            <p>The browser has agreed to keep this app's data and not clear it to free space.</p>
          ) : (
            <>
              <p>Browsers can clear website data when storage runs low. {LOCAL ? "Everything in the app would then be lost." : "Unsent handwriting would then be lost."} Adding the app to your home screen, or allowing persistent storage, makes that much less likely.{LOCAL && " Backup files are the only protection against it."}</p>
              <Button size="sm" className="mt-2" onClick={() => void requestPersistentStorage().then((ok) => (setAsked(ok), load()))}>
                Ask the browser to keep data
              </Button>
              {asked === false && <p className="mt-1 text-xs text-slate-500">The browser declined. On iPad, add the app to the home screen (Share, then Add to Home Screen).</p>}
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
