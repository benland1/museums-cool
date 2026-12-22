"""Narrated painting reels: detail -> detail -> reveal -> gallery -> back to the first frame (seamless loop).
   python3 reel.py <id> stills out.jpg [t ...]   |   python3 reel.py <id> film out.mp4"""
import cv2, numpy as np, json, subprocess, sys, math, os
from PIL import Image, ImageDraw, ImageFont
from specs import SPECS
D=os.path.dirname(os.path.abspath(__file__))+'/'; SITE=os.path.abspath(D+'../..')+'/'; W,H,FPS=1080,1920,30
key=sys.argv[1]; Q=SPECS[key]; mu=Q['museum']
scan=cv2.imread(f"{SITE}{mu}/scans/{key}.jpg")[Q.get('top',0):]; SH,SW=scan.shape[:2]
TR=Q['reveal'][0]; HOLD0=TR+5.8
def film_time(s):
    for a,b,at in Q['vo']:
        if a-.2<=s<=b+.2: return at+s-a
    raise SystemExit(('no segment for',s))
TITLE0=max(film_time(Q['captions'][-1][1])+.55,TR+3.9); TITLE1=max(HOLD0+.05,TITLE0+1.7); BACK=max(TR+7.7,TITLE1+1.7); T=BACK+1.5
big=cv2.resize(scan,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
big=cv2.addWeighted(big,1.28,cv2.GaussianBlur(big,(0,0),2.2),-.28,0)
L=cv2.cvtColor(big,cv2.COLOR_BGR2GRAY).astype(np.float32); hp=cv2.GaussianBlur(L,(0,0),1.2)-cv2.GaussianBlur(L,(0,0),7)
g=cv2.Sobel(hp,cv2.CV_32F,1,0,ksize=3)*.5+cv2.Sobel(hp,cv2.CV_32F,0,1,ksize=3)*.35
rel=np.clip(128+np.clip(g,-26,26)*1.2,0,255).astype(np.uint8); del L,hp,g
pyr=[(2.0,big,rel)]
while pyr[-1][0]>.12:
    s,a,b=pyr[-1]; pyr.append((s/2,cv2.resize(a,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.resize(b,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)))
pj=json.load(open(f'{D}plates/{key}.json')); plate=cv2.imread(f'{D}plates/{key}.jpg'); PH,PW=plate.shape[:2]; ps=SW/pj['pw']
if Q.get('unlabel'):                              # take the wall label out of the shot: mirror clean wall over it
    x0,x1,y0,y1=[int(v) for v in Q['unlabel']]; m=np.zeros((PH,PW),np.float32); m[y0-110:y1+110,x0-60:]=1; m=cv2.GaussianBlur(m,(0,0),45); plate=cv2.blendLinear(plate,plate[:,::-1].copy(),1-m,m)
plate=cv2.resize(plate,(PW,int(round(PH*(SH/ps)/pj['ph']))),interpolation=cv2.INTER_CUBIC); PH=plate.shape[0]
def warp(img,s,cx,cy,w,interp=cv2.INTER_LINEAR,ox=0,oy=0):
    z=W/w/s; M=np.float32([[z,0,W/2-(cx*s+ox)*z],[0,z,H/2-(cy*s+oy)*z]]); return cv2.warpAffine(img,M,(W,H),flags=interp,borderMode=cv2.BORDER_REPLICATE)
def painting(cx,cy,w):
    lv=max(0,min(len(pyr)-1.001,math.log2(2*w/W))); i=int(lv); f=lv-i; it=cv2.INTER_CUBIC if i==0 else cv2.INTER_LINEAR
    a=warp(pyr[i][1],pyr[i][0],cx,cy,w,it); r=warp(pyr[i][2],pyr[i][0],cx,cy,w)
    if f>.02: a=cv2.addWeighted(a,1-f,warp(pyr[i+1][1],pyr[i+1][0],cx,cy,w),f,0); r=cv2.addWeighted(r,1-f,warp(pyr[i+1][2],pyr[i+1][0],cx,cy,w),f,0)
    return a,r
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); rad=np.sqrt(((xx-W/2)/(W*.62))**2+((yy-H*.47)/(H*.56))**2)
EDGE=np.clip((rad-.55)/.6,0,1); VIG=np.clip(1.06-.42*np.clip(rad-.45,0,2)**1.6,0,1.1)
rng=np.random.default_rng(3); GR=[cv2.GaussianBlur(np.clip(rng.normal(128,17,(H,W)),0,255).astype(np.uint8),(0,0),.75) for _ in range(9)]
ease=lambda u:u*u*u*(u*(6*u-15)+10); cl=lambda x,a=0.,b=1.:max(a,min(b,x)); mix=lambda a,b,u:a+(b-a)*u
GX,GY=SW/2,SH/2; WALL=PW*ps*.93; SHIFT=.055*WALL*Q.get('lift',1)
SHOTS=Q['shots']; A0=SHOTS[0][1]; R0=Q['reveal'][1]; RL=Q.get('reveal_slow',.86); WF=max(SW*1.1,SH*9/16*1.1)
def cam(t):
    for i,s in enumerate(SHOTS):
        t0=s[0]; t1=SHOTS[i+1][0] if i+1<len(SHOTS) else TR
        if t0<=t<t1:
            u=(t-t0)/(t1-t0); v=mix(u,ease(u),s[4] if len(s)>4 else .3); a,b=s[1],s[2]; return (mix(a[0],b[0],v),mix(a[1],b[1],v),mix(a[2],b[2],u)),mix(*s[3],u),1,1
    if t<HOLD0:
        u=(t-TR)/5.8; e=ease(u)*RL+u*(1-RL); w=math.exp(mix(math.log(R0[2]),math.log(WALL),e)); k=cl(math.log(w/R0[2])/math.log(WF/R0[2])); k=k*k*(3-2*k)
        return (mix(R0[0],GX,k),mix(R0[1],GY,k)+cl((w-WF)/(WALL-WF))*SHIFT,w),mix(.3,.5,u),1-k,1
    w0=WALL*1.005
    if t<BACK: u=(t-HOLD0)/(BACK-HOLD0); return (GX,GY+SHIFT,mix(WALL*.97,w0,u) if False else mix(WALL,w0,u)),.5,0,0
    u=(t-BACK)/1.5; e=ease(u); w=math.exp(mix(math.log(w0),math.log(A0[2]),e)); k=(w0-w)/(w0-A0[2]); return (mix(GX,A0[0],k),mix(GY+SHIFT,A0[1],k),w),mix(.5,SHOTS[0][3][0],e),e**3,0
IX0,IX1,IY0,IY1=json.load(open(D+'plates/lips.json')).get(key,(.0065,.0065,.001,.001)); GAIN=Q.get('gain',1.0)
def frame(t):
    (cx,cy,w),lx,close,_=cam(t); z=W/w; hh=w*H/W/2
    a,r=painting(cx,cy,w); rk=(.26*close+.08)*cl(w/420,.35,1)*Q.get('relief',1); a=cv2.addWeighted(a,1,cv2.merge([r]*3),rk,-128*rk)
    if cx-w/2<SW*IX0 or cx+w/2>SW*(1-IX1) or cy-hh<SH*IY0 or cy+hh>SH*(1-IY1):
        b=warp(plate,1/ps,cx-SW/2,cy-SH/2,w,cv2.INTER_CUBIC if ps*z>1.15 else cv2.INTER_LINEAR,ox=PW/2,oy=PH/2)
        X0=(SW*IX0-cx)*z+W/2; X1=(SW*(1-IX1)-cx)*z+W/2; Y0=(SH*IY0-cy)*z+H/2; Y1=(SH*(1-IY1)-cy)*z+H/2; fe=max(1.2,z*SW*.0035)
        mx=np.clip(np.minimum(xx[0]-X0,X1-xx[0])/fe,0,1); my=np.clip(np.minimum(yy[:,0]-Y0,Y1-yy[:,0])/fe,0,1)
        sd=SW*.028*z; top=.42*np.exp(-np.clip(yy[:,0]-Y0,0,None)/sd); sde=.22*np.exp(-np.clip(np.minimum(xx[0]-X0,X1-xx[0]),0,None)/(sd*.7))
        a=cv2.multiply(a,cv2.merge([((1-top)[:,None]*(1-sde)[None]*170).astype(np.uint8)]*3),scale=1/170)
        m=(my[:,None]*mx[None]).astype(np.float32); a=cv2.blendLinear(a,b,m,1-m)
    if close>.03:
        q=cv2.GaussianBlur(cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),2.6); q=cv2.resize(q,(W,H),interpolation=cv2.INTER_LINEAR); m=EDGE*close*.9; a=cv2.blendLinear(a,q,1-m,m)
    lig=VIG*(1-.30*close+.36*close*np.exp(-(((xx-W*lx)/(W*.42))**2+((yy-H*.42)/(H*.42))**2)))
    if close<1: py=(GY-cy)*z+H/2; lig=lig*(1+(1-close)*(.30*np.exp(-(((xx-W/2)/(W*.5))**2+((yy-py)/(H*.33))**2))-.10))
    l8=np.clip(lig*mix(GAIN*.5+.5,GAIN,close)*120,0,255).astype(np.uint8); return cv2.multiply(a,cv2.merge([l8]*3),scale=1/120)
