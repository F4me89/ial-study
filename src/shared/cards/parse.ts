// The flashcards that come with the app are written in advance, one text file per unit in this
// folder, so they cost nothing and work offline. scripts/cards/build.ts turns them into cards.json.
//   ## 1.2
//   ? What is a monosaccharide?
//   = A single sugar unit, such as glucose.
// Lines that follow a "?" or "=" line and start with neither belong to the same side of the card.
// They are joined with two spaces and a new line, which Markdown shows as a new line.

export interface BuiltInCard {
  topicCode: string;
  front: string;
  back: string;
}

/** cards.json: unit id, then topic code, then [front, back] pairs, all in specification order. */
export type BuiltInCards = Record<string, Record<string, [front: string, back: string][]>>;

export function parseCards(file: string): BuiltInCard[] {
  const cards: BuiltInCard[] = [];
  let topicCode = "";
  let side: "front" | "back" | null = null;
  file.split("\n").forEach((line, i) => {
    const fail = (why: string) => {
      throw new Error(`Line ${i + 1}: ${why}: ${line}`);
    };
    const last = cards.at(-1);
    if (line.startsWith("## ")) {
      topicCode = line.slice(3).trim();
      side = null;
    } else if (line.startsWith("? ")) {
      if (!topicCode) fail("a card before the first topic");
      if (side === "front") fail("the card before has no answer");
      cards.push({ topicCode, front: line.slice(2).trim(), back: "" });
      side = "front";
    } else if (line.startsWith("= ")) {
      if (side !== "front") fail("an answer without a question");
      last!.back = line.slice(2).trim();
      side = "back";
    } else if (line.trim()) {
      if (!side) fail("text outside a card");
      last![side!] += `  \n${line.trimEnd()}`;
    }
  });
  return cards;
}
