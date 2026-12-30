import json,re
def lines(words,tol=3.5):
    ls=[]
    for w in sorted(words,key=lambda w:((w[1]+w[3])/2,w[0])):
        if ls and abs(sum((v[1]+v[3])/2 for v in ls[-1])/len(ls[-1])-(w[1]+w[3])/2)<tol: ls[-1].append(w)
        else: ls.append([w])
    return [sorted(l) for l in ls]
