import json, sys, os, collections
sys.path.insert(0, os.path.dirname(__file__))
from essays import ESSAY_UNITS, essay_questions, essay_scheme, source_pages
from geography import GEOGRAPHY_UNITS, SCHEMES, booklet_pages, essay_scheme as report_scheme, part_marks, report_essays
from languages import LANGUAGE_UNITS, language_questions, language_scheme
from parse import pages_of, parse_qp, parse_ms
sittings = json.load(open(sys.argv[1])); textdir = sys.argv[2]
stats = collections.Counter(); problems = []
out = []
for s in sittings:
    qp = s["docs"].get("question_paper"); ms = s["docs"].get("mark_scheme")
    if not qp or qp["locked"]:
        continue
    pq = os.path.join(textdir, qp["file"] + ".txt")
    if not os.path.exists(pq):
        stats["qp text missing"] += 1; continue
    pages = pages_of(pq)
    if s["unit"].startswith(ESSAY_UNITS):
        qs, info = essay_questions(s["unit"], pages), {"paperTotals": []}
        for n, (first, last) in source_pages(s["unit"], pages, qs).items():
            q = next(q for q in qs if q["n"] == n)
            q["as"], q["ae"] = first, last
    elif s["unit"].startswith(LANGUAGE_UNITS):
        qs, info = language_questions(s["unit"], qp["file"], pages), {"paperTotals": []}
    elif s["unit"] == "WGE04":
        qs, info = report_essays(qp["file"], pages), {"paperTotals": []}
    else:
        qs, info = parse_qp(pages)
    if s["unit"].startswith(GEOGRAPHY_UNITS) and s["unit"] != "WGE04":
        for n, (first, last) in booklet_pages(s["unit"], pages, qs).items():
            q = next(q for q in qs if q["n"] == n)
            q["as"], q["ae"] = first, last
        for q in qs:
            q["parts"] = part_marks(pages, q)
    meta = json.load(open(os.path.join(textdir, qp["file"] + ".json")))
    tag = f'{s["unit"]}{s["option"] or ""}{s["variant"]} {s["series"]} {s["year"]}'
    if not qs:
        stats["qp no questions"] += 1; problems.append((tag, "no questions", info)); continue
    nums = [q["n"] for q in qs]
    language = s["unit"].startswith(LANGUAGE_UNITS)
    if not language and nums != [str(i) for i in range(1, len(nums) + 1)]:
        stats["qp numbering gap"] += 1; problems.append((tag, "numbering", nums))
    total = sum(q["marks"] for q in qs)
    pt = [p for p in info["paperTotals"] if p[1] == "PAPER"]
    st = [p for p in info["paperTotals"] if p[1].startswith("SECTION")]
    expect = pt[0][2] if pt else (sum(p[2] for p in {p[1]: p for p in st}.values()) if st else None)
    if s["unit"].startswith("WHI"):
        stats["history"] += 1
    elif expect is not None and expect != total:
        stats["qp total mismatch"] += 1; problems.append((tag, "total", total, expect))
    else:
        stats["qp ok"] += 1
    stats["parts ok"] += sum(1 for q in qs if q["parts"]); stats["questions"] += len(qs)
    rec = {"key": s, "qp": qs, "pages": meta["pages"]}
    if ms and not ms["locked"] and os.path.exists(os.path.join(textdir, ms["file"] + ".txt")):
        mp = pages_of(os.path.join(textdir, ms["file"] + ".txt"))
        if s["unit"].startswith(ESSAY_UNITS):
            ranges, minfo = essay_scheme(mp, nums), {}
        elif language:
            ranges, minfo = language_scheme(s["unit"], mp, nums), {}
        elif ms["file"] in SCHEMES:
            ranges, minfo = SCHEMES[ms["file"]], {}
        elif s["unit"] == "WGE04":
            ranges, minfo = report_scheme(mp, nums), {}
        else:
            ranges, minfo = parse_ms(mp, nums)
        rec["ms"] = ranges
        if len(ranges) == len(nums):
            stats["ms all"] += 1
        else:
            stats["ms partial"] += 1; problems.append((tag, "ms", minfo, nums, list(ranges)))
    out.append(rec)
json.dump(out, open(sys.argv[3], "w"))
print(dict(stats))
for p in problems[:60]:
    print(p)