f6=lambda s:ImageFont.truetype(D+'cg600normal.ttf',s); fi=lambda s:ImageFont.truetype(D+'cg500italic.ttf',s)
def text(lines,y,band=1):
    """lines: (string, maker, size); shrinks to fit the safe width"""
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); k=min(1,*[(W-190)/d.textlength(s,font=mk(z)) for s,mk,z in lines])
    for s,mk,z in lines: f=mk(int(z*k)); d.text(((W-d.textlength(s,font=f))/2,y),s,font=f,fill=255); y+=int(z*k*1.1)
    A=np.asarray(im).astype(np.float32)/255; S=cv2.GaussianBlur(A,(0,0),20)*2.2+cv2.GaussianBlur(A,(0,0),4)*.6
    if band: S=np.maximum(S,np.clip(cv2.GaussianBlur(cv2.dilate(A,np.ones((61,61))),(0,0),34)*band,0,1))
    return A,np.clip(S,0,.8)
TX=[(-.01,Q.get('hook_until',2.3),text([(s,f6,108) for s in Q['hook']],Q.get('hook_y',1230),.8))]
caps=[(film_time(c[0]),film_time(c[1]),c[2],c[3] if len(c)>3 else 1450) for c in Q['captions']]
for i,(a,b,ls,cy_) in enumerate(caps):
    end=min(b+.45,caps[i+1][0]-.02 if i+1<len(caps) else 99); TX.append((max(a-.05,Q.get('hook_until',2.3)+.05 if i==0 else 0),end,text([(s,f6,62) for s in ls],cy_)))
