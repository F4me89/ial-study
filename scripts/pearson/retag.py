# Second tagging pass: matches each question to topics from the question, its mark scheme and what the
# examiner report says about it, with the cues in cues.py on top of the word match in tag.py.
import collections, json, math, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import tag, er as ER
from cues import C
from parse import pages_of


class Texts:
    """Reads the kept text of each PDF, one question at a time."""

    def __init__(self, textdir):
        self.dir = textdir
        self.cache = {}

    def pages(self, doc):
        if not doc:
            return None
        if doc["file"] not in self.cache:
            p = os.path.join(self.dir, doc["file"] + ".txt")
            self.cache[doc["file"]] = pages_of(p) if os.path.exists(p) else None
        return self.cache[doc["file"]]

    def question(self, s, q):
        p = self.pages(s["qp"])
        return tag.question_text(p, {"n": q["n"], "start": q["ps"], "end": q["pe"]}) if p else ""

    def report(self, s, q):
        p = self.pages(s.get("er"))
        if not p or not q.get("er"):
            return ""
        n = int(re.match(r"\d+", q["n"]).group(0))
        out, on = [], False
        for pg in range(q["er"][0], min(q["er"][1], len(p)) + 1):
            for l in p[pg - 1].splitlines():
                m = ER.HEAD.match(l) or ER.BARE.match(l)
                if m:
                    k = int(m.group(1))
                    if k == n:
                        on = True
                    elif on and k > n:
                        return "\n".join(out)
                if on:
                    out.append(l)
        return "\n".join(out)

    def scheme(self, s, q):
        p = self.pages(s.get("ms"))
        if not p or not q.get("ms"):
            return ""
        return "\n".join(p[i - 1] for i in range(q["ms"][0], min(q["ms"][1], len(p)) + 1))


def flat(t):
    return re.sub(r"\s+", " ", re.sub(r"\.{4,}|_{3,}", " ", t)).lower()


# How much each text counts. Mark scheme pages are shared by neighbouring questions, so they count least.
# Maths loses its notation in PDF text, so there the report counts most. Elsewhere the question does.
MATHS = {"q": 1.0, "er": 1.2, "ms": 0.3}
WORDS = {"q": 1.0, "er": 0.4, "ms": 0.25}
MATHS_UNITS = ("WMA", "WFM", "WST", "WME", "WDM")


def scores(tdocs, unit, texts):
    leaves = tdocs[unit][0]
    total = collections.Counter()
    for kind, raw in texts.items():
        if not raw:
            continue
        w = (MATHS if unit[:3] in MATHS_UNITS else WORDS)[kind]
        for tid, sc in cosine(tdocs, unit, raw).items():
            total[tid] += w * COS * sc
        t = flat(raw)
        for r in leaves:
            for pat, pw in C.get(unit, {}).get(r["code"], []):
                n = min(3, len(re.findall(pat, t)))
                if n:
                    total[r["id"]] += w * pw * (1 + 0.35 * (n - 1))
    return total


COS = 2.0


def cosine(tdocs, unit, text):
    leaves, vecs, idf, _ = tdocs[unit]
    tf = collections.Counter(tag.tokens(text))
    qv = {w: (1 + math.log(f)) * idf.get(w, 0) for w, f in tf.items()}
    qn = math.sqrt(sum(x * x for x in qv.values())) or 1
    return {r["id"]: sum(qv.get(w, 0) * x for w, x in vecs[r["id"]].items()) / qn for r in leaves}


def topics_for(tdocs, unit, texts, share=0.5, most=3):
    ranked = scores(tdocs, unit, texts).most_common()
    if not ranked or ranked[0][1] < 0.15:
        return []
    best = ranked[0][1]
    return [t for t, sc in ranked[:most] if sc >= share * best]


# Units whose first-pass tags checked out as well or better: practical papers and History.
KEEP = {"WBI13", "WBI16", "WHI01", "WHI02", "WHI03", "WHI04"}


def main():
    """retag.py catalogue.json topics.json textdir fixes.json: rewrites the topics in the catalogue."""
    cat_path = sys.argv[1]
    cat = json.load(open(cat_path)); topics = json.load(open(sys.argv[2])); X = Texts(sys.argv[3]); fixes = json.load(open(sys.argv[4]))
    tdocs = tag.build_index({u: r for u, r in topics.items() if not u.startswith("WHI")})
    known = {r["id"] for rows in topics.values() for r in rows}
    stats, used = collections.Counter(), set()
    for s in cat["sittings"]:
        for q in s["questions"]:
            unit = s["unit"]
            old = [q["topic"], *q.get("extra", [])] if q.get("topic") else []
            key = f"{s['qp']['file']}#{q['n']}"
            if key in fixes:
                new = [f"{unit}:{c}" for c in fixes[key]]
                used.add(key)
            elif unit in KEEP and (old or unit.startswith("WHI")):
                new = old
            else:
                new = topics_for(tdocs, unit, {"q": X.question(s, q), "er": X.report(s, q), "ms": X.scheme(s, q)}) or old
            assert all(t in known for t in new), (key, new)
            stats["questions"] += 1
            if new == old:
                continue
            stats["changed"] += 1
            stats["new main topic"] += new[:1] != old[:1]
            # What the first catalogue said, so the app can tell its own old tags from the student's changes.
            q.setdefault("was", [t.split(":", 1)[1] for t in old])
            q["topic"] = new[0]
            q.pop("extra", None)
            if new[1:]:
                q["extra"] = new[1:]
            if q["was"] == [t.split(":", 1)[1] for t in new]:
                del q["was"]
    assert used == set(fixes), set(fixes) - used
    import datetime
    cat["version"] = datetime.date.today().isoformat() + f".{stats['questions']}"
    json.dump(cat, open(cat_path, "w"), ensure_ascii=False, separators=(",", ":"))
    version_ts = os.path.join(os.path.dirname(cat_path), "version.ts")
    src = open(version_ts).read()
    open(version_ts, "w").write(re.sub(r'(CATALOGUE_VERSION = ")[^"]*', lambda m: m.group(1) + cat["version"], src))
    print(dict(stats))


if __name__ == "__main__":
    main()
