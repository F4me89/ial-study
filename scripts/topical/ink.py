# For every page: which rows and columns have ink, so that boxes can be cut close to the print.
import json,sys,subprocess,os,re
import numpy as np
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; DPI=72
k=json.load(open(S+"/pmtkeep.json"))
def read_pgm(b):
    out=[];i=0
    while i<len(b):
        m=re.match(rb"P5\s+(\d+)\s+(\d+)\s+(\d+)\s",b[i:i+60]); w,h=int(m.group(1)),int(m.group(2)); s=i+m.end()
        out.append(np.frombuffer(b,np.uint8,w*h,s).reshape(h,w)); i=s+w*h
    return out
def one(x):
    f=f"{S}/ink/{x['n']}.npz"
    if os.path.exists(f): return
    b=subprocess.run(["pdftoppm","-r",str(DPI),"-gray",f"{S}/sites/pmtq/{x['n']}.pdf"],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL).stdout
    pg=read_pgm(b); assert len(pg)==x["pages"],(x["n"],len(pg),x["pages"])
    np.savez_compressed(f,**{str(i+1):p for i,p in enumerate(pg)})
with ThreadPoolExecutor(int(sys.argv[2])) as ex: list(ex.map(one,k))
print("ink done")
