import sys,cv2,importlib,numpy as np
key,t,out,title,by=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4].split('/'),sys.argv[5]
if key=='mona-lisa':
    import film as R
    from PIL import Image,ImageDraw,ImageFont
    def text(lines,y,band=0): return R.text([(s,mk(z),int(z*1.1),0) for s,mk,z in lines],y,1)
else:
    sys.argv=['reel.py',key]; import reel as R; text=R.text
a=R.frame(t).copy(); y=1290-(len(title)-1)*110
A,S=text([(s,R.f6,104) for s in title]+[(by,R.fi,54)],y,.9)
p=a.astype(np.float32)*(1-S)[...,None]; a=(p*(1-A[...,None])+R.COL*A[...,None]).astype(np.uint8)
A,S=text([('museums.cool',R.f6,40)],1520 if len(title)>1 else 1490,.6); p=a.astype(np.float32)*(1-S)[...,None]; a=(p*(1-A[...,None])+R.COL*A[...,None]).astype(np.uint8)
cv2.imwrite(out,a,[cv2.IMWRITE_JPEG_QUALITY,93])
