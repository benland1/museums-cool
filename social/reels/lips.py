import cv2,json,numpy as np
M={"raft-of-the-medusa":"louvre","starry-night-rhone":"orsay","magpie":"orsay","night-watch":"rijks","milkmaid":"rijks","fortune-teller":"met","red-boy":"met"}
out={}
for k,m in M.items():
    p=json.load(open(f'set/{k}.json')); pl=cv2.imread(f'set/{k}.jpg'); H,W=pl.shape[:2]; pw,ph=p['pw'],p['ph']; s=cv2.imread(f'/home/claude/museums-cool/{m}/scans/{k}.jpg')
    s=cv2.resize(s,(round(pw),round(ph)),interpolation=cv2.INTER_AREA); x0,y0=round((W-pw)/2),round((H-ph)/2); q=pl[y0:y0+s.shape[0],x0:x0+s.shape[1]]
    d=np.abs(cv2.GaussianBlur(q,(0,0),1).astype(np.float32)-0); g=lambda a:cv2.cvtColor(cv2.GaussianBlur(a,(0,0),1.2),cv2.COLOR_BGR2GRAY).astype(np.float32); a,b=g(q),g(s); n0,n1=int(.15*a.shape[0]),int(.85*a.shape[0]); c0,c1=int(.15*a.shape[1]),int(.85*a.shape[1])
    def lip(f):
        for i in range(0,60):
            c=[np.corrcoef(*f(j))[0,1] for j in range(i,i+4)]
            if min(c)>.6: return i
        return -1
    L=(lip(lambda i:(a[n0:n1,i],b[n0:n1,i])),lip(lambda i:(a[n0:n1,-1-i],b[n0:n1,-1-i])),lip(lambda i:(a[i,c0:c1],b[i,c0:c1])),lip(lambda i:(a[-1-i,c0:c1],b[-1-i,c0:c1])))
    out[k]=[round((max(v,0)+1.0)/n,4) for v,n in zip(L,(pw,pw,ph,ph))]; print(k,L,out[k])
json.dump(out,open('set/lips.json','w'))
