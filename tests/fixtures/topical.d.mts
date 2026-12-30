import type { TopicalPdf, TopicalSet } from "../../src/shared/topical/sets";

export const TOPICAL_BASE: string;
export function topicalSet(name: string): TopicalSet;
export function pairedSet(name: string): TopicalSet & { scheme: TopicalPdf };
export function topicalStandIn(url: string): Promise<Buffer | null>;
export function drawTopical(set: TopicalSet, which: "paper" | "scheme", edition?: string): Promise<Buffer>;
