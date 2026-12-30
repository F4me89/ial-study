# Where each question and each answer is printed. Writes positions, marks and (for matching only) text.
import json,re,sys,os,collections,itertools
S=sys.argv[1]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import lines
from ocrlib import page_words,ocr_lines
import numpy as np
K={x["n"]:x for x in json.load(open(S+"/pmtkeep.json"))}
def setof(x): return re.search(r"/Set-(\w+)/",x["file"]).group(1)
def is_ms(x): return x["file"].endswith("MS.pdf")
FIX=str.maketrans({"l":"1","I":"1","i":"1","|":"1","]":"1","[":"1","!":"1","O":"0","o":"0","Q":"0","S":"5","s":"5","B":"8","Z":"2","z":"2","g":"9","q":"9","T":"7","t":"1","A":"4","b":"6","G":"6"})
FOOT=re.compile(r"physicsandmathstutor|^\d{1,3}$|powered by tcpdf|^\W*pmt\W*$|edexcel \(ial\)",re.I)

class Doc:
    def __init__(self,n):
        self.x=K[n]; self.n=n; self.kind=setof(self.x); self.ms=is_ms(self.x)
        ink=np.load(f"{S}/ink/{n}.npz"); self.pages=[]; self._ls={}
        text=json.load(open(f"{S}/bbox/{n}.json")) if os.path.exists(f"{S}/bbox/{n}.json") else None
        for p in range(1,self.x["pages"]+1):
            img=ink[str(p)]; h,w=img.shape
            ocr=page_words(S,n,p)
            self.pages.append(dict(img=img<200,w=float(w),h=float(h),ocr=ocr_lines(ocr) if ocr else None,text=lines(text[p-1]["words"]) if text else None))
    def ls(self,p,kind=None):
        """lines as (x0,y0,x1,y1,string,first word)"""
        g=self.pages[p-1]; use=kind or ("ocr" if self.kind=="1" or (self.kind in "AN" and not self.ms) else "text")
        if (p,use) in self._ls: return self._ls[p,use]
        out=[(min(w[0] for w in l),min(w[1] for w in l),max(w[2] for w in l),max(w[3] for w in l)," ".join(w[4] for w in l),l[0]) for l in g[use] or []]
        self._ls[p,use]=sorted(out,key=lambda l:l[1]); return self._ls[p,use]
    def body(self,p):
        """top and bottom of what belongs to the questions: between the running head and foot"""
        g=self.pages[p-1]; h=g["h"]; top,bot=0.0,h
        for x0,y0,x1,y1,s,f in self.ls(p):
            if FOOT.search(s) or (self.kind in "AN" and p==1 and re.search(r"(Questions by Topic|Mark Scheme)$",s)):
                if y0>h*0.9: bot=min(bot,y0-3)
                elif y1<h*0.085: top=max(top,y1+2)
        return top,bot

ALSO={"s":"58","S":"58","B":"8","g":"98","q":"9","&":"8","a":"8","o":"0","O":"0","l":"1","I":"1","i":"1","|":"1","z":"27","Z":"27","t":"1","T":"17","A":"4","b":"6","G":"6","e":"8","?":"7","/":"1"}
def readings(s):
    """Every number a recognised label could be."""
    s=re.sub(r"[.,:;]+$","",s); out=set()
    sets=[ALSO.get(c,c if c.isdigit() else "") for c in s]
    if all(sets) and len(sets)<=4:
        for combo in itertools.product(*sets): out.add("".join(combo))
    whole={int(v) for v in out if len(v)<=3}
    # "Ql17." is one letter too long: any one of them can be a misread stroke.
    for v in list(out):
        if len(v)>1:
            for i in range(len(v)):
                w=v[:i]+v[i+1:]
                if w and len(w)<=3: whole.add(int(w))
    return whole

def strip(doc):
    """Every mark in the narrow column where Set 1 prints its question numbers: (page, top, bottom, left, right, what was read)."""
    out=[]
    for p in range(1,doc.x["pages"]+1):
        g=doc.pages[p-1]; lo,hi=(77,100) if g["w"]>605 else (54,77)
        r=g["img"][:,lo:hi].any(axis=1); y=0; H=len(r); m=[]
        while y<H:
            if not r[y]: y+=1; continue
            a=y
            while y<H and r[y]: y+=1
            if m and a-m[-1][1]<=1: m[-1][1]=y
            else: m.append([a,y])
        for a,b in m:
            if not 4<=b-a<=16 or a<30 or b>g["h"]*0.93: continue
            xs=np.flatnonzero(g["img"][a:b,lo:hi].any(axis=0))
            l=next((l for l in doc.ls(p,"ocr") if l[1]<b and l[3]>a and l[0]<hi),None)
            out.append((p,a,b,lo+int(xs[0]),lo+int(xs[-1])+1,l[5][4] if l else ""))
    return out

