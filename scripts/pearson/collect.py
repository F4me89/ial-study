# Collects Pearson's document index for the app's IAL units into records.json (metadata only).
import json, re, sys, urllib.parse, urllib.request, os, collections
sys.path.insert(0, os.path.dirname(__file__))
from units import SUBJECTS
OUT = sys.argv[1]
S = "https://qualifications.pearson.com/services/pearson/algolia/GET.servlet"
TYPES = ["Question-paper", "Mark-scheme", "Mark-Scheme", "Examiner-report", "Examiner-Report"]
# All of the app's subjects, or the ones named after the output file.
SUBJ = sys.argv[2:] or list(SUBJECTS)

def q(fqs):
    params = [("fq", f) for f in fqs]
    url = S + "?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)["searchResults"]["algoliaRecords"]

recs = {}
for subj in SUBJ:
    for typ in TYPES:
        base = ['category:"Pearson-UK:Qualification-Family/International-Advanced-Level"', f'category:"Pearson-UK:Qualification-Subject/{subj}"', f'category:"Pearson-UK:Document-Type/{typ}"']
        rows = q(base)
        if len(rows) >= 990:
            # Split by year so no query hits the cap.
            rows = []
            for y in range(2013, 2028):
                for s in ["January", "June", "October", "May", "November"]:
                    rows += q(base + [f'category:"Pearson-UK:Exam-Series/{s}-{y}"'])
        print(subj, typ, len(rows), file=sys.stderr)
        for x in rows:
            recs[x["url"]] = {
                "subject": subj,
                "type": typ.lower(),
                "title": x.get("title", ""),
                "description": x.get("description", ""),
                "url": x["url"],
                "size": x.get("size"),
                "category": x.get("category", []),
                "date": x.get("datecreated"),
            }
json.dump(list(recs.values()), open(OUT, "w"), indent=1)
print("total", len(recs), file=sys.stderr)
