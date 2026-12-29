import { SELF_MARK_LABELS, type SelfMark } from "@shared/constants";

// Formatting helpers. British English date formats.

export function pct(x: number | null | undefined, digits = 0): string {
  if (x == null || Number.isNaN(x)) return "n/a";
  return `${(x * 100).toFixed(digits)}%`;
}

export function marks(awarded: number | null | undefined, available: number | null | undefined): string {
  if (awarded == null || available == null) return "not marked";
  return `${fmtNum(awarded)}/${fmtNum(available)}`;
}

/** The mark that counts for an answer: the student's own ("Right"), or marks out of a total. */
export function answerMark(a: { selfMark?: SelfMark | null; markedBy?: string | null; marksAwarded: number | null; marksAvailable: number | null }): string {
  return a.markedBy === "student" && a.selfMark ? SELF_MARK_LABELS[a.selfMark] : marks(a.marksAwarded, a.marksAvailable);
}

export function fmtNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** Dollars. Small amounts keep three decimals, because one answer costs a cent or two. */
export function usd(x: number): string {
  if (x > 0 && x < 0.001) return "under $0.001";
  return `$${x.toFixed(x > 0 && x < 0.1 ? 3 : 2)}`;
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export function fmtDate(d: string | number | Date | null | undefined): string {
  if (d == null) return "";
  return dateFmt.format(new Date(d));
}

export function fmtDateTime(d: string | number | Date | null | undefined): string {
  if (d == null) return "";
  return dateTimeFmt.format(new Date(d));
}

export function fmtTime(d: string | number | Date | null | undefined): string {
  if (d == null) return "";
  return timeFmt.format(new Date(d));
}

/** "3 minutes ago", "yesterday", "12 Mar 2026". */
export function relative(d: string | number | Date | null | undefined, now = Date.now()): string {
  if (d == null) return "";
  const t = new Date(d).getTime();
  const diff = now - t;
  const min = Math.round(diff / 60_000);
  if (Math.abs(min) < 1) return "just now";
  if (min > 0 && min < 60) return `${min} minute${min === 1 ? "" : "s"} ago`;
  const h = Math.round(min / 60);
  if (min > 0 && h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const days = Math.round(h / 24);
  if (min > 0 && days === 1) return "yesterday";
  if (min > 0 && days < 7) return `${days} days ago`;
  return fmtDate(t);
}

/** Time until a future date: "in 10 minutes", "in 3 days". */
export function until(d: string | number | Date, now = Date.now()): string {
  const diff = new Date(d).getTime() - now;
  const min = Math.round(diff / 60_000);
  if (min < 1) return "now";
  if (min < 60) return `${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h`;
  const days = Math.round(h / 24);
  if (days < 31) return `${days} d`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} mo`;
  return `${(days / 365).toFixed(1)} y`;
}

export function duration(sec: number | null | undefined): string {
  if (sec == null) return "";
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function minutes(sec: number | null | undefined): string {
  if (sec == null) return "";
  const m = Math.round(sec / 60);
  return `${m} min`;
}

export function daysUntil(isoDate: string, now = new Date()): number {
  const target = new Date(`${isoDate}T09:00:00`);
  return Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
}

export function plural(n: number, word: string, pluralWord = `${word}s`): string {
  return `${n} ${n === 1 ? word : pluralWord}`;
}

export function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function titleCase(s: string): string {
  return s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