TX.append((TITLE0,TITLE1,text([(Q['title'],f6,64),(Q['by'],fi,48)],1450,1.0)))
TX.append((TITLE1+.1,BACK+.2,text([('museums.cool',f6,92),('Walk in, free in your browser',fi,50)],1420,1.0)))
COL=np.array([214,236,247],np.float32)
def comp(a,t,n):
    for t0,t1,(A,S) in TX:
        al=cl(min((t-t0)/.25 if t0>=0 else 1,(t1-t)/.2))
        if al<=0: continue
        ys=np.where(S.max(1)>.004)[0]; y0,y1=ys[0],ys[-1]+1; p=a[y0:y1].astype(np.float32); p*=(1-S[y0:y1]*al*al)[...,None]; q=(A[y0:y1]*al)[...,None]; a[y0:y1]=(p*(1-q)+COL*q).astype(np.uint8)
    return cv2.addWeighted(a,1,cv2.merge([GR[n%9]]*3),.22,-128*.22)
CUTS=[s[0] for s in SHOTS[1:]]+[TR]; X=.14
def full(t,n):
    a=frame(t)
    for c in CUTS:
        if c-1e-6<=t<c+X: a=cv2.addWeighted(a,(t-c)/X,frame(c-1e-4),1-(t-c)/X,0)
    return comp(a,t,n)
