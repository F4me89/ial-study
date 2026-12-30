"""Adds the Biology and Maths sets to src/shared/topical/topical.json. The sets already there stay as they are.

  python3 build.py INDEX OUT

INDEX is the topical.json without these sets. Only addresses, sizes, checksums, positions, marks and
topic codes are written. No text of a question."""
import collections, json, re, sys

from assemble import merged
from assign import assigned
from drops import GONE
from files import BASE, PATHS
from scope import SCOPE
from second import second

VERSION = "topical-2026-12-30c"
PAPER = {"WBI1": "biology", "WMA1": "pure", "WST0": "statistics", "WME0": "mechanics", "WDM1": "decision", "WFM0": "further-pure"}
# The app's Further Mathematics units. Every other Maths unit is Mathematics, and the two never mix.
FURTHER_UNITS = {"WFM01", "WFM02", "WFM03", "WME02", "WST02", "WDM11"}
FURTHER = {"CP": "Core Pure", "FM": "Further Mechanics", "FS": "Further Statistics"}
SPELLING = {"Divison": "Division", "Human Effects of Ecosystems": "Human Effects on Ecosystems", "Response to Stimuli": "Responses to Stimuli", "Transport Of": "Transport of", "Energy transfer": "Energy Transfer", "Action of antibiotics": "Action of Antibiotics", "Discrete Distributions - Binomial": "Binomial Distribution", "Hypothesis Testing - Tests on Binomial": "Hypothesis Tests on Binomial", "Transformation and graphs": "Transformations and graphs"}
# Groups of the older sets whose name says nothing that the rest of the title does not.
PLAIN = {"Algebra", "Functions", "Coordinate geometry", "Numerical Methods", "Trigonometry", "Trigonomnetry", "Vectors", "Algorithms", "Minimum connectors", "Exponentials & Logs", "Exponentials and logs", "Exponentials and logarithms", "Linear programming", "Correlation and regression", "Discrete distributions", "Continuous distributions", "Hypothesis tests", "Sequences and series"}
WHOLE = {"General": "Algorithms", "general": "Sequences and series", "Graphical": "Linear programming: graphical", "Formation of problems": "Linear programming: formation of problems", "Tests on Poisson": "Hypothesis tests on Poisson", "Tests on binomial": "Hypothesis tests on binomial",
         "Kruskal's": "Kruskal's algorithm", "Prim's": "Prim's algorithm", "Normal": "Normal distribution", "Uniform": "Uniform distribution", "Binomial": "Binomial distribution", "Poisson": "Poisson distribution",
         "PMCC": "Correlation: PMCC", "by graphical methods": "Kinematics: graphical methods", "Dijkstra": "Dijkstra's algorithm", "Moments about a point": "Moments about a point",
         "Implicit differentiation": "Implicit differentiation", "Parametric differentiation": "Parametric differentiation"}
# The answer to this question ends here: the last part of another answer is printed under it.
ENDS = {(426, 10): (14, 658.0)}


def title_of(s, twice):
    f = s["file"].split("/")
    name = re.sub(r"( QP)?\.pdf$", "", f[-1]).strip()
    for a, b in SPELLING.items():
        name = name.replace(a, b)
    if "Biology" in s["file"]:
        name = re.sub(r"^\d+(\.\d+)*\.?( ?[–-] ?\d+(\.\d+)*)?\.?\s+", "", name)
        if "Edexcel-B" in f:
            return f"{name} (Biology B{', set 2' if 'Set-B' in f else ''})"
        return f"{name} (Biology A, set {1 if 'Set-B' in f else 2})"
    old = re.match(r"([CMSD]\d)\s+(.*)$", name)
    if old:
        group, _, rest = old[2].partition(" - ")
        name = WHOLE.get(group, group)
        if rest:
            basic = rest.lower().startswith("basic") or rest[0].lower() + rest[1:] in ("chain rule", "products and quotients")
            name = WHOLE.get(rest) or (rest[0].upper() + rest[1:] if group in PLAIN or basic else f"{group}: {rest if rest[:2] in ('F ', 'KE') else rest[0].lower() + rest[1:]}")
        return f"{name} (older {old[1]} papers)"
    name = re.sub(r"^Ch\.\d+\s+", "", name)
    if "Further" in f:
        code = next(x for x in f if re.fullmatch(r"(CP|FM|FS)\d", x))
        return f"{name} (A level {FURTHER[code[:2]]} {code[2]})"
    name = re.sub(r"^(Kinematics|Dynamics) - (.*)$", lambda m: f"{m[1]}: {m[2]}", name)
    year = f" year {re.search(r'-(1|2)/', s['file'])[1]}" if name in twice else ""
    return f"{name} (A level{year}, set {1 if 'Edexcel-Set-B' in f else 2})"


