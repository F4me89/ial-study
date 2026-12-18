# Matches each indexed question to specification topics: TF-IDF over the topic wording plus
# exam-language cues (maths) and date ranges (History). Also finds the D1 answer-book pages.
import json, re, sys, os, math, collections
sys.path.insert(0, os.path.dirname(__file__))
from parse import pages_of, content_lines, TOTAL_RE, starts_question
from keywords import K

STOP = set("""a about above after again against all also an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having here how if in into is it its itself just more most no nor not now of off on once only or other our out over own same should so some such than that the their them then there these they this those through to too under until up very was were what when where which while who why will with would you your yours use used using show shows shown give given state states explain describe calculate suggest answer answers question questions marks mark total including include includes one two three four five six seven eight nine ten figure diagram table graph data information following below above each per may must time also its it's write space provided reasons reason why how""".split())
# Words every History question uses, whatever the topic.
HSTOP = set("""historian historians differ differs judgement judgements judgment assess view knowledge issue accurate accuracy extent agree far main significant significance years year period explanation explanations different own source sources extract extracts value enquiry enquiries interpretation interpretations evaluate evaluation context contextual contemporary convincing argument arguments view views statement relation relevant consider considering""".split())


def stem(w):
    for suf in ("ational", "ations", "ation", "ments", "ment", "ness", "ities", "ity", "ings", "ing", "ies", "ied", "ers", "er", "ed", "es", "s"):
        if len(w) > len(suf) + 3 and w.endswith(suf):
            return w[: -len(suf)]
    return w


HSTOP_STEMS = {stem(w) for w in HSTOP}


def tokens(text, history=False):
    for w in re.findall(r"[a-zA-Zα-ω]{3,}", text.lower()):
        if w in STOP or (history and w in HSTOP):
            continue
        s = stem(w)
        if history and s in HSTOP_STEMS:
            continue
        yield s


def question_text(pages, q):
    """Text of one question: from its number to its own total, without page furniture."""
    out = []
    n = q["n"]
    for pg in range(q["start"], q["end"] + 1):
        raw = pages[pg - 1]
        if pg == q["start"]:
            lines = raw.splitlines()
            for i, l in enumerate(lines):
                if starts_question(l, n):
                    raw = "\n".join(lines[i:])
                    break
        if pg == q["end"]:
            for m in TOTAL_RE.finditer(raw):
                if m.group(1) is None or m.group(1) == n:
                    raw = raw[: m.start()]
                    break
        out.append("\n".join(content_lines(raw)))
    return "\n".join(out)


YEAR_RANGE = re.compile(r"\b(1[5-9]\d\d|20[0-2]\d)\s*(?:[–-]|to)\s*(\d{2,4})\b")
DECADE = re.compile(r"\b(1[5-9]\d0|20[0-2]0)s\b")
YEAR = re.compile(r"\b(1[5-9]\d\d|20[0-2]\d)\b")


def ranges_in(text):
    """Year ranges a text refers to: explicit ranges, decades, then single years."""
    out = []
    used = []
    for m in YEAR_RANGE.finditer(text):
        a = int(m.group(1)); b = m.group(2)
        b = int(b) if len(b) == 4 else int(str(a)[: 4 - len(b)] + b)
        if b >= a:
            out.append((a, b)); used.append(m.span())
    for m in DECADE.finditer(text):
        a = int(m.group(1)); out.append((a, a + 9)); used.append(m.span())
    for m in YEAR.finditer(text):
        if any(s <= m.start() < e for s, e in used):
            continue
        y = int(m.group(1)); out.append((y, y))
    return out


def span_of(text):
    r = ranges_in(text)
    if not r:
        return None
    return (min(a for a, _ in r), max(b for _, b in r))


def overlap(q, t):
    """Jaccard overlap of two inclusive year ranges."""
    lo, hi = max(q[0], t[0]), min(q[1], t[1])
    inter = max(0, hi - lo + 1)
    union = max(q[1], t[1]) - min(q[0], t[0]) + 1
    return inter / union


def build_index(topics):
    tdocs = {}
    for unit, rows in topics.items():
        history = unit.startswith("WHI")
        byid = {r["id"]: r for r in rows}
        leaves = [r for r in rows if r["kind"] == "subtopic"]
        docs, spans = {}, {}
        for r in leaves:
            words = []
            words += list(tokens(r["title"], history)) * 3
            for p in r["points"]:
                words += list(tokens(p, history))
            if r.get("summary"):
                words += list(tokens(r["summary"], history))
            # Date range: the leaf's own, else the nearest ancestor's.
            span = span_of(r["title"]) or span_of(" ".join(r["points"][:1]))
            anc = byid.get(r["parentId"]) if r["parentId"] else None
            while anc is not None:
                words += list(tokens(anc["title"], history))
                if span is None:
                    span = span_of(anc["title"])
                anc = byid.get(anc["parentId"]) if anc.get("parentId") else None
            docs[r["id"]] = collections.Counter(words)
            spans[r["id"]] = span
        df = collections.Counter()
        for c in docs.values():
            for w in c:
                df[w] += 1
        n = max(1, len(docs))
        idf = {w: math.log((n + 1) / (d + 0.5)) for w, d in df.items()}
        vecs = {}
        for tid, c in docs.items():
            v = {w: (1 + math.log(f)) * idf[w] for w, f in c.items()}
            norm = math.sqrt(sum(x * x for x in v.values())) or 1
            vecs[tid] = {w: x / norm for w, x in v.items()}
        tdocs[unit] = (leaves, vecs, idf, spans)
    return tdocs


