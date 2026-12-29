import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../lib/api";
import { useStudyUnits } from "../../lib/queries";
import { useUi } from "../../lib/store";
import { plural } from "../../lib/format";
import type { DocumentBundle } from "../../lib/types";
import { WORKSPACE_MODE_LABELS, WORKSPACE_MODES, type WorkspaceMode } from "@shared/constants";
import { TopicPicker, UnitChips } from "../../components/pickers";
import { Button, Checkbox, Disclosure, ErrorNote, Field, Input, Modal, Segmented } from "../../components/ui";

export interface PracticePreset {
  unitIds?: string[];
  topicIds?: string[];
  mode?: WorkspaceMode;
  weakTopics?: boolean;
  onlyIncorrect?: boolean;
  count?: number;
  timeLimitMin?: number;
  title?: string;
  /** The kinds of question to take. Every kind when left out. */
  sources?: ("official" | "ai_generated" | "user")[];
}

const MODE_HELP: Record<WorkspaceMode, string> = {
  practice: "No timer. Ask the tutor whenever you like.",
  tutor_assisted: "The tutor panel stays open and guides you step by step.",
  timed: "Countdown timer. The tutor only helps if you ask, and that help is recorded.",
  independent: "No help unless you ask, recorded with the attempt. No timer.",
};

/** Builds a practice set from the question bank and opens it in the handwriting workspace. */
export function PracticeDialog({ open, onClose, preset }: { open: boolean; onClose: () => void; preset?: PracticePreset }) {
  const navigate = useNavigate();
  const { units } = useStudyUnits();
  const sessionId = useUi((s) => s.sessionId);
  const [unitIds, setUnitIds] = useState<string[]>([]);
  const [topicIds, setTopicIds] = useState<string[]>([]);
  const [chooseTopics, setChooseTopics] = useState(false);
  const [count, setCount] = useState(5);
  const [mode, setMode] = useState<WorkspaceMode>("practice");
  const [timeLimit, setTimeLimit] = useState(30);
  const [sources, setSources] = useState({ official: true, ai_generated: true, user: true });
  const [onlyIncorrect, setOnlyIncorrect] = useState(false);
  const [weak, setWeak] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setUnitIds(preset?.unitIds ?? []);
    setTopicIds(preset?.topicIds ?? []);
    setChooseTopics(Boolean(preset?.topicIds?.length));
    setMode(preset?.mode ?? "practice");
    setCount(preset?.count ?? 5);
    setTimeLimit(preset?.timeLimitMin ?? 30);
    setOnlyIncorrect(Boolean(preset?.onlyIncorrect));
    setWeak(Boolean(preset?.weakTopics));
    const kinds = preset?.sources ?? ["official", "ai_generated", "user"];
    setSources({ official: kinds.includes("official"), ai_generated: kinds.includes("ai_generated"), user: kinds.includes("user") });
    setError(null);
  }, [open, preset]);

  async function start() {
    setError(null);
    setBusy(true);
    try {
      const doc = await api.post<DocumentBundle>("/api/practice", {
        unitIds,
        topicIds: chooseTopics ? topicIds : [],
        count,
        mode,
        sources: (Object.keys(sources) as (keyof typeof sources)[]).filter((k) => sources[k]),
        onlyIncorrect,
        weakTopics: weak,
        timeLimitSec: mode === "timed" ? timeLimit * 60 : null,
        sessionId,
        title: preset?.title,
      });
      if (sessionId) void api.patch(`/api/sessions/${sessionId}/state`, { resumePath: `/workspace/${doc.document.id}` });
      onClose();
      navigate(`/workspace/${doc.document.id}`);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  const noSource = !Object.values(sources).some(Boolean);
  // What the folded options are set to, so nothing is chosen out of sight.
  const chosen = [
    units.filter((u) => unitIds.includes(u.id)).map((u) => u.shortCode).join(", "),
    weak ? "weak topics" : chooseTopics && topicIds.length ? plural(topicIds.length, "topic") : null,
    onlyIncorrect ? "ones I got wrong" : null,
    sources.official && !sources.ai_generated && !sources.user ? "past paper questions" : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Practice set"
      wide
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => void start()} loading={busy} disabled={!unitIds.length || noSource || (chooseTopics && !topicIds.length && !weak)}>
            Open in workspace
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {!preset?.unitIds?.length && <Field label="Units">{() => <UnitChips units={units} selected={unitIds} onChange={setUnitIds} />}</Field>}
        <Field label="Number of questions" hint="Unanswered questions come first, then ones you got wrong.">
          {(id) => <Input id={id} type="number" min={1} max={40} value={count} onChange={(e) => setCount(Math.max(1, Math.min(40, Number(e.target.value) || 1)))} className="max-w-32" />}
        </Field>
        <Field label="Conditions" hint={MODE_HELP[mode]}>
          {() => <Segmented value={mode} onChange={setMode} options={WORKSPACE_MODES.map((m) => ({ value: m, label: WORKSPACE_MODE_LABELS[m] }))} />}
        </Field>
        {mode === "timed" && (
          <Field label="Time limit (minutes)" hint="IAL maths papers give 90 minutes for 75 marks, about 1.2 minutes per mark.">
            {(id) => <Input id={id} type="number" min={1} max={240} value={timeLimit} onChange={(e) => setTimeLimit(Math.max(1, Math.min(240, Number(e.target.value) || 1)))} className="max-w-32" />}
          </Field>
        )}
        <Disclosure title="More options" hint={chosen}>
          <div className="space-y-4">
            {Boolean(preset?.unitIds?.length) && <Field label="Units">{() => <UnitChips units={units} selected={unitIds} onChange={setUnitIds} />}</Field>}
            <div className="flex flex-wrap gap-4">
              <Checkbox checked={weak} onChange={(v) => setWeak(v)} label="Only my weak topics" />
              <Checkbox checked={onlyIncorrect} onChange={setOnlyIncorrect} label="Only questions I got wrong" />
              {!weak && <Checkbox checked={chooseTopics} onChange={setChooseTopics} label="Choose topics" />}
            </div>
            {chooseTopics && !weak && <TopicPicker unitIds={unitIds} selected={topicIds} onChange={setTopicIds} />}
            <Field label="Question sources">
              {() => (
                <div className="flex flex-wrap gap-3 pt-2">
                  <Checkbox checked={sources.official} onChange={(v) => setSources((s) => ({ ...s, official: v }))} label="Official" />
                  <Checkbox checked={sources.ai_generated} onChange={(v) => setSources((s) => ({ ...s, ai_generated: v }))} label="AI-generated" />
                  <Checkbox checked={sources.user} onChange={(v) => setSources((s) => ({ ...s, user: v }))} label="Your own" />
                </div>
              )}
            </Field>
          </div>
        </Disclosure>
        <ErrorNote error={error} />
      </div>
    </Modal>
  );
}