def strip_run(doc):
    """Set 1's numbers in order. The width of the mark tells one digit from two."""
    run=[]; n=1; own={(p,n) for n,p,_,_ in EXTRA.get(doc.n,[])}
    for p,a,b,x0,x1,t in sorted(strip(doc)+[(p,y0,y1,None,None,str(n)) for n,p,y0,y1 in EXTRA.get(doc.n,[])],key=lambda z:z[:2]):
        if x0 is None: run.append((n,(p,float(a),float(b),n,{n},t))); n+=1; continue
        w=x1-x0; edge=81 if doc.pages[p-1]["w"]>605 else 57
        if x0>edge+1 or not (6<=w<=8 if n<10 else 12<=w<=14): continue
        if re.match(r"\(|[A-Za-z]{3}",t): continue
        run.append((n,(p,float(a),float(b),n,{n},t))); n+=1
    return run

def candidates(doc):
    """Every line that could start a question: (page, y0, y1, exact reading, other readings, raw)."""
    out=[]
    for p in range(1,doc.x["pages"]+1):
        for x0,y0,x1,y1,s,f in doc.ls(p):
            w=f[4]
            if doc.kind in "AN":
                m=re.fullmatch(r"[QO0G]\s?(\S{1,4}?)[.,:;]?",s.strip()) if "." in s or s[:1]=="Q" else None
                if m and x0<90: 
                    raw=m.group(1).translate(FIX); out.append((p,y0,y1,int(raw) if raw.isdigit() else None,readings(m.group(1)),s))
            else:
                if doc.kind in "BD":
                    # Junk characters sit in front of some numbers.
                    w=next((c for c in (re.sub(r"[^0-9A-Za-z.]","",v) for v in s.split()[:3]) if c),"")
                m=re.fullmatch(r"\(?(\S{1,3}?)[.,:]",w)
                if m and f[0]<75:
                    raw=m.group(1).translate(FIX)
                    if raw.isdigit(): out.append((p,f[1],f[3],int(raw),readings(m.group(1)),w))
    return out

# Labels printed inside another line: (page, top of the line, bottom of the line).
EXTRA={241:[(19,34,258,274)],75:[(29,93,97,122)],67:[(1,1,34,46)],91:[(1,1,79,92)]}
# Tops that must reach a raised number printed above the label's line.
TOPS={(126,10):549,(152,22):70,(172,93):599}

def in_order(c,gap=2):
    """The longest run of candidates whose numbers go up by one. A number the PDF leaves out is allowed."""
    best=[]
    for i,a in enumerate(c[:8]):
        if a[3] is None: continue
        run=[(a[3],a)]
        for j,b in enumerate(c[i+1:],i+1):
            last=run[-1][0]
            if b[3]==last+1 or last+1 in b[4]: run.append((last+1,b))
            elif b[3] is not None and last+1<b[3]<=last+gap:
                # skip a number only when no later line reads as it
                if not any(x[3]==last+1 for x in c[j+1:j+6]): run.append((b[3],b))
        if len(run)>len(best): best=run
    return best

TOTAL=re.compile(r"\(?\s*Total\D{0,24}?(\d{1,2}|[lIiOSB]{1,2})\s*(?:mark|\)\s*$)",re.I)
def num(s): s=s.translate(FIX); return int(s) if s.isdigit() else None

def rows_with_ink(img,x0=0,x1=None): return img[:,x0:x1].any(axis=1)

def top_of(doc,p,y0):
    """Just above everything printed level with a label, such as a figure that starts higher than its number."""
    r=rows_with_ink(doc.pages[p-1]["img"]); y=int(y0)-1; blank=0
    while y>0:
        if r[y]: blank=0
        else:
            blank+=1
            if blank>=3: break
        y-=1
        if y0-y>140: return max(0,y0-5)
    return max(0.0,float(min(y+1,y0-3)))

def ink_box(doc,p,top,bottom):
    img=doc.pages[p-1]["img"]; a,b=max(0,int(top)),max(0,min(img.shape[0],int(round(bottom))))
    part=img[a:b]
    if not part.any(): return None
    ys=np.flatnonzero(part.any(axis=1)); xs=np.flatnonzero(part.any(axis=0))
    return [float(xs[0]),float(a+ys[0]),float(xs[-1]+1),float(a+ys[-1]+1)]

# The mark scheme of Physics "Astrophysics" (Unit 5) prints the labels Q14 and Q15 one table too early.
PARTS={214:{13:[(6,None,None),(7,75,505)],14:[(8,55.5,425)],15:[(8,426,None),(9,0,492)]}}
def placed(doc,out):
    for z in out:
        want=PARTS.get(doc.n,{}).get(z["n"])
        if not want: continue
        parts=[]
        for pg,a,b in want:
            bt,bb=doc.body(pg); own=next((q for q in z["parts"] if q["page"]==pg),None)
            a=(own["top"] if own else bt) if a is None else a; b=bb if b is None else b
            parts.append(dict(page=pg,top=a,bottom=b,box=ink_box(doc,pg,a,b)))
        z["parts"]=parts; z["ends"]=[]; z["totals"]=[]
        z["text"]="\n".join(l[4] for q in parts for l in doc.ls(q["page"],"ocr" if doc.pages[q["page"]-1]["ocr"] else "text") if q["top"]-2<=l[1]<q["bottom"]-2 and not FOOT.search(l[4]))
    return out

