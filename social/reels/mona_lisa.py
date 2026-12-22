"""Mona Lisa sample film: detail -> detail -> reveal -> gallery -> back into the first frame (loops)."""
import cv2, numpy as np, json, subprocess, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D='/home/claude/work/film/'; W,H,FPS,T=1080,1920,30,18.0
scan=cv2.imread('/home/claude/museums-cool/louvre/scans/mona-lisa.jpg')[72:]; SH,SW=scan.shape[:2]
# ---- painting pyramid: gently cleaned 2x master down to small, each with a relief layer from the paint's own cracks
big=cv2.resize(scan,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
big=cv2.addWeighted(big,1.28,cv2.GaussianBlur(big,(0,0),2.2),-0.28,0)
L=cv2.cvtColor(big,cv2.COLOR_BGR2GRAY).astype(np.float32); hp=cv2.GaussianBlur(L,(0,0),1.2)-cv2.GaussianBlur(L,(0,0),7)
g=cv2.Sobel(hp,cv2.CV_32F,1,0,ksize=3)*0.5+cv2.Sobel(hp,cv2.CV_32F,0,1,ksize=3)*0.35
rel=np.clip(128+np.clip(g,-26,26)*1.2,0,255).astype(np.uint8); del L,hp,g
pyr=[(2.0,big,rel)]
while pyr[-1][0]>0.24:
    s,a,b=pyr[-1]; pyr.append((s/2,cv2.resize(a,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.resize(b,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)))
# ---- gallery plate, painting centred
pj=json.load(open(D+'close.json')); plate=cv2.imread(D+'close_n.jpg'); PH,PW=plate.shape[:2]; ps=SW/pj['pw']
fl=plate[:,::-1].copy(); lx0=int(PW*.80); m0=np.clip((np.arange(PW)-lx0)/30,0,1).astype(np.float32); m0=np.repeat(m0[None],PH,0); plate=cv2.blendLinear(plate,fl,1-m0,m0)
plate=cv2.resize(plate,(PW,int(round(PH*(SH/ps)/pj['ph']))),interpolation=cv2.INTER_CUBIC); PH=plate.shape[0]   # scan px per plate px
def warp(img,s,cx,cy,w,interp=cv2.INTER_LINEAR,border=cv2.BORDER_REPLICATE,ox=0,oy=0):
    z=W/w/s; M=np.float32([[z,0,W/2-(cx*s+ox)*z],[0,z,H/2-(cy*s+oy)*z]]); return cv2.warpAffine(img,M,(W,H),flags=interp,borderMode=border)
def painting(cx,cy,w):
    need=W/w; lv=max(0,min(len(pyr)-1.001,math.log2(2.0/need)))   # level where 1 px ~ 1 px
    i=int(lv); f=lv-i; it=cv2.INTER_CUBIC if i==0 else cv2.INTER_LINEAR
    a=warp(pyr[i][1],pyr[i][0],cx,cy,w,it); r=warp(pyr[i][2],pyr[i][0],cx,cy,w)
    if f>0.02: a=cv2.addWeighted(a,1-f,warp(pyr[i+1][1],pyr[i+1][0],cx,cy,w),f,0); r=cv2.addWeighted(r,1-f,warp(pyr[i+1][2],pyr[i+1][0],cx,cy,w),f,0)
    return a,r
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
rad=np.sqrt(((xx-W/2)/(W*.62))**2+((yy-H*.47)/(H*.56))**2)
EDGE=np.clip((rad-.55)/.6,0,1)
VIG=np.clip(1.06-.42*np.clip(rad-.45,0,2)**1.6,0,1.1)
rng=np.random.default_rng(3); GR=[cv2.GaussianBlur(np.clip(rng.normal(128,17,(H,W)),0,255).astype(np.uint8),(0,0),.75) for _ in range(9)]
ease=lambda u:u*u*u*(u*(6*u-15)+10); cl=lambda x,a=0.,b=1.:max(a,min(b,x)); mix=lambda a,b,u:a+(b-a)*u
GX,GY=SW/2,SH/2; WALL=SW/ .46       # final window: the painting fills 46% of the width
A0=(872,942,400); R0=(862,740,980)
def cam(t):
    """-> list of (cx,cy,w,light x 0..1,weight), closeness"""
    if t<2.6: u=t/2.6; return (mix(872,876,u),mix(942,934,u),mix(400,362,u)),mix(.15,.62,u),1
    if t<5.1: u=(t-2.6)/2.5; return (mix(800,925,ease(u)*.7+u*.3),mix(640,622,u),mix(540,520,u)),mix(.2,.75,u),1
    if t<7.1: u=(t-5.1)/2.; return (mix(752,722,u),mix(880,690,u*.7+ease(u)*.3),mix(740,715,u)),mix(.8,.3,u),1
    if t<8.8: u=(t-7.1)/1.7; return (mix(850,915,u),mix(2075,2040,u),mix(840,800,u)),mix(.2,.6,u),1
    if t<14.6:
        u=(t-8.8)/5.8; e=ease(u)*.86+u*.14; w=math.exp(mix(math.log(R0[2]),math.log(WALL),e)); k=cl((math.log(w)-math.log(R0[2]))/(math.log(2300)-math.log(R0[2]))); k=k*k*(3-2*k)
        return (mix(R0[0],GX,k),mix(R0[1],GY+0,k)+cl((w-2300)/(WALL-2300))*330,w),mix(.3,.5,u),1-k
    if t<16.5: u=(t-14.6)/1.9; return (GX,GY+330,WALL*mix(1,1.035,u)),.5,0
    u=(t-16.5)/1.5; e=ease(u); w0=WALL*1.035; w=math.exp(mix(math.log(w0),math.log(A0[2]),e)); k=(w0-w)/(w0-A0[2])
    # keep the mouth's screen path straight while pushing in
    return (mix(GX,A0[0],k),mix(GY+330,A0[1],k),w),mix(.5,.15,e),e**3
IN=0.012
def frame(t):
    (cx,cy,w),lx,close=cam(t)
    wide=cx-w/2<0 or cx+w/2>SW or cy-w*H/W/2<0 or cy+w*H/W/2>SH
    a,r=painting(cx,cy,w)
    a=cv2.addWeighted(a,1,cv2.merge([r]*3),.26*close+.08,-128*(.26*close+.08))
    if wide:
        z=W/w; b=warp(plate,1/ps,cx-SW/2,cy-SH/2,w,cv2.INTER_CUBIC if ps*z>1.15 else cv2.INTER_LINEAR,ox=PW/2,oy=PH/2)
        X0=(SW*.0065-cx)*z+W/2; X1=(SW*.9935-cx)*z+W/2; Y0=(SH*.001-cy)*z+H/2; Y1=(SH*.999-cy)*z+H/2; fe=max(1.2,z*7)
        mx=np.clip(np.minimum(xx[0]-X0,X1-xx[0])/fe,0,1); my=np.clip(np.minimum(yy[:,0]-Y0,Y1-yy[:,0])/fe,0,1)
        # the frame's shadow falls on the edges of the panel
        sd=55*z; top=.45*np.exp(-np.clip(yy[:,0]-Y0,0,None)/sd); sde=.25*np.exp(-np.clip(np.minimum(xx[0]-X0,X1-xx[0]),0,None)/(sd*.7))
        sh=((1-top)[:,None]*(1-sde)[None]*170).astype(np.uint8); a=cv2.multiply(a,cv2.merge([sh]*3),scale=1/170)
        m=(my[:,None]*mx[None]).astype(np.float32); a=cv2.blendLinear(a,b,m,1-m)
    if close>.03:                                   # shallow focus toward the edges of the frame
        q=cv2.GaussianBlur(cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),2.6); q=cv2.resize(q,(W,H),interpolation=cv2.INTER_LINEAR); m=EDGE*close*.9; a=cv2.blendLinear(a,q,1-m,m)
    lig=VIG*(1-.30*close+.36*close*np.exp(-(((xx-W*lx)/(W*.42))**2+((yy-H*.42)/(H*.42))**2)))    # moving light
    if close<1: py=(GY-cy)*W/w+H/2; lig=lig*(1+ (1-close)*(.30*np.exp(-(((xx-W/2)/(W*.5))**2+((yy-py)/(H*.33))**2))-.10))
    l8=np.clip(lig*150,0,255).astype(np.uint8); a=cv2.multiply(a,cv2.merge([l8]*3),scale=1/150)
    return a
# ---- type
f6=lambda s:ImageFont.truetype(D+'cg600normal.ttf',s); fi=lambda s:ImageFont.truetype(D+'cg500italic.ttf',s)
def text(lines,y,band=0):
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
    for s,f,gap,tr in lines:
        tw=sum(d.textlength(c,font=f)+tr for c in s)-tr if tr else d.textlength(s,font=f); assert tw<W-150,(s,tw); x=(W-tw)/2
        if tr:
            for c in s: d.text((x,y),c,font=f,fill=255); x+=d.textlength(c,font=f)+tr
        else: d.text((x,y),s,font=f,fill=255)
        y+=gap
    A=np.asarray(im).astype(np.float32)/255; S=cv2.GaussianBlur(A,(0,0),20)*2.2+cv2.GaussianBlur(A,(0,0),4)*.6
    if band: S=np.maximum(S,np.clip(cv2.GaussianBlur(cv2.dilate(A,np.ones((61,61))),(0,0),34)*1.15,0,1))
    return A,np.clip(S,0,.8)
CAP=1450
TX=[(-.01,2.45,text([('Her smile',f6(118),112,0),('has no edges',f6(118),0,0)],1230)),
 (2.65,4.95,text([('Look at the corners',f6(62),68,0),('of her mouth and eyes',f6(62),0,0)],CAP)),
 (5.15,8.25,text([('There are no hard edges,',f6(62),68,0),('only veils of thin glaze',f6(62),0,0)],CAP)),
 (9.0,11.2,text([('In 1911 she was stolen',f6(62),68,0),('from the Louvre',f6(62),0,0)],CAP)),
 (11.3,14.4,text([('The theft made her the most',f6(56),62,0),('famous painting on earth',f6(56),0,0)],1450,1)),
 (14.5,16.7,text([('museums.cool',f6(92),108,0),('Walk in, free in your browser',fi(48),0,0)],1420))]
COL=np.array([214,236,247],np.float32)
def comp(a,t,n):
    for t0,t1,(A,S) in TX:
        al=cl(min((t-t0)/.3 if t0>=0 else 1,(t1-t)/.3))
        if al<=0: continue
        ys=np.where(S.max(1)>.004)[0]; y0,y1=ys[0],ys[-1]+1; p=a[y0:y1].astype(np.float32); p*=(1-S[y0:y1]*al*al*1.0)[...,None]; q=(A[y0:y1]*al)[...,None]; a[y0:y1]=(p*(1-q)+COL*q).astype(np.uint8)
    return cv2.addWeighted(a,1,cv2.merge([GR[n%9]]*3),.22,-128*.22)
CUTS=(2.6,5.1,7.1,8.8); X=.14
def full(t,n):
    a=frame(t)
    for c in CUTS:
        if c-1e-6<=t<c+X: k=(t-c)/X; p=frame(c-1e-4); a=cv2.addWeighted(a,k,p,1-k,0)
    return comp(a,t,n)
if __name__=='__main__':
    if sys.argv[1]=='s':
        ts=[float(x) for x in sys.argv[3:]]; r=[cv2.resize(full(t,int(t*30)),(360,640),interpolation=cv2.INTER_AREA) for t in ts]
        k=(len(r)+1)//2; r+= [np.zeros_like(r[0])]*(2*k-len(r)); cv2.imwrite(sys.argv[2],cv2.vconcat([cv2.hconcat(r[:k]),cv2.hconcat(r[k:])]))
    else:
        ff=subprocess.Popen(f"ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -preset medium -crf 21 -maxrate 18M -bufsize 30M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 {sys.argv[2]}".split(),stdin=subprocess.PIPE)
        for n in range(int(T*FPS)): ff.stdin.write(full(n/FPS,n).tobytes())
        ff.stdin.close(); assert ff.wait()==0
