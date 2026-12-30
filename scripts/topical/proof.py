# Proof sheets: question (left) and its answer (right), cut the way the app will cut them.
# python3 -I proof.py S out.png dpi q:n ...
import sys,json,subprocess
from PIL import Image,ImageDraw
S,out,dpi=sys.argv[1],sys.argv[2],int(sys.argv[3]); want=sys.argv[4:]
F={s["q"]:s for s in json.load(open(S+"/final.json"))}; k=dpi/72; cache={}
def page(n,p):
    if (n,p) not in cache:
        f=f"{S}/shots/proof/p-{dpi}-{n}-{p}"
        subprocess.run(["pdftoppm","-r",str(dpi),"-f",str(p),"-l",str(p),"-png","-singlefile",f"{S}/sites/pmtq/{n}.pdf",f],check=True)
        cache[n,p]=Image.open(f+".png").convert("RGB")
    return cache[n,p]
def stack(n,parts):
    a=[]
    for p in parts:
        im=page(n,p["page"]); b=p["box"]; t=max(p["top"],b[1]-6); e=min(p["bottom"],b[3]+6); a.append(im.crop((0,int(t*k),im.width,max(int(t*k)+2,int(e*k)))))
    if not a: return Image.new("RGB",(200,20),(255,220,220))
    w=max(x.width for x in a); o=Image.new("RGB",(w,sum(x.height+2 for x in a)),(0,160,255)); y=0
    for x in a: o.paste(x,(0,y)); y+=x.height+2
    return o
rows=[]
for w in want:
    q,n=map(int,w.split(":")); z=next(z for z in F[q]["questions"] if z["n"]==n)
    a,b=stack(q,z["parts"]),stack(q-1,z["answer"]); r=Image.new("RGB",(a.width+b.width+4,max(a.height,b.height)+4),(150,150,150)); r.paste(a,(0,0)); r.paste(b,(a.width+4,0))
    ImageDraw.Draw(r).text((3,1),f"{w} [{z['marks']}]",fill=(255,0,0)); rows.append(r)
# columns of equal height
H=int(sum(r.height for r in rows)/max(1,round((sum(r.height for r in rows)*max(r.width for r in rows))**0.5/max(r.width for r in rows)*1.0)))+200
cols=[[]]; h=0
for r in rows:
    if h+r.height>H and cols[-1]: cols.append([]); h=0
    cols[-1].append(r); h+=r.height
W=max(r.width for r in rows); o=Image.new("RGB",(W*len(cols),max(sum(r.height for r in c) for c in cols)),(90,90,90))
for i,c in enumerate(cols):
    y=0
    for r in c: o.paste(r,(i*W,y)); y+=r.height
o.save(f"{S}/shots/proof/{out}"); print(o.size)
