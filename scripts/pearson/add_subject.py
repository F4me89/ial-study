# Adds the units of a new subject to catalogue.json, or replaces them, and leaves every other unit alone.
# The topics come from the second tagging pass (retag.py), with the first pass as a fallback.
import collections, json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import tag
from build_catalogue import rows_for, sort_key, write
from retag import Texts, topics_for


def crowded(s, q):
    """Multiple-choice answers share a mark scheme page, which then says more about the other questions."""
    return bool(q.get("ms")) and sum(1 for x in s["questions"] if x.get("ms") and x["ms"][0] <= q["ms"][0] <= x["ms"][1]) > 2


def main():
    """add_subject.py catalogue.json final.json sittings.json textdir topics.json fixes.json [essays.json]"""
    path, final, sittings, textdir, topics, fixes = sys.argv[1:7]
    cat, final, sittings, topics, fixes = (json.load(open(p)) for p in (path, final, sittings, topics, fixes))
    if len(sys.argv) > 7:
        # Topics from essays.py. A correction made by hand still wins.
        fixes = {**json.load(open(sys.argv[7])), **fixes}
    rows, locked, stats = rows_for(final, sittings, textdir)
    units = {s["unit"] for s in sittings}
    tdocs = tag.build_index({u: topics[u] for u in units})
    texts = Texts(textdir)
    for s in rows:
        for q in s["questions"]:
            fixed = fixes.get(f"{s['qp']['file']}#{q['n']}")
            read = {"q": texts.question(s, q), "er": texts.report(s, q), "ms": "" if crowded(s, q) else texts.scheme(s, q)}
            new = [f"{s['unit']}:{c}" for c in fixed] if fixed else topics_for(tdocs, s["unit"], read)
            if new:
                q["topic"] = new[0]
                q.pop("extra", None)
                if new[1:]:
                    q["extra"] = new[1:]
            stats["with a topic"] += 1 if q.get("topic") else 0
    cat["sittings"] = sorted([r for r in cat["sittings"] if r["unit"] not in units] + rows, key=sort_key)
    cat["locked"] = [r for r in cat["locked"] if r["unit"] not in units] + locked
    print(write(cat, path), dict(stats), os.path.getsize(path), "bytes")


if __name__ == "__main__":
    main()
