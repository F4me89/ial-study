// Cheat sheets are written in advance and kept in the repo, one Markdown file per unit, so opening
// one costs nothing and works offline. Each sheet starts with a line such as
//   ## Carbohydrates [1.2, 1.4]
// which names it and lists the topics it covers, and ends with a line that starts "Sources: ".

export interface CheatSheet {
  unitId: string;
  title: string;
  /** Topic codes the sheet covers, in order. */
  covers: string[];
  body: string;
  sources: string;
}

const HEADING = /^## (.+?) \[([^\]]+)\]\s*$/;

export function parseSheets(unitId: string, file: string): CheatSheet[] {
  const sheets: CheatSheet[] = [];
  let lines: string[] = [];
  const finish = () => {
    const sheet = sheets.at(-1);
    if (!sheet) return;
    const at = lines.findLastIndex((l) => l.startsWith("Sources: "));
    sheet.sources = at < 0 ? "" : lines.slice(at).join(" ").replace(/^Sources: /, "").trim();
    sheet.body = (at < 0 ? lines : lines.slice(0, at)).join("\n").trim();
  };
  for (const line of file.split("\n")) {
    const m = HEADING.exec(line);
    if (m) {
      finish();
      lines = [];
      sheets.push({ unitId, title: m[1], covers: m[2].split(",").map((c) => c.trim()), body: "", sources: "" });
    } else lines.push(line);
  }
  finish();
  return sheets;
}

/**
 * The sheets for a topic: the one that covers it, or all of its subtopics' sheets, in order.
 * The subtopics are passed in, because their codes don't always follow from the topic's own: in
 * Geography the option B1 has the topic 3.5.1, and 4.3.1 is no part of option 4.
 */
export function sheetsFor(sheets: CheatSheet[], topicCode: string, subtopicCodes: string[] = []): CheatSheet[] {
  const own = sheets.filter((s) => s.covers.includes(topicCode));
  return own.length ? own : sheets.filter((s) => s.covers.some((c) => subtopicCodes.some((sub) => c === sub || c.startsWith(`${sub}.`))));
}
