import re,html,sys,urllib.parse
S=sys.argv[1]
num={}
for l in open(S+"/all.num"):
    n,u=l.split(); num[u]=n
tot=0
for subj in ("chemistry","physics","biology"):
    for u in range(1,7):
        url=f"https://www.physicsandmathstutor.com/{subj}-revision/a-level-edexcel-ial/unit-{u}/"
        n=num.get(url)
        if not n:
            print("##",subj,u,"not linked"); continue
        t=open(f"{S}/sites/all2/{n}.html",errors="replace").read()
        links=re.findall(r'<a[^>]+href="([^"]+\.pdf[^"]*)"[^>]*>(.*?)</a>',t,re.S)
        links=[(html.unescape(urllib.parse.unquote(h)),html.unescape(re.sub(r"<[^>]+>","",x)).strip()) for h,x in links]
        q=[(h,x) for h,x in links if "Topic-Qs" in h or "opic" in h and "Notes" not in h]
        print("##",subj,u,len(links),"pdfs;",len(q),"questions by topic")
        for h,x in q: print("   ",x,"|",h.replace("https://pmt.physicsandmathstutor.com/download/",""))
        tot+=len(q)
print(tot)
