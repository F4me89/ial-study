import re,html,sys,urllib.parse,json
S=sys.argv[1]
num={}
for l in open(S+"/all.num"):
    n,u=l.split(); num[u]=n
sets=[]
for subj in ("chemistry","physics","biology"):
    for u in range(1,7):
        url=f"https://www.physicsandmathstutor.com/{subj}-revision/a-level-edexcel-ial/unit-{u}/"
        n=num.get(url)
        if not n: continue
        t=open(f"{S}/sites/all2/{n}.html",errors="replace").read()
        # keep headings ("From Edexcel, Set 1") with the links below them
        cur=None
        for m in re.finditer(r'<h[2-5][^>]*>(.*?)</h[2-5]>|<strong>(.*?)</strong>|<p[^>]*>(From[^<]*)|<a[^>]+href="([^"]+\.pdf[^"]*)"[^>]*>(.*?)</a>',t,re.S):
            if m.group(4):
                raw=html.unescape(m.group(4)); h=urllib.parse.unquote(raw)
                if "/Topic-Qs/" not in h: continue
                sets.append(dict(subject=subj,unit=u,group=cur,name=html.unescape(re.sub(r"<[^>]+>","",m.group(5))).strip(),url=raw,file=h.split("/download/")[1] if "/download/" in h else h))
            else:
                x=html.unescape(re.sub(r"<[^>]+>","",m.group(1) or m.group(2) or m.group(3) or "")).strip()
                if x and len(x)<60: cur=x
json.dump(sets,open(S+"/pmtsets.json","w"),indent=0)
import collections
c=collections.Counter((s["subject"],s["unit"],s["group"],re.search(r"/(Set-\w+)/",s["file"]).group(1) if re.search(r"/(Set-\w+)/",s["file"]) else None) for s in sets)
for k,v in c.items(): print(k,v)
print(len(sets), {s["url"][:60] for s in sets if "pmt.physics" not in s["url"]})
print(sum(1 for s in sets if s["file"].endswith("MS.pdf")))
