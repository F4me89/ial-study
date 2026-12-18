# Downloads each public question paper, mark scheme (and optionally examiner report) once,
# keeps only pdftotext output (per page, layout mode) plus the page count, and deletes the PDF.
import json, os, sys, subprocess, concurrent.futures, urllib.request, time, hashlib
sittings = json.load(open(sys.argv[1]))
outdir = sys.argv[2]
kinds = sys.argv[3].split(",")
os.makedirs(outdir, exist_ok=True)
tmp = os.path.join(outdir, "_pdf")
os.makedirs(tmp, exist_ok=True)
jobs = []
for s in sittings:
    for k in kinds:
        d = s["docs"].get(k)
        if d and not d["locked"]:
            jobs.append(d)

def work(d):
    name = d["file"]
    txt = os.path.join(outdir, name + ".txt")
    meta = os.path.join(outdir, name + ".json")
    if os.path.exists(meta):
        return name, "cached"
    pdf = os.path.join(tmp, hashlib.sha1(name.encode()).hexdigest() + ".pdf")
    for attempt in range(4):
        try:
            req = urllib.request.Request(d["url"], headers={"User-Agent": "Mozilla/5.0 (study-app indexer)"})
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
                ctype = r.headers.get("content-type", "")
            break
        except Exception as e:
            err = str(e)
            time.sleep(2 * (attempt + 1))
    else:
        return name, "download failed: " + err
    if not data.startswith(b"%PDF"):
        return name, f"not a pdf ({ctype})"
    open(pdf, "wb").write(data)
    try:
        info = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True, timeout=60).stdout
        pages = int([l for l in info.splitlines() if l.startswith("Pages:")][0].split()[1])
        subprocess.run(["pdftotext", "-layout", pdf, txt], capture_output=True, timeout=180)
        json.dump({"pages": pages, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}, open(meta, "w"))
    finally:
        os.remove(pdf)
    return name, f"ok {pages}p"

done = 0
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    for name, status in ex.map(work, jobs):
        done += 1
        if not status.startswith(("ok", "cached")) or done % 50 == 0:
            print(done, len(jobs), name, status, flush=True)
print("finished", done, flush=True)