def split(doc):
    c=candidates(doc)
    for n,p,y0,y1 in EXTRA.get(doc.n,[]): c.append((p,y0,y1,n,{n},f"{n}."))
    run=strip_run(doc) if doc.kind=="1" else in_order(sorted(c,key=lambda z:z[:2])); out=[]
    starts=[(n,c[0],top_of(doc,c[0],c[1]),c[2],c[1]) for n,c in run]
    # Never reaches into the total printed at the end of the question before.
    for i,(n,p,top,y1,y0) in enumerate(starts):
        above=[l[3] for l in doc.ls(p) if l[1]<y0-2 and (TOTAL.search(l[4]) or re.search(r"Total for [Qq]uestion",l[4]) or (doc.ms and doc.kind in "1BD" and re.search(r"[\[({]\d{1,2}[\])}1]\s*$",l[4])))]
        if above: top=max(top,min(max(above)+1,y0-1))
        starts[i]=(n,p,TOPS.get((doc.n,n),top),y1)
    for i,(n,p,top,y1) in enumerate(starts):
        np_,nt=(starts[i+1][1],starts[i+1][2]) if i+1<len(starts) else (doc.x["pages"]+1,0)
        parts=[]
        for q in range(p,min(np_,doc.x["pages"])+1):
            bt,bb=doc.body(q)
            a=top if q==p else bt
            b=nt if q==np_ else bb
            if b-a<4: continue
            box=ink_box(doc,q,a,b)
            if not box or (q!=p and box[3]-box[1]<5): 
                continue
            parts.append(dict(page=q,top=a,bottom=b,box=box))
        label_h=y1-top
        text=[]; totals=[]; ends=[]; beside=[]
        for z in parts:
            use="ocr" if doc.pages[z["page"]-1]["ocr"] else "text"
            for x0,y0,x1,yy,s,f in doc.ls(z["page"],use):
                if y0>=z["top"]-2 and y0<z["bottom"]-2 and not FOOT.search(s): text.append(s)
            for x0,y0,x1,yy,s,f in doc.ls(z["page"]):
                if y0>=z["top"]-2 and y0<z["bottom"]-2:
                    m=TOTAL.search(s)
                    if m: totals.append(num(m.group(1))); ends.append((z["page"],yy))
                    elif doc.ms and doc.kind in "1BD":
                        m=re.search(r"\[\s*(\d{1,2})\s*\]\s*$",s)
                        if m: totals.append(int(m.group(1))); ends.append((z["page"],yy))
                    if not doc.ms:
                        m=re.search(r"\((\d{1,2})\)\s*$",s)
                        if m and x1>doc.pages[z["page"]-1]["w"]*0.8: beside.append(int(m.group(1)))
        out.append(dict(n=n,parts=parts,totals=totals,ends=ends,beside=beside,text="\n".join(text),y1=y1))
    return placed(doc,out)

def cut(doc,z,at):
    """Ends an entry just under the line where its total is printed."""
    pg,yy=at; keep=[]
    for p in z["parts"]:
        if p["page"]>pg: continue
        if p["page"]==pg:
            b=min(p["bottom"],yy+3); box=ink_box(doc,pg,p["top"],b)
            if not box: continue
            p=dict(p,bottom=b,box=box)
        keep.append(p)
    lines=[l for p in keep for l in doc.ls(p["page"],"ocr" if doc.pages[p["page"]-1]["ocr"] else "text") if l[1]>=p["top"]-2 and l[1]<p["bottom"]-2 and not FOOT.search(l[4])]
    return dict(z,parts=keep,text="\n".join(l[4] for l in lines))

def settle(qd,a,md,b):
    """A question ends at its first printed total. Some PDFs print part of another, unnumbered question after it."""
    a=[dict(cut(qd,z,z["ends"][0]),marks=z["totals"][0]) if z["ends"] else dict(z,marks=None) for z in a]
    if b is None: return a,None
    Q={z["n"]:z for z in a}; out=[]
    for z in b:
        q=Q.get(z["n"]); t=z["totals"]
        i=next((i for i,v in enumerate(t) if q and v==q["marks"]),None)
        if i is not None and i<len(t)-1: z=cut(md,z,z["ends"][i])
        z=dict(z,marks=t[i] if i is not None else (t[-1] if t else None)); out.append(z)
    return a,out

if __name__=="__main__":
    for n in map(int,sys.argv[2:]):
        d=Doc(n); c=candidates(d); r=in_order(c); q=split(d)
        nums=[a[0] for a in r]
        print(n,d.kind,"MS" if d.ms else "QP",d.x["file"].split("/")[-1][:40],d.x["pages"],"found",len(r),nums[:1],nums[-1:],"gaps",[b for a,b in zip(nums,nums[1:]) if b!=a+1],"no total",[x["n"] for x in q if not x["totals"]][:20],"many",[x["n"] for x in q if len(x["totals"])>1][:12])
        used={id(a[1]) for a in r}
        rest=[a for a in c if id(a) not in used]
        if rest: print("    left:",[(a[0],round(a[1]),a[5]) for a in rest][:14])
