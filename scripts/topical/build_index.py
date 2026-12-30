"""Writes src/shared/topical/topical.json: which topical sets exist, and where each question and answer is printed.

  python3 -I build_index.py WORK OUT

WORK holds what the other scripts made: pmtkeep.json, pages.json, final.json, topics-chosen.json.
Only addresses, sizes, checksums, positions, marks and topic codes are written. No text of a question."""
import json, re, sys

VERSION = "topical-2026-12-30"
BASE = "https://pmt.physicsandmathstutor.com/download/"
CODE = {"chemistry": "WCH1", "physics": "WPH1", "biology": "WBI1"}
# How the site labels its groups. Chemistry's and Biology's newer sets have no label.
LABEL = {"N": "set 1", "B": "set 2", "D": "set 3", "1": "2008 specification", "A": None}
RANK = {"A": 0, "N": 0, "1": 1, "B": 1, "D": 2}
# Every question of these three is also in another set.
REPEATS = {149, 151, 161}
SPELLING = {"Redox Equlibria": "Redox Equilibria"}
# (mark scheme, question): where the answer starts, when a stray total sits above it.
TOP = {(234, 10): 707.0}


def short(v):
    v = round(v, 1)
    return int(v) if v == int(v) else v


def title_of(x, kind):
    name = re.sub(r" (QP|MS)( \d)?$", "", x["name"]).strip()
    name = re.sub(r"^\d+(\.\d+)*(-\d+(\.\d+)*)?\s+", "", name)
    name = SPELLING.get(name, name)
    return f"{name} ({LABEL[kind]})" if LABEL[kind] else name


def main(work, out):
    read = lambda n: json.load(open(f"{work}/{n}", encoding="utf-8"))
    files = {x["n"]: x for x in read("pmtkeep.json")}
    pages = read("pages.json")
    chosen = read("topics-chosen.json")
    kind_of = lambda n: re.search(r"/Set-(\w+)/", files[n]["file"]).group(1)

    def pdf(n):
        p = pages[str(n)]
        (size,) = p["sizes"]
        w, h = (float(v) for v in size.split("x"))
        enc = files[n]["enc"]
        assert enc.startswith(BASE)
        return {"path": enc[len(BASE):], "bytes": p["bytes"], "pages": p["pages"], "width": w, "height": h, "sha256": p["sha256"]}

    sets = []
    for s in read("final.json"):
        q, m = s["q"], s["m"]
        if q in REPEATS:
            continue
        x, kind = files[q], kind_of(q)
        unit = f"{CODE[x['subject']]}{x['unit']}"
        title = title_of(x, kind)
        slug = re.sub(r"[^a-z0-9]+", "-", re.sub(r"'", "", title.lower()).replace("&", "and")).strip("-")
        cut = {n: t for (d, n), t in TOP.items() if d == m}
        rows = []
        for i, z in enumerate(s["questions"]):
            main_, *more = chosen[f"{q}:{z['n']}"]
            home = main_.split(":")[0]
            # A question counts towards one unit, so topics of another unit are left out.
            topics = [main_, *(t for t in more if t.split(":")[0] == home and t != main_)]
            asked = [[p["page"], short(p["top"]), short(p["bottom"])] for p in z["parts"]]
            answer = []
            for j, p in enumerate(z["answer"]):
                b = p["box"]
                top = max(p["top"], b[1] - 4)
                bottom = min(p["bottom"], b[3] + 4)
                if j == 0 and z["n"] in cut:
                    top = cut[z["n"]]
                if z["n"] + 1 in cut and j == len(z["answer"]) - 1:
                    bottom = cut[z["n"] + 1]
                answer.append([p["page"], short(top), short(bottom)])
            row = {"n": z["n"], "marks": z["marks"], "topics": [t[len(unit) + 1:] if t.startswith(unit + ":") else t for t in topics], "at": asked, "answer": answer}
            if answer:
                row["x"] = [short(max(0, min(p["box"][0] for p in z["answer"]) - 6)), short(min(pdf(m)["width"], max(p["box"][2] for p in z["answer"]) + 6))]
            rows.append(row)
        sets.append({"rank": (unit, RANK[kind], q), "set": {"name": f"{x['subject']}-{x['unit']}-{slug}", "title": title, "unit": unit, "paper": pdf(q), "scheme": pdf(m), "questions": rows}})
    sets.sort(key=lambda s: s["rank"])
    sets = [s["set"] for s in sets]
    names = [s["name"] for s in sets]
    assert len(set(names)) == len(names), [n for n in names if names.count(n) > 1]
    with open(out, "w", encoding="utf-8") as f:
        f.write(f'{{"version":{json.dumps(VERSION)},"base":{json.dumps(BASE)},"sets":[\n')
        f.write(",\n".join(json.dumps(s, separators=(",", ":"), ensure_ascii=False) for s in sets))
        f.write("\n]}\n")
    print(len(sets), "sets,", sum(len(s["questions"]) for s in sets), "questions,", sum(r["marks"] for s in sets for r in s["questions"]), "marks")
    for s in sets:
        print("  ", s["name"], "|", s["title"], "|", len(s["questions"]))


if __name__ == "__main__":
    main(*sys.argv[1:3])
