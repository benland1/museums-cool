import base64,json,sys,time
from playwright.sync_api import sync_playwright
JOBS={"louvre":[("raft-of-the-medusa",.66)],"orsay":[("starry-night-rhone",.62),("magpie",.62)],"rijks":[("night-watch",.66),("milkmaid",.50)],"met":[("fortune-teller",.60),("red-boy",.46)]}
only=sys.argv[1:] or list(JOBS)
with sync_playwright() as p:
    br=p.chromium.launch(channel="chrome",args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    for mu in only:
        t0=time.time(); pg=br.new_page(viewport={"width":1080,"height":1920},device_scale_factor=2)
        pg.route("**/*",lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        pg.add_init_script("""const _r=requestAnimationFrame;window.__hold=false;window.requestAnimationFrame=f=>_r(t=>{if(window.__hold)return;f(t)});
          addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.id='tiny';s.textContent='canvas{width:4px!important;height:8px!important}';document.head.append(s)});
          const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(/webgl/.test(t)){o=Object.assign({},o,{preserveDrawingBuffer:true});window.__gl=this}return g.call(this,t,o)};""")
        pg.goto(f"http://127.0.0.1:8771/{mu}/index.html",wait_until="load",timeout=240000)
        pg.wait_for_function("window.Gallery&&document.querySelector('#walk')&&!document.querySelector('#walk').disabled",timeout=400000)
        pg.evaluate("document.querySelector('#walk').click()"); pg.wait_for_timeout(15000)
        pg.evaluate("()=>{window.__hold=true;document.querySelector('#tiny').remove()}"); pg.wait_for_timeout(800)
        for wid,fr in JOBS[mu]:
            r=pg.evaluate("""([id,fr])=>{const G=Gallery,w=WORKS.find(q=>q.id===id),c=G.cam;if(!w)return null;const r=ROOMS.find(q=>q.id===w.room);G.people=false;G.setFade(1);
              const W=w.w/fr, room=Math.abs(w.nn[0])>.5?(w.nn[0]>0?r.x1-w.x:w.x-r.x0):(w.nn[2]>0?r.z1-w.z:w.z-r.z0);
              const D=Math.min(W/.5187,Math.max(2.2,room-1.2)), fov=2*Math.atan(W/2*16/9/D);
              c.x=w.x+w.nn[0]*D;c.z=w.z+w.nn[2]*D;c.eye=w.cy;c.fy=0;c.yaw=Math.atan2(-w.nn[0],w.nn[2]);c.pitch=0;c.fov=fov/1.2;G.syncLook();G.draw(0.016);
              if(Math.abs(G.fovNow-fov)>.01){c.fov*=fov/G.fovNow;G.draw(.016)}
              const cv=window.__gl,H=cv.height,f=1/Math.tan(G.fovNow/2),px=m=>m*f/D*H/2;
              return {url:cv.toDataURL('image/jpeg',0.96),W:cv.width,H,pw:px(w.w),ph:px(w.h),ww:w.w,wh:w.h,cy:w.cy,D,room,fov:G.fovNow}}""",[wid,fr])
            if not r: print(wid,'missing');continue
            open(f"set/{wid}.jpg","wb").write(base64.b64decode(r.pop("url").split(",")[1])); json.dump(r,open(f"set/{wid}.json","w")); print(wid,{k:round(v,2) for k,v in r.items()},round(time.time()-t0),flush=True)
        pg.close()
