# Draws random questions next to their answers, cut the way the app cuts them.
#   python3 proof.py INDEX SEED sheet.png 60 4 20 [part of a name]
import json,random,sys,subprocess,os
from PIL import Image,ImageDraw
P=json.load(open("pages.json"));by={p["sha256"]:n for n,p in P.items()}
def page(n,p,dpi):
    f=f"proof/{dpi}-{n}-{p}"
    if not os.path.exists(f+".png"): subprocess.run(["pdftoppm","-cropbox","-r",str(dpi),"-f",str(p),"-l",str(p),"-png","-singlefile",f"pdf/{n}.pdf",f],capture_output=True)
    return Image.open(f+".png").convert("RGB")
def stack(n,bands,dpi,x=None):
    k=dpi/72;a=[]
    for p,t,b in bands:
        im=page(n,p,dpi);a.append(im.crop((int((x[0] if x else 0)*k),int(t*k),int((x[1] if x else im.width/k)*k),int(b*k)+1)))
    o=Image.new("RGB",(max(i.width for i in a),sum(i.height+2 for i in a)),(0,160,255));y=0
    for i in a:o.paste(i,(0,y));y+=i.height+2
    return o
def sheet(want,out,dpi,cols):
    rows=[]
    for s,z in want:
        K=s.get("scheme",s["paper"]);a=stack(by[s["paper"]["sha256"]],z["at"],dpi);b=stack(by[K["sha256"]],z["answer"],dpi,z["x"])
        o=Image.new("RGB",(a.width+b.width+4,max(a.height,b.height)+4),(150,150,150));o.paste(a,(0,0));o.paste(b,(a.width+4,0));ImageDraw.Draw(o).text((2,1),f"{s['name'][:44]}:{z['n']} [{z['marks']}] {','.join(z['topics'])}",fill=(255,0,0));rows.append(o)
    H=[0]*cols;W=max(r.width for r in rows);pl=[]
    for r in rows:i=H.index(min(H));pl.append((i*W,H[i],r));H[i]+=r.height+3
    o=Image.new("RGB",(W*cols,max(H)),(90,90,90))
    for x,y,r in pl:o.paste(r,(x,y))
    o.save(out);print(out,o.size)
if __name__=="__main__":
    os.makedirs("proof",exist_ok=True);a=sys.argv[1:];out,dpi,cols,k=a[2],int(a[3]),int(a[4]),int(a[5]);r=random.Random(int(a[1]))
    A=[s for s in json.load(open(a[0]))["sets"] if s["paper"]["sha256"] in by and (len(a)<7 or a[6] in s["name"])]
    sheet([(s,r.choice(s["questions"])) for s in r.sample(A,min(k,len(A)))],out,dpi,cols)