# A strip of an answer that holds only a page header, a page footer, the question's number or its total.
EMPTY = re.compile(r"PMT .*(Core|Statistics|Mechanics)|.*(Core|Statistics|Mechanics) PMT|Edexcel Internal Review \d+|Q\d+\.|\[\d+\]|1 2")


def without_strips(answer, page_of):
    """The parts of an answer, less strips of one line with nothing of the answer on it."""
    def text(part):
        sheet, dy = page_of(part[0])
        return " ".join(w[4] for w in sheet["words"] if part[1] - 1 <= (w[1] + w[3]) / 2 - dy <= part[2] + 1)
    return [p for p in answer if p[2] - p[1] >= 30 or not EMPTY.fullmatch(text(p))] or answer


def short(v):
    v = round(v, 1)
    return int(v) if v == int(v) else v


def main(index, out):
    read = lambda n: json.load(open(n, encoding="utf-8"))
    old = read(index)
    assert old["base"] == BASE
    pages = read("pages.json")
    sets, chosen = assigned()
    more, topics2, unit2, _, _ = second()
    chosen.update(topics2)
    units = {**{q: v[0] for q, v in SCOPE.items()}, **unit2}

    def pdf(n):
        p = pages[str(n)]
        (size,) = set(p["sizes"])
        w, h = (float(v) for v in size.split("x"))
        assert not p["rot"]
        return {"path": PATHS[n], "bytes": p["bytes"], "pages": p["pages"], "width": w, "height": h, "sha256": p["sha256"]}

    def shift(n):
        """From positions on the whole sheet to positions on the page as shown, which is trimmed in some PDFs."""
        p, sheet = pages[str(n)], read(f"words/{n}.json")[0]
        (view,) = p["views"]
        x0, y0, x1, y1 = (float(v) for v in view.split())
        w, h = (float(v) for v in p["sizes"][0].split("x"))
        assert abs(x1 - x0 - w) < 0.1 and abs(y1 - y0 - h) < 0.1 and x1 <= sheet["w"] + 0.1 and y1 <= sheet["h"] + 0.1, (n, view)
        dx, dy = x0, sheet["h"] - y1
        return (dx if dx > 0.1 else 0, dy if dy > 0.1 else 0, w, h)

    rows, left_out = [], []
    for order, s in enumerate(sets + more):
        q, m, unit = s["q"], s["m"], units[s["q"]]
        if q in GONE:
            continue
        (qx, qy, qw, qh), (mx, my, mw, mh) = shift(q), shift(m)
        marks_sheets = read(f"words/{m}.json")
        clip = lambda v, d, hi: short(min(hi, max(0, v - d)))
        list_ = []
        for z in s["questions"]:
            topics = chosen.get(f"{q}:{z['n']}")
            if not topics:
                continue
            if (topics[0].split(":")[0] in FURTHER_UNITS) != (unit in FURTHER_UNITS):
                left_out.append(f"{q}:{z['n']} {topics[0]}")
                continue
            asked = [[p["page"], clip(p["top"], qy, qh), clip(p["bottom"], qy, qh)] for p in z["at"]]
            parts = [p for p in z["answer"] if p["box"]]
            answer = []
            for p in parts:
                top, bottom = max(p["top"], p["box"][1] - 4), min(p["bottom"], p["box"][3] + 4)
                if (q, z["n"]) in ENDS and p["page"] == ENDS[q, z["n"]][0]:
                    bottom = ENDS[q, z["n"]][1]
                answer.append([p["page"], clip(top, my, mh), clip(bottom, my, mh)])
            answer = without_strips(answer, lambda page: (marks_sheets[page - 1], my))
            assert answer and asked and all(b > a for _, a, b in asked + answer), (q, z["n"], asked, answer)
            assert len({t.split(":")[0] for t in topics}) == 1 and 1 <= z["marks"] <= 30
            list_.append({
                "n": z["n"], "marks": z["marks"], "topics": [t.split(":")[1] if t.startswith(unit + ":") else t for t in topics], "at": asked, "answer": answer,
                "x": [clip(min(p["box"][0] for p in parts) - 6, mx, mw), clip(max(p["box"][2] for p in parts) + 6, mx, mw)],
            })
        # The second Biology B sets have a few long questions. The others have at least three.
        assert len(list_) >= (1 if s["k"] == "D" else 3) and len({z["n"] for z in list_}) == len(list_), q
        row = {"name": "", "title": "", "unit": unit, "paper": pdf(q)}
        if m == q:
            page, y = s["split"]
            # On a shared page the mark scheme starts where its first answer does.
            first = min((p["top"] for z in s["questions"] for p in z["answer"] if p["page"] == page), default=y)
            last = row["ends"] = [page, short(min(y, first) - qy)] if s["shared"] else [page - 1]
            for z in list_:
                z["at"] = [[p, top, min(bottom, last[1]) if [p] == last[:1] and s["shared"] else bottom] for p, top, bottom in z["at"]]
            for z in list_:
                for p, _, bottom in z["at"]:
                    assert p < last[0] or p == last[0] and (len(last) == 1 or bottom <= last[1] + 0.1), (q, z["n"], z["at"], last)
                for p, top, _ in z["answer"]:
                    assert p > last[0] or p == last[0] and len(last) == 2 and top >= last[1] - 0.1, (q, z["n"], z["answer"], last)
        else:
            row["scheme"] = pdf(m)
        skipped = sorted({z["n"] for z in s["questions"]} - {z["n"] for z in list_})
        if skipped:
            row["skipped"] = skipped
        rows.append({"rank": (list(PAPER).index(unit[:4]), unit, order), "s": s, "row": {**row, "questions": list_}})

    names = collections.Counter((r["row"]["unit"], title_of(r["s"], set())) for r in rows)
    twice = {re.sub(r" \(.*", "", t) for (_, t), n in names.items() if n > 1}
    for r in rows:
        title = title_of(r["s"], twice)
        slug = re.sub(r"[^a-z0-9]+", "-", re.sub(r"'", "", title.lower()).replace("&", "and")).strip("-")
        r["row"]["title"], r["row"]["name"] = title, f"{PAPER[r['row']['unit'][:4]]}-{r['row']['unit'][4]}-{slug}"
    rows.sort(key=lambda r: r["rank"])
    known = {s["name"] for s in old["sets"]}
    new = [r["row"] for r in rows if r["row"]["name"] not in known]
    assert len(new) == len(rows) and len({s["name"] for s in new}) == len(new), [n for n, c in collections.Counter(s["name"] for s in new).items() if c > 1]
    with open(out, "w", encoding="utf-8") as f:
        f.write(f'{{"version":{json.dumps(VERSION)},"base":{json.dumps(BASE)},"sets":[\n')
        f.write(",\n".join(json.dumps(s, separators=(",", ":"), ensure_ascii=False) for s in old["sets"] + new))
        f.write("\n]}\n")
    print("In a set of the other Maths subject, so left out:", ", ".join(left_out))
    print(len(new), "sets added,", sum(len(s["questions"]) for s in new), "questions,", sum("scheme" not in s for s in new), "with one PDF")
    for s in new:
        print("  ", s["name"], "|", s["title"], "|", len(s["questions"]), s.get("ends", ""))


if __name__ == "__main__":
    main(*sys.argv[1:3])
