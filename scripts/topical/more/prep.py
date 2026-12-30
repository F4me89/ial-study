# Pairs each question paper with its mark scheme, and saves the words and the print of every page.
# Writes sets.json, second.json, words/<n>.json and ink/<n>.npz in the current folder. The PDFs are in pdf/<n>.pdf.
import json,re,subprocess,html,io,os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from files import FILES
F={f:n for n,f in FILES.items()}
W=[]
for n,f in FILES.items():
    if re.search(r"/MS/|Biology.* MS\.pdf|Matrix Algebra MS",f): continue
    m=n
    if "/QP/" in f: m=F[f.replace("/QP/","/MS/").replace(" QP.pdf"," MS.pdf")]
    elif "Biology" in f and f.endswith(" QP.pdf"):
        g=f.replace(" QP.pdf"," MS.pdf");m=F[g] if g in F else F[g.replace("Response to","Responses to")]
    elif "Ch.4 Matrix Algebra.pdf" in f: m=F[f.replace(".pdf"," MS.pdf")]
    W.append(dict(q=n,m=m,file=f))
# The second sets for Biology B are laid out in their own way, and cutd.py cuts them.
SECOND=[s for s in W if "/Edexcel-B/" in s["file"] and "/Set-B/" in s["file"]];W=[s for s in W if s not in SECOND]
def one(n):
    p=f"pdf/{n}.pdf"
    t=subprocess.run(["pdftotext","-bbox",p,"-"],capture_output=True,text=True,errors="replace").stdout
    pages=[]
    for pg in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>',t,re.S):
        w=[(float(a),float(b),float(c),float(d),html.unescape(s)) for a,b,c,d,s in re.findall(r'<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">(.*?)</word>',pg.group(3))]
        pages.append(dict(w=float(pg.group(1)),h=float(pg.group(2)),words=w))
    json.dump(pages,open(f"words/{n}.json","w"))
    if not os.path.exists(f"ink/{n}.npz"):
        raw=subprocess.run(["pdftoppm","-r","72","-gray",p],capture_output=True).stdout;b=io.BytesIO(raw);out={};i=0
        while True:
            h=b.readline()
            if not h: break
            w,H=map(int,b.readline().split());b.readline();i+=1
            out[str(i)]=np.frombuffer(b.read(w*H),np.uint8).reshape(H,w)<200
        np.savez_compressed(f"ink/{n}.npz",**out)
    return n,len(pages)
if __name__=="__main__":
    json.dump(W,open("sets.json","w"));json.dump(SECOND,open("second.json","w"));print(len(W),"sets and",len(SECOND))
    for d in ("words","ink"): os.makedirs(d,exist_ok=True)
    N=sorted({n for s in W+SECOND for n in (s["q"],s["m"])});miss=[n for n in N if not os.path.exists(f"pdf/{n}.pdf")];print("missing",miss[:9],len(miss))
    N=[n for n in N if n not in miss]
    with ProcessPoolExecutor(3) as ex: r=dict(ex.map(one,N,chunksize=4))
    print(len(r),"pdfs",sum(r.values()),"pages")
