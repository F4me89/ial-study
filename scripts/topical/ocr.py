# Reads each page of the picture-only sets and writes its words with positions in PDF points.
import json,sys,subprocess,os,re
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; workers=int(sys.argv[2])
DPI=200
k=json.load(open(S+"/pmtkeep.json"))
want=[x for x in k if re.search(r"/Set-[AN1]/",x["file"])]
jobs=[(x["n"],p) for x in want for p in range(1,x["pages"]+1)]
env=dict(os.environ,OMP_THREAD_LIMIT="1")
def one(j):
    n,p=j; out=f"{S}/ocr/{n}-{p}"
    if os.path.exists(out+".tsv"): return 0
    subprocess.run(["pdftoppm","-r",str(DPI),"-f",str(p),"-l",str(p),"-gray","-singlefile","-png",f"{S}/sites/pmtq/{n}.pdf",out],stderr=subprocess.DEVNULL,env=env)
    subprocess.run(["tesseract",out+".png",out+".part","--psm","4","-l","eng","tsv"],stderr=subprocess.DEVNULL,env=env)
    os.replace(out+".part.tsv",out+".tsv"); os.remove(out+".png")
    return 1
with ThreadPoolExecutor(workers) as ex:
    done=0
    for i,r in enumerate(ex.map(one,jobs)):
        done+=r
        if i%100==0: print(i,len(jobs),flush=True)
print("finished",len(jobs),done,flush=True)
