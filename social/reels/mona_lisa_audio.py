import numpy as np,subprocess
SR=48000;T=18;N=SR*T
def rd(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
L='/home/claude/museums-cool/louvre/'; m=rd(L+'sound/score.mp3'); v=rd(L+'audio/mona-lisa.mp3'); wh=rd(L+'sound/whoosh.mp3')
# choose the stretch of score whose strongest rise lands on the reveal (8.8 s)
h=SR//20; e=np.sqrt((m[:len(m)//h*h].mean(1).reshape(-1,h)**2).mean(1)); best=[]
for o in range(20,int((112-T)*20)):
    k=o+176; best.append((e[k:k+30].mean()/(e[k-40:k-4].mean()+1e-4)*(.5+e[k:k+100].mean()/e.mean())-0.6*abs(e[o:o+8].mean()/e.mean()-1),o/20))
best.sort(reverse=True); o=best[0][1]; print('score offset',best[:3])
t=np.arange(N)/SR; mu=m[int(o*SR):int(o*SR)+N]; env=np.interp(t,[0,.05,7.4,8.5,8.85,16.6,18],[.0,.72,.72,.42,1,1,0.0])[:,None]; mu=mu*env
w=np.zeros((N,2),np.float32)
def put(x,at,g): i=int(at*SR); x=x[:N-i]; w[i:i+len(x)]+=x*g
pk=np.abs(wh).max(1).argmax()/SR; put(wh,max(0,8.75-pk),.22/np.abs(wh).max()); put(wh,max(0,17.4-pk),.16/np.abs(wh).max())
vo=np.zeros((N,2),np.float32)
def cut(a,b,at):
    x=v[int(a*SR):int(b*SR)].copy(); f=int(.03*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]; i=int(at*SR); vo[i:i+len(x)]+=x
cut(9.45,15.35,2.25); cut(15.65,21.3,8.85)
rms=lambda x:np.sqrt((x**2).mean()); mu/=rms(mu); vv=vo/rms(vo[np.abs(vo).max(1)>.01])
s=np.interp(t,[2.0,2.3,8.2,8.5,8.65,8.95,14.5,15.1],[1,.36,.36,.6,.6,.40,.40,1])[:,None]
def out(x,n): x=x/np.abs(x).max()*.7; subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000",n],input=x.astype(np.float32).tobytes(),check=True)
out(mu+w*3,'music.wav'); out(mu*s*.62+w*1.5+vv,'narr.wav')
