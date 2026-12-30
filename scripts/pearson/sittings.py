# Groups Pearson documents into sittings for the app's units. Output: sittings.json
import json, os, re, sys, collections, urllib.parse
sys.path.insert(0, os.path.dirname(__file__))
from units import UNITS, current
recs = json.load(open(sys.argv[1]))
MONTHS = {"january": "January", "june": "June", "october": "October", "may": "June", "november": "November"}
KIND = {"question-paper": "question_paper", "mark-scheme": "mark_scheme", "examiner-report": "examiner_report"}
BASE = "https://qualifications.pearson.com"
sittings = {}
skipped = collections.Counter()
for r in recs:
    fn = r["url"].rsplit("/", 1)[-1]
    low = fn.lower()
    codes = set(m.upper() for m in re.findall(r"\b(w[a-z]{2}\d{2})", (r["title"] + " " + fn).lower())) & UNITS
    if not codes:
        continue
    unit = sorted(codes)[0]
    series = None
    for c in r["category"]:
        m = re.match(r"Pearson-UK:Exam-Series/([A-Za-z]+)-(\d{4})$", c)
        if m:
            series = (MONTHS.get(m.group(1).lower()), int(m.group(2)))
    if not series or not series[0]:
        m = re.search(r"(January|June|October|May|November)\s+(\d{4})", r["title"], re.I)
        series = (MONTHS[m.group(1).lower()], int(m.group(2))) if m else None
    if not series:
        skipped["no series"] += 1
        continue
    month, year = series
    if not current(unit, year, month):
        skipped["old spec"] += 1
        continue
    option = None
    variant = ""
    if unit.startswith("WHI"):
        m = re.search(r"whi0\d[-_](\d[a-d])", low)
        if not m:
            skipped["history option?"] += 1
            print("??", r["title"], fn, file=sys.stderr)
            continue
        option = m.group(1).upper()
        if re.search(r"whi0\d[-_]\d[a-d]a[-_]", low):
            variant = "A"
    else:
        m = re.search(r"w[a-z]{2}\d{2}[-_]0?1([a-z])?[-_]", low)
        if m and m.group(1):
            variant = m.group(1).upper()
    kind = KIND.get(r["type"])
    if not kind:
        continue
    key = f"{unit}|{option or ''}|{variant}|{month}|{year}"
    s = sittings.setdefault(key, {"unit": unit, "option": option, "variant": variant, "series": month, "year": year, "docs": {}})
    locked = "/content/dam/secure/" in r["url"]
    doc = {"title": r["title"].strip(), "file": fn, "url": BASE + urllib.parse.quote(r["url"]), "locked": locked, "size": r.get("size"), "notes": r.get("description", "")}
    prev = s["docs"].get(kind)
    # Prefer a public copy of the paper that was sat (not a listening transcript, a pre-release or an unused
    # version), then an "updated" one, then the final mark scheme (rms) over the first one (msc).
    def rank(d):
        name = (d["file"] + " " + d["title"]).lower()
        return (d["locked"], bool(re.search(r"transcript|pre-?release|unused|mock", name)), "updated" not in name, "_msc_" in name)
    if prev is None or rank(doc) < rank(prev):
        if prev is not None:
            s.setdefault("alternatives", []).append(prev)
        s["docs"][kind] = doc
    else:
        s.setdefault("alternatives", []).append(doc)
out = sorted(sittings.values(), key=lambda s: (s["unit"], s["option"] or "", -s["year"], ["January", "June", "October", "November"].index(s["series"]), s["variant"]))
json.dump(out, open(sys.argv[2], "w"), indent=1)
print("sittings", len(out), "skipped", dict(skipped), file=sys.stderr)
c = collections.Counter()
for s in out:
    qp = s["docs"].get("question_paper")
    c[(s["unit"], "public" if qp and not qp["locked"] else "locked" if qp else "no-qp")] += 1
for k, v in sorted(c.items()): print(k, v)
alts = [s for s in out if s.get("alternatives")]
print("with alternatives:", len(alts))
for s in alts[:12]:
    print(" ", s["unit"], s["option"], s["variant"], s["series"], s["year"], [ (k, d["file"]) for k, d in s["docs"].items()], [a["file"] for a in s["alternatives"]])
