import type { OptionGroupDef, UnitDef } from "./types";

// Some units let the student choose what to study: one of four History periods, or a set text for
// each part of an English Literature paper. A unit's choice is stored as option codes with commas
// between them.

export const chosenCodes = (selected: string | null | undefined): string[] => (selected ? selected.split(",").filter(Boolean) : []);

/** The choices to make in a unit. Without groups of its own, the unit has one: one of all its options. */
export function optionGroups(unit: Pick<UnitDef, "options" | "optionGroups">): OptionGroupDef[] {
  if (!unit.options?.length) return [];
  return unit.optionGroups ?? [{ code: "", label: "Option", pick: 1 }];
}

export interface OptionChoice {
  /** Options the student studies. */
  chosen: string[];
  /** Options left out, because the student chose others from the same group. */
  hidden: string[];
  /** Choices still to make. */
  missing: OptionGroupDef[];
}

export function optionChoice(unit: Pick<UnitDef, "options" | "optionGroups"> | undefined, selected: string | null | undefined): OptionChoice {
  const choice: OptionChoice = { chosen: [], hidden: [], missing: [] };
  if (!unit?.options?.length) return choice;
  const codes = new Set(chosenCodes(selected));
  for (const g of optionGroups(unit)) {
    const own = unit.options.filter((o) => (o.group ?? "") === g.code).map((o) => o.code);
    const picked = own.filter((c) => codes.has(c));
    choice.chosen.push(...picked);
    if (picked.length) choice.hidden.push(...own.filter((c) => !codes.has(c)));
    if (picked.length < g.pick) choice.missing.push(g);
  }
  return choice;
}

/** Says what is wrong with a choice, or null. */
export function optionProblem(unit: Pick<UnitDef, "options" | "optionGroups" | "shortCode">, selected: string): string | null {
  const codes = chosenCodes(selected);
  for (const c of codes) if (!unit.options?.some((o) => o.code === c)) return `${unit.shortCode} has no option ${c}.`;
  if (new Set(codes).size !== codes.length) return "The same option is chosen twice.";
  for (const g of optionGroups(unit)) {
    const n = unit.options!.filter((o) => (o.group ?? "") === g.code && codes.includes(o.code)).length;
    if (n > g.pick) return `${unit.shortCode}: choose ${g.pick} for ${g.label}.`;
  }
  return null;
}
