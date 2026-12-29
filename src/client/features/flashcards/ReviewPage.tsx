import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircleQuestion, Pause, Pencil } from "lucide-react";
import { api, ApiError, qs } from "../../lib/api";
import { useSubjectId, useUnitLookup } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { pct, plural, until } from "../../lib/format";
import type { Flashcard, QueueCard } from "../../lib/types";
import { SourceBadge, UnitTag } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { Button, Card, EmptyState, ErrorNote, Kbd, LinkButton, PageHeader, PageLoading } from "../../components/ui";
import { CardEditor } from "./CardEditor";

const KIND_TITLES: Record<string, string> = {
  due: "Daily review",
  difficult: "Difficult cards",
  recent_failed: "Recently forgotten",
  unit: "Unit review",
  topic: "Topic review",
  subject: "Subject review",
  all: "All cards",
};

const RATINGS = [
  { rating: 1, key: "again", label: "Again", hint: "Forgot", className: "bg-rose-600 hover:bg-rose-500 text-white" },
  { rating: 2, key: "hard", label: "Hard", hint: "Remembered with effort", className: "bg-amber-500 hover:bg-amber-400 text-white" },
  { rating: 3, key: "good", label: "Good", hint: "Remembered", className: "bg-emerald-600 hover:bg-emerald-500 text-white" },
  { rating: 4, key: "easy", label: "Easy", hint: "Instant", className: "bg-sky-600 hover:bg-sky-500 text-white" },
] as const;

/**
 * Cards due again within this time (short learning and relearning steps) stay in this review.
 * They come back once their step has passed, or earlier if the student asks.
 */
const REQUEUE_WITHIN_MS = 20 * 60_000;

type ReviewCard = QueueCard & { requeued?: boolean };

/** A second tap this soon after rating a card is a double tap, not a wish to see the next answer. */
const DOUBLE_TAP_MS = 300;