def audio(out):
    SR=48000; N=int(SR*T); rd=lambda p: np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    S=f"{SITE}{mu}/"; sp=S+'sound/score.mp3'; m=rd(sp if os.path.exists(sp) else SITE+'louvre/sound/score.mp3'); v=rd(S+f'audio/{key}.mp3'); wh=rd(SITE+'louvre/sound/whoosh.mp3')
    h=SR//20; e=np.sqrt((m[:len(m)//h*h].mean(1).reshape(-1,h)**2).mean(1)); best=[]
    for o in range(20,int((len(m)/SR-8-T)*20)):
        k=o+int(TR*20); best.append((e[k:k+30].mean()/(e[k-40:k-4].mean()+1e-4)*(.5+e[k:k+100].mean()/e.mean())-.6*abs(e[o:o+8].mean()/e.mean()-1),o/20))
    o=max(best)[1]; t=np.arange(N)/SR; mu_=m[int(o*SR):int(o*SR)+N]*np.interp(t,[0,.05,TR-1.4,TR-.3,TR+.05,BACK+.1,T],[0,.72,.72,.42,1,1,0])[:,None]
    w=np.zeros((N,2),np.float32); pk=np.abs(wh).max(1).argmax()/SR
    for at,gn in((TR-.05,.22),(BACK+.9,.16)): i=int(max(0,at-pk)*SR); x=wh[:N-i]; w[i:i+len(x)]+=x*gn/np.abs(wh).max()
    vo=np.zeros((N,2),np.float32); duck=np.ones(N)
    for a,b,at in Q['vo']:
        x=v[int(a*SR):int(b*SR)].copy(); f=int(.02*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]; i=int(at*SR); vo[i:i+len(x)]+=x
        duck=np.minimum(duck,np.interp(t,[at-.3,at-.02,at+b-a,at+b-a+.6],[1,.38,.38,1]))
    rms=lambda x:np.sqrt((x**2).mean()); mix_=mu_/rms(mu_)*duck[:,None]*.62+w*1.5+vo/rms(vo[np.abs(vo).max(1)>.01]); mix_=mix_/np.abs(mix_).max()*.7
    subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000",out],input=mix_.astype(np.float32).tobytes(),check=True)
if __name__=='__main__':
    if sys.argv[2]=='stills':
        ts=[float(x) for x in sys.argv[4:]] or [0,*[s[0]+.2+.6*((SHOTS[i+1][0] if i+1<len(SHOTS) else TR)-s[0]) for i,s in enumerate(SHOTS)],TR+.3,TR+2.6,TR+3.4,TR+5.2,HOLD0+1]
        r=[cv2.resize(full(t,int(t*30)),(270,480),interpolation=cv2.INTER_AREA) for t in ts]; cv2.imwrite(sys.argv[3],cv2.hconcat(r))
    else:
        tmp=sys.argv[3]+'.v.mp4'; au=sys.argv[3]+'.wav'; audio(au)
        ff=subprocess.Popen(f"ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -preset medium -crf 21 -maxrate 18M -bufsize 30M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709".split()+[tmp],stdin=subprocess.PIPE)
        for n in range(int(round(T*FPS))): ff.stdin.write(full(n/FPS,n).tobytes())
        ff.stdin.close(); assert ff.wait()==0
        subprocess.run(["ffmpeg","-y","-v","error","-i",tmp,"-i",au,"-c:v","copy","-c:a","aac","-b:a","192k","-t",f"{T:.2f}","-movflags","+faststart",sys.argv[3]],check=True); os.remove(tmp); os.remove(au)
