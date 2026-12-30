# Adds to pmtkeep.json: pages, printed size and how much text each PDF holds. Sets without text go through ocr.py.
import json,sys,subprocess,re
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]
k=json.load(open(S+"/pmtkeep.json"))
def one(x):
    f=f"{S}/sites/pmtq/{x['n']}.pdf"
    info=subprocess.run(["pdfinfo",f],capture_output=True,text=True).stdout
    txt=subprocess.run(["pdftotext","-layout",f,"-"],capture_output=True,text=True,errors="replace").stdout
    open(f"{S}/sites/pmtq/{x['n']}.txt","w").write(txt)
    pages=txt.split("\f")[:-1]
    x["pages"]=int(re.search(r"Pages:\s+(\d+)",info).group(1))
    x["chars"]=sum(len(re.sub(r"\s","",p)) for p in pages)
    x["low"]=sum(1 for p in pages if len(re.sub(r"\s","",p))<60)
    x["producer"]=(re.search(r"Producer:\s+(.*)",info) or [0,""])[1]
    x["size"]=(re.search(r"Page size:\s+(.*)",info) or [0,""])[1]
    return x
with ThreadPoolExecutor(4) as ex: r=list(ex.map(one,k))
json.dump(r,open(S+"/pmtkeep.json","w"),indent=0)
for x in r: print(f"{x['n']:3} {x['subject'][:4]} {x['unit']} {x['pages']:4}p {x['chars']:7}c low={x['low']:3} {x['size'][:22]:22} {x['file'].split('Edexcel-IAL/')[1][:78]} | {x['producer'][:26]}")
print(sum(x["pages"] for x in r))
