/**
 * The chosen topics and everything below them. It follows each topic's parent, because codes don't
 * show it: in Geography the option B1 has the topic 3.5.1, and 4.3.1 is no part of option 4.
 */
export function withSubtopics(topics: { id: string; parentId: string | null }[], chosen: string[]): Set<string> {
  const out = new Set(chosen);
  for (let grew = true; grew; ) {
    grew = false;
    for (const t of topics) {
      if (t.parentId && out.has(t.parentId) && !out.has(t.id)) {
        out.add(t.id);
        grew = true;
      }
    }
  }
  return out;
}
