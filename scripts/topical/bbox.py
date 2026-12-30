# Words with positions (points, from the top left) for the sets that have a text layer.
import json,sys,subprocess,re,html
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]
k=json.load(open(S+"/pmtkeep.json"))
want=[x for x in k if re.search(r"/Set-[BDL]/",x["file"]) or (re.search(r"/Set-[AN]/",x["file"]) and x["file"].endswith("MS.pdf"))]
def one(x):
    t=subprocess.run(["pdftotext","-bbox",f"{S}/sites/pmtq/{x['n']}.pdf","-"],capture_output=True,text=True,errors="replace").stdout
    pages=[]
    for pg in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>',t,re.S):
        w=[(float(a),float(b),float(c),float(d),html.unescape(s)) for a,b,c,d,s in re.findall(r'<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">(.*?)</word>',pg.group(3))]
        pages.append(dict(w=float(pg.group(1)),h=float(pg.group(2)),words=w))
    json.dump(pages,open(f"{S}/bbox/{x['n']}.json","w"))
    return x["n"],len(pages),sum(len(p["words"]) for p in pages)
with ThreadPoolExecutor(2) as ex:
    for r in ex.map(one,want): pass
print(len(want))
