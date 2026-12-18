# Builds src/shared/pearson/catalogue.json: links to Pearson's public past papers, mark schemes and
# examiner reports, with the page index of each question and its specification topics.
# It holds no Pearson text: the app downloads each PDF from Pearson when it is first opened.
import json, sys, os, datetime, collections

BASE = "https://qualifications.pearson.com"


def doc(d, textdir):
    if not d or d.get("locked") or d.get("placeholder"):
        return None
    meta_path = os.path.join(textdir, d["file"] + ".json")
    if not os.path.exists(meta_path):
        return None
    meta = json.load(open(meta_path))
    assert d["url"].startswith(BASE), d["url"]
    return {"file": d["file"], "path": d["url"][len(BASE):], "bytes": meta["bytes"], "pages": meta["pages"], "sha256": meta["sha256"]}


def main():
    final = json.load(open(sys.argv[1])); sittings = json.load(open(sys.argv[2])); textdir = sys.argv[3]; out = sys.argv[4]
    parsed = {}
    for rec in final:
        k = rec["key"]
        parsed[(k["unit"], k["option"], k["variant"], k["series"], k["year"])] = rec
    rows, locked = [], []
    stats = collections.Counter()
    for s in sittings:
        key = (s["unit"], s["option"], s["variant"], s["series"], s["year"])
        rec = parsed.get(key)
        docs = rec["key"]["docs"] if rec else s["docs"]
        qp = docs.get("question_paper")
        if not qp:
            continue
        if qp.get("locked"):
            locked.append({k: v for k, v in {"unit": s["unit"], "option": s["option"], "variant": s["variant"] or None, "series": s["series"], "year": s["year"]}.items() if v is not None})
            continue
        row = {"unit": s["unit"]}
        if s["option"]:
            row["option"] = s["option"]
        if s["variant"]:
            row["variant"] = s["variant"]
        row["series"] = s["series"]; row["year"] = s["year"]
        row["qp"] = doc(qp, textdir)
        if row["qp"] is None:
            stats["qp without metadata"] += 1
            continue
        ms = doc(docs.get("mark_scheme"), textdir)
        er = doc(docs.get("examiner_report"), textdir)
        if ms:
            row["ms"] = ms
        if er:
            row["er"] = er
        qs = []
        for q in (rec["qp"] if rec else []):
            item = {"n": q["n"], "marks": q["marks"], "ps": q["start"], "pe": q["end"]}
            if q.get("as"):
                item["as"] = q["as"]; item["ae"] = q["ae"]
            m = (rec.get("ms") or {}).get(q["n"]) if ms else None
            if m:
                item["ms"] = m
            if er and q.get("er"):
                item["er"] = q["er"]
            if q.get("topic"):
                item["topic"] = q["topic"]
            if q.get("extra"):
                item["extra"] = q["extra"]
            if q.get("parts"):
                item["parts"] = q["parts"]
            qs.append(item)
        row["questions"] = qs
        rows.append(row)
        stats["sittings"] += 1
        stats["questions"] += len(qs)
        stats["mark schemes"] += 1 if ms else 0
        stats["examiner reports"] += 1 if er else 0
    order = {"January": 1, "June": 6, "October": 10, "November": 11}
    rows.sort(key=lambda r: (r["unit"], r.get("option") or "", -r["year"], -order.get(r["series"], 0), r.get("variant") or ""))
    version = datetime.date.today().isoformat() + "." + str(stats["questions"])
    cat = {"version": version, "base": BASE, "sittings": rows, "locked": locked}
    json.dump(cat, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(os.path.dirname(out), "version.ts"), "w") as f:
        f.write("// Written by scripts/pearson/build_catalogue.py with catalogue.json. The app seeds the catalogue\n"
                "// into the database again when this changes, without loading the large file on every start.\n"
                f'export const CATALOGUE_VERSION = "{version}";\n')
    stats["locked sittings"] = len(locked)
    print(version, dict(stats), os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main()