# Topics that come up as a side part of many questions: they should rarely win on cues alone.
SIDE_TOPICS = {"WME01": {"1.1"}, "WME02": set()}


def rank(tdocs, unit, option, text):
    leaves, vecs, idf, spans = tdocs[unit]
    history = unit.startswith("WHI")
    cands = [r for r in leaves if (option is None or r["optionCode"] == option)]
    low = text.lower()
    tf = collections.Counter(tokens(text, history))
    qv = {w: (1 + math.log(f)) * idf.get(w, 0) for w, f in tf.items()}
    qn = math.sqrt(sum(x * x for x in qv.values())) or 1
    qspan = span_of(text) if history else None
    scores = {}
    for r in cands:
        v = vecs[r["id"]]
        cos = sum(qv.get(w, 0) * x for w, x in v.items()) / qn
        kw = 0
        for pat in K.get(unit, {}).get(r["code"], []):
            if re.search(pat, low if pat.lower() == pat else text, re.I):
                kw += 1
        score = cos + (0.05 if r["code"] in SIDE_TOPICS.get(unit, ()) else 0.18) * kw
        if qspan and spans.get(r["id"]):
            score += 0.3 * overlap(qspan, spans[r["id"]])
        scores[r["id"]] = score
    return sorted(scores.items(), key=lambda kv: -kv[1])


ANSWER_COVER = re.compile(r"Candidate\s+surname|Please check the examination details", re.I)


def d1_answer_book(pages, qs):
    """Pages of the D1 answer book printed in the same PDF, per question: {n: (start, end)}."""
    if not qs:
        return {}
    first = min(q["start"] for q in qs); last = max(q["end"] for q in qs)
    cover = None
    for i, p in enumerate(pages, 1):
        if (i < first or i > last) and ANSWER_COVER.search(p):
            cover = i
            break
    if cover is None:
        return {}
    if cover < first:
        region = list(range(cover + 1, first - 1))
    else:
        region = list(range(cover + 1, len(pages) + 1))
    # The last page of the book is the last one that still prints anything (a footer at least).
    while region and not pages[region[-1] - 1].strip():
        region.pop()
    if not region:
        return {}
    found = {}
    pos = 0
    for q in qs:
        n = q["n"]
        for j in range(pos, len(region)):
            lines = [l for l in content_lines(pages[region[j] - 1]) if l.strip() not in ("Leave", "blank")][:3]
            if any(re.match(rf"^\s{{0,12}}{n}\s*\.(\s|$)", l) for l in lines):
                found[n] = region[j]
                pos = j + 1
                break
    out = {}
    order = [q["n"] for q in qs if q["n"] in found]
    for k, n in enumerate(order):
        start = found[n]
        end = found[order[k + 1]] - 1 if k + 1 < len(order) else region[-1]
        out[n] = (start, max(start, end))
    return out


def main():
    parsed = json.load(open(sys.argv[1])); topics = json.load(open(sys.argv[2])); textdir = sys.argv[3]
    tdocs = build_index(topics)
    stats = collections.Counter()
    for rec in parsed:
        s = rec["key"]; unit = s["unit"]
        pages = pages_of(os.path.join(textdir, s["docs"]["question_paper"]["file"] + ".txt"))
        if unit == "WDM11":
            book = d1_answer_book(pages, rec["qp"])
            for q in rec["qp"]:
                if q.get("as") is None and q["n"] in book:
                    q["as"], q["ae"] = book[q["n"]]
                    stats["d1 answer pages"] += 1
        for q in rec["qp"]:
            text = question_text(pages, q)
            ranked = rank(tdocs, unit, s["option"], text)
            if not ranked or ranked[0][1] <= 0.02:
                q["topic"] = None; q["extra"] = []; stats["untagged"] += 1
                continue
            best = ranked[0][1]
            q["topic"] = ranked[0][0]
            q["extra"] = [tid for tid, sc in ranked[1:3] if sc >= 0.6 * best and sc > 0.05]
            q["score"] = round(best, 3)
            stats["tagged"] += 1
    json.dump(parsed, open(sys.argv[4], "w"))
    print(dict(stats))


if __name__ == "__main__":
    main()