export function ReviewPage() {
  const [params] = useSearchParams();
  const qc = useQueryClient();
  const lookup = useUnitLookup();
  const { sessionId, askTutor } = useUi();
  const kind = params.get("kind") ?? "due";
  const unitIds = params.get("unitIds") ?? "";
  const topicIds = params.get("topicIds") ?? "";
  const current = useSubjectId();
  // The units in the address decide the subject. Otherwise it is the subject on screen.
  const subjectId = unitIds || topicIds ? "" : params.get("subjectId") || current;
  const query = useQuery({
    queryKey: ["flashcard-queue", kind, unitIds, topicIds, subjectId],
    queryFn: () => api.get<{ cards: QueueCard[] }>(`/api/flashcards/queue${qs({ kind, unitIds, topicIds, subjectId, limit: 100 })}`),
    // A review works through one snapshot of the queue: refetching part-way would start it again.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    // The snapshot is dropped on leaving, so opening a review again always asks for the current cards.
    gcTime: 0,
  });

  const [queue, setQueue] = useState<ReviewCard[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<{ cardId: string; rating: number }[]>([]);
  const [editing, setEditing] = useState<Flashcard | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [reviewEarly, setReviewEarly] = useState(false);
  const shownAt = useRef(Date.now());
  const ratedAt = useRef(0);

  useEffect(() => {
    if (query.data) {
      setQueue(query.data.cards);
      setResults([]);
      setRevealed(false);
      shownAt.current = Date.now();
    }
  }, [query.data]);

  const card = queue[0];
  const unit = card ? lookup.get(card.unitId) : undefined;
  // Only cards still being learned are left, and the next one is not due yet.
  const waitMs = card?.requeued && !reviewEarly ? Date.parse(card.due) - now : 0;
  const waiting = waitMs > 0;
  useEffect(() => {
    if (!waiting) return;
    const t = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(t);
  }, [waiting]);
  useScreenContext({
    screen: card ? `Flashcard review. Front of the current card: ${card.front}${revealed ? ` / Back: ${card.back}` : " (answer not revealed yet)"}` : "Flashcard review",
    unitId: card?.unitId ?? null,
    topicId: card?.topicId ?? null,
  });

  const rate = useMutation({
    mutationFn: ({ c, rating }: { c: QueueCard; rating: number }) =>
      api.post<{ card: Flashcard; intervals: QueueCard["intervals"] }>(`/api/flashcards/${c.id}/review`, { rating, durationMs: Math.min(3_600_000, Date.now() - shownAt.current), sessionId }),
    onSuccess: ({ card: updated, intervals }, { c, rating }) => {
      ratedAt.current = Date.now();
      setResults((r) => [...r, { cardId: c.id, rating }]);
      setQueue((q) => {
        const rest = q.slice(1);
        const comesBack = new Date(updated.due).getTime() - Date.now() < REQUEUE_WITHIN_MS && !updated.suspended;
        if (!comesBack) return rest;
        // Cards being learned wait behind the others, in the order they fall due.
        const learning = [...rest.filter((x) => x.requeued), { ...updated, intervals, requeued: true }].sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
        return [...rest.filter((x) => !x.requeued), ...learning];
      });
      setRevealed(false);
      setReviewEarly(false);
      setNow(Date.now());
      shownAt.current = Date.now();
      void qc.invalidateQueries({ queryKey: ["flashcard-stats"] });
      void qc.invalidateQueries({ queryKey: ["flashcards"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err, { c }) => {
      if (err instanceof ApiError && err.status === 404) drop(c.id);
    },
  });

  // The card is out of this review: suspended just now, or deleted since the review began.
  const drop = (id: string) => {
    setQueue((q) => q.filter((c) => c.id !== id));
    setRevealed(false);
    shownAt.current = Date.now();
    void qc.invalidateQueries({ queryKey: ["flashcard-stats"] });
    void qc.invalidateQueries({ queryKey: ["flashcards"] });
    void qc.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const suspend = useMutation({ mutationFn: (id: string) => api.patch(`/api/flashcards/${id}`, { suspended: true }), onSuccess: (_r, id) => drop(id), onError: (err, id) => err instanceof ApiError && err.status === 404 && drop(id) });

  const onRate = useCallback(
    (rating: number) => {
      if (!card || !revealed || rate.isPending) return;
      rate.mutate({ c: card, rating });
    },
    [card, revealed, rate],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editing || (e.target as HTMLElement)?.closest("input, textarea, select, [contenteditable]")) return;
      if ((e.key === " " || e.key === "Enter") && !revealed && card && !waiting) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        onRate(Number(e.key));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, card, onRate, editing, waiting]);

  const summary = useMemo(() => {
    const unique = new Map<string, number>();
    for (const r of results) if (!unique.has(r.cardId)) unique.set(r.cardId, r.rating);
    const first = [...unique.values()];
    return { cards: unique.size, reviews: results.length, forgotten: first.filter((r) => r === 1).length, remembered: first.filter((r) => r > 1).length };
  }, [results]);

  const title = KIND_TITLES[kind] ?? "Review";

  if (query.isLoading) return <PageLoading />;
  if (query.error) return <ErrorNote className="m-6" error={query.error} retry={() => void query.refetch()} />;

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-4 py-6 sm:px-6">
      <PageHeader back={{ to: "/flashcards", label: "Flashcards" }} title={title} subtitle={card ? `${plural(queue.length, "card")} left · ${summary.reviews} reviewed` : undefined} />

      {!card ? (
        summary.reviews > 0 ? (
          <Card title="Review finished">
            <p className="text-sm">
              You reviewed {plural(summary.cards, "card")}. First try: remembered {summary.remembered}, forgot {summary.forgotten}
              {summary.cards ? ` (${pct(summary.remembered / summary.cards)} remembered)` : ""}.
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Forgotten cards are scheduled again soon. The topics they belong to count as weaker in your progress until you remember them.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkButton to="/flashcards" variant="primary">
                Back to flashcards
              </LinkButton>
              <Button onClick={() => void query.refetch()}>Check for more cards</Button>
            </div>
          </Card>
        ) : (
          <EmptyState title="Nothing to review here" action={<LinkButton to="/flashcards">Back to flashcards</LinkButton>}>
            {kind === "due" ? "No cards are due, and no new cards are left for today. Come back later, or review a unit or topic." : "There are no cards for this selection."}
          </EmptyState>
        )
      ) : waiting ? (
        <Card title="Still learning">
          <p className="text-sm">
            {queue.length === 1 ? "The card you are learning comes" : `The ${queue.length} cards you are learning come`} back in {plural(Math.max(1, Math.ceil(waitMs / 60_000)), "minute")}. A short gap before seeing {queue.length === 1 ? "it" : "them"} again helps you remember.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() => {
                setReviewEarly(true);
                shownAt.current = Date.now();
              }}
            >
              Review now
            </Button>
            <Button onClick={() => setQueue([])}>Finish for now</Button>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">If you finish now, {queue.length === 1 ? "it stays" : "they stay"} scheduled and {queue.length === 1 ? "appears" : "appear"} in your next review.</p>
        </Card>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {unit && <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />}
            <SourceBadge source={card.source} />
            {card.state === 0 && <span className="font-medium text-indigo-700 dark:text-indigo-300">New card</span>}
            {card.lapses > 0 && <span>Forgotten {plural(card.lapses, "time")} before</span>}
            <span className="flex-1" />
            <button type="button" className="flex min-h-9 items-center gap-1 px-1 underline" onClick={() => setEditing(card)}>
              <Pencil className="size-3.5" aria-hidden /> Edit
            </button>
            <button type="button" className="flex min-h-9 items-center gap-1 px-1 underline" disabled={suspend.isPending} onClick={() => suspend.mutate(card.id)} title="Stop showing this card. You can resume it on the Flashcards page.">
              <Pause className="size-3.5" aria-hidden /> Suspend
            </button>
            {card.topicId && (
              <Link to={`/topics/${encodeURIComponent(card.topicId)}`} className="underline">
                Topic
              </Link>
            )}
          </div>

          <section aria-label="Card" className="min-h-64 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-lg">
              <Markdown>{card.front}</Markdown>
            </div>
            {revealed && (
              <div className="mt-6 border-t border-dashed border-slate-200 pt-6 dark:border-slate-700">
                <Markdown>{card.back}</Markdown>
                {card.explanation && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <Markdown>{card.explanation}</Markdown>
                  </div>
                )}
              </div>
            )}
          </section>

          <div className="safe-bottom sticky bottom-0 mt-4 bg-slate-50/90 py-3 backdrop-blur dark:bg-slate-950/90">
            {!revealed ? (
              <Button variant="primary" size="lg" className="w-full" onClick={() => Date.now() - ratedAt.current > DOUBLE_TAP_MS && setRevealed(true)}>
                Show answer <Kbd>Space</Kbd>
              </Button>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {RATINGS.map((r) => (
                  <button
                    key={r.rating}
                    type="button"
                    disabled={rate.isPending}
                    onClick={() => onRate(r.rating)}
                    className={`touch-target flex flex-col items-center rounded-2xl px-2 py-2.5 text-sm font-semibold shadow-sm transition disabled:opacity-50 ${r.className}`}
                  >
                    <span>{r.label}</span>
                    <span className="text-xs font-normal opacity-90">{until(card.intervals[r.key], 0)}</span>
                    <span className="hidden text-[11px] font-normal opacity-80 sm:block">
                      {r.hint} · <span className="font-mono">{r.rating}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <ErrorNote error={rate.error ?? suspend.error} className="mt-2" />
            {revealed && (
              <button
                type="button"
                className="mx-auto mt-2 flex items-center gap-1 text-xs text-slate-500 underline"
                onClick={() => askTutor({ unitId: card.unitId, topicId: card.topicId }, { title: "A flashcard I keep forgetting", prompt: `Help me understand and remember this. Card: "${card.front}" Answer: "${card.back}"` })}
              >
                <MessageCircleQuestion className="size-3.5" /> Ask the tutor about this card
              </button>
            )}
          </div>
        </>
      )}
      <CardEditor open={editing !== null} onClose={() => setEditing(null)} card={editing} onSaved={(saved) => setQueue((q) => q.map((c) => (c.id === saved.id ? { ...c, ...saved } : c)))} />
    </div>
  );
}
