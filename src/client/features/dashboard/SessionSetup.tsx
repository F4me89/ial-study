import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { clsx } from "clsx";
import { BookOpen, Brain, ClipboardList, FileText, RotateCcw, Target, Timer } from "lucide-react";
import { api } from "../../lib/api";
import { useCurriculum } from "../../lib/queries";
import { useUi } from "../../lib/store";
import type { LearningSession } from "../../lib/types";
import { LEARNING_MODE_LABELS, LEARNING_MODES, type LearningMode } from "@shared/constants";
import { SubjectChips, TopicPicker, UnitChips } from "../../components/pickers";
import { Button, Checkbox, ErrorNote, Field } from "../../components/ui";

const MODE_INFO: Record<LearningMode, { icon: typeof BookOpen; text: string }> = {
  learn: { icon: BookOpen, text: "Lessons, worked examples and check questions on new topics." },
  practice: { icon: ClipboardList, text: "Questions from the bank, marked with feedback." },
  past_paper: { icon: FileText, text: "A full Pearson past paper, untimed or timed." },
  revise: { icon: Brain, text: "Due flashcards and topics you have studied before." },
  review_mistakes: { icon: RotateCcw, text: "Go back over errors and retry questions you got wrong." },
  timed_exam: { icon: Timer, text: "Exam conditions with a countdown and no unprompted help." },
  weak_topics: { icon: Target, text: "Topics where your marked work shows gaps." },
};

/** Choose subject, units, topics and a learning mode, then start a session. */
export function SessionSetup() {
  const { data } = useCurriculum();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const setSessionId = useUi((s) => s.setSessionId);
  const [subjectId, setSubjectId] = useState<string>("mathematics");
  const [unitIds, setUnitIds] = useState<string[]>([]);
  const [chooseTopics, setChooseTopics] = useState(false);
  const [topicIds, setTopicIds] = useState<string[]>([]);
  const [mode, setMode] = useState<LearningMode>("learn");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const subjects = data?.subjects ?? [];
  const units = useMemo(() => {
    const all = subjects.flatMap((s) => s.units.filter((u) => u.status !== "excluded"));
    return subjectId === "mixed" ? all : all.filter((u) => u.subjectId === subjectId);
  }, [subjects, subjectId]);

  async function start() {
    setBusy(true);
    setError(null);
    try {
      const s = await api.post<LearningSession>("/api/sessions", {
        mode,
        subjectId: subjectId === "mixed" ? null : subjectId,
        unitIds,
        topicIds: chooseTopics ? topicIds : [],
      });
      setSessionId(s.id);
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      navigate(`/sessions/${s.id}`);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Field label="Subject">
        {() => (
          <SubjectChips
            subjects={subjects}
            value={subjectId}
            onChange={(id) => {
              setSubjectId(id);
              setUnitIds([]);
              setTopicIds([]);
            }}
          />
        )}
      </Field>
      <Field label={subjectId === "mixed" ? "Units (choose two or more for mixed practice)" : "Units"}>
        {() =>
          units.length ? (
            <UnitChips
              units={units}
              selected={unitIds}
              onChange={(ids) => {
                setUnitIds(ids);
                setTopicIds((t) => t.filter((x) => ids.some((u) => x.startsWith(`${u}:`))));
              }}
            />
          ) : (
            <p className="text-sm text-slate-500">No units of this subject are included. Change this under Subjects.</p>
          )
        }
      </Field>
      <div>
        <Checkbox checked={chooseTopics} onChange={setChooseTopics} label="Choose specific topics (otherwise the whole unit)" disabled={!unitIds.length} />
        {chooseTopics && unitIds.length > 0 && (
          <div className="mt-2">
            <TopicPicker unitIds={unitIds} selected={topicIds} onChange={setTopicIds} />
          </div>
        )}
      </div>
      <Field label="Learning mode">
        {() => (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {LEARNING_MODES.map((m) => {
              const Icon = MODE_INFO[m].icon;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={clsx(
                    "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                    mode === m ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950" : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800",
                  )}
                >
                  <Icon className={clsx("mt-0.5 size-5 shrink-0", mode === m ? "text-indigo-600" : "text-slate-500")} aria-hidden />
                  <span>
                    <span className="block text-sm font-semibold">{LEARNING_MODE_LABELS[m]}</span>
                    <span className="block text-xs text-slate-600 dark:text-slate-400">{MODE_INFO[m].text}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Field>
      <ErrorNote error={error} />
      <Button variant="primary" size="lg" onClick={() => void start()} loading={busy} disabled={!unitIds.length || (chooseTopics && !topicIds.length)}>
        Start session
      </Button>
    </div>
  );
}
