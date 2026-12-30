# Lists the question PDFs that the saved unit pages of Physics & Maths Tutor link to.
# WORK/units/<subject>-<unit>.html are the pages. Writes pmtsets.json (all) and pmtkeep.json (the Edexcel ones, numbered).
import re,html,sys,os,urllib.parse,json,collections
S=sys.argv[1]; sets=[]
strip=lambda t: html.unescape(re.sub(r"<[^>]+>","",t)).strip()
for subj in ("chemistry","physics","biology"):
    for u in range(1,7):
        f=f"{S}/units/{subj}-{u}.html"
        if not os.path.exists(f): continue
        t=open(f,errors="replace").read()
        # keep headings ("2008 spec") with the links below them
        cur=None
        for m in re.finditer(r'<h[2-5][^>]*>(.*?)</h[2-5]>|<strong>(.*?)</strong>|<p[^>]*>(From[^<]*)|<a[^>]+href="([^"]+\.pdf[^"]*)"[^>]*>(.*?)</a>',t,re.S):
            if m.group(4):
                raw=html.unescape(m.group(4)); h=urllib.parse.unquote(raw)
                if "/Topic-Qs/" not in h: continue
                sets.append(dict(subject=subj,unit=u,group=cur,name=strip(m.group(5)),url=raw,file=h.split("/download/")[1] if "/download/" in h else h))
            else:
                x=strip(m.group(1) or m.group(2) or m.group(3) or "")
                if x and len(x)<60: cur=x
json.dump(sets,open(S+"/pmtsets.json","w"),indent=0)
# Sets A, C and E of Physics hold questions from AQA and OCR.
keep=[dict(x) for x in sets if x["subject"]!="physics" or re.search(r"/Set-[NBDL]/",x["file"])]
for i,x in enumerate(keep): x.update(n=i,enc=urllib.parse.quote(x["url"],safe=":/"))
json.dump(keep,open(S+"/pmtkeep.json","w"),indent=0)
c=collections.Counter((x["subject"],x["unit"],x["group"],re.search(r"/(Set-\w+)/",x["file"]).group(1)) for x in sets)
for k,v in c.items(): print(*k,v)
print(len(sets),"PDFs,",len(keep),"kept")
