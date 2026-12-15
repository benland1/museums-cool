#!/usr/bin/env python3
"""Record museums.cool being used, as a 1080 x 1920 screen recording.

Each scene (scenes.py) opens one museum, walks in, taps "Play the film" and lets
the site's own film play the shots the scene asks for: glides through rooms,
paintings repainted stroke by stroke on the wall, the great statues, and the
camera stepping inside a painting. Every frame is a full screenshot of the page
(the 3D gallery and the interface on top of it), taken on a virtual clock
(vclock.js), so the film is a true 30 fps however slow the machine's WebGL is.
The soundtrack is the museum's own film score.

    python3 screen.py --scene mona-lisa --out mona.mp4 [--site http://127.0.0.1:8770]
"""
import argparse, base64, json, os, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import scenes as SCENES  # noqa: E402

FPS = 30
VW, VH, DPR = 405, 720, 1080 / 405          # a 9:16 phone; frames come out at 1080 x 1920
END_CARD = 2.4


def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)


OVERLAY_JS = r"""
(() => {
  if (window.__ov) return;
  const css = document.createElement('style');
  css.textContent = `
  #__ov{position:fixed;inset:0;z-index:2147483000;pointer-events:none}
  #__ov .hook{position:absolute;left:22px;right:22px;top:19%;text-align:center;color:#fff;
    font:700 30px/1.14 Georgia,"Times New Roman",serif;letter-spacing:-.005em;
    text-shadow:0 2px 3px rgba(0,0,0,.9),0 0 26px rgba(0,0,0,.8);opacity:0}
  #__ov .tap{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;
    background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.9);box-shadow:0 0 18px rgba(255,220,160,.6);opacity:0}
  #__ov .end{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(28,20,12,.88),rgba(8,6,4,.97));
    opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
  #__ov .end b{font:400 34px/1 Georgia,"Times New Roman",serif;color:#f3e7cf;letter-spacing:.01em}
  #__ov .end i{font:400 14px/1.3 Georgia,serif;font-style:italic;color:rgba(230,205,160,.85)}
  #__ov .end u{text-decoration:none;font:600 10px/1 sans-serif;color:rgba(210,180,130,.75);letter-spacing:.3em;margin-top:18px}
  body.film .bars{height:0!important}
  #stick,#help{visibility:hidden!important}
  #__ov .cov{position:absolute;left:0;right:0;bottom:112px;display:none;flex-direction:column;align-items:center;gap:7px;
    padding:80px 20px 14px;background:linear-gradient(to bottom,rgba(0,0,0,0),rgba(8,5,2,.62) 55%,rgba(0,0,0,0))}
  #__ov .cov b{font:400 27px/1.15 Georgia,"Times New Roman",serif;color:#f6ecd8;text-align:center;letter-spacing:.07em;
    text-shadow:0 2px 4px rgba(0,0,0,.9),0 0 22px rgba(0,0,0,.8)}
  #__ov .cov i{font:400 13px/1.2 Georgia,serif;font-style:italic;color:rgba(236,214,172,.95);text-shadow:0 1px 3px rgba(0,0,0,.9)}
  #__ov .cov u{text-decoration:none;font:600 9px/1 sans-serif;color:rgba(222,192,140,.9);letter-spacing:.32em;margin-top:4px;
    text-shadow:0 1px 3px rgba(0,0,0,.9)}
  #__ov.cover .cov{display:flex} #__ov.cover .hook,#__ov.cover .tap,#__ov.cover .end{display:none}
  body.__cover *{visibility:hidden!important}
  body.__cover canvas,body.__cover #__ov,body.__cover #__ov *{visibility:visible!important}`;
  document.head.appendChild(css);
  const ov = document.createElement('div'); ov.id = '__ov';
  ov.innerHTML = '<div class="hook"></div><div class="tap"></div>' +
    '<div class="cov"><b></b><i></i><u>MUSEUMS.COOL</u></div>' +
    '<div class="end"><b>museums.cool</b><i>the world\'s great museums, in your browser</i><u>FREE · NO DOWNLOAD</u></div>';
  document.body.appendChild(ov);
  window.__ov = (s) => {
    const h = ov.querySelector('.hook'), t = ov.querySelector('.tap'), e = ov.querySelector('.end');
    h.textContent = s.hook || ''; h.style.opacity = s.hookA || 0;
    h.style.transform = `translateY(${(1 - Math.min(1, s.hookA || 0)) * 10}px)`;
    if (s.tap) { t.style.left = s.tap.x + 'px'; t.style.top = s.tap.y + 'px';
      const k = s.tap.age; t.style.opacity = k < 0.08 ? k / 0.08 : Math.max(0, 1 - (k - 0.08) / 0.4);
      t.style.transform = `scale(${0.72 + Math.min(1, k / 0.35) * 0.55})`; }
    else t.style.opacity = 0;
    e.style.opacity = s.end || 0;
  };
  window.__cover = (c) => {
    ov.classList.toggle('cover', !!c);
    document.body.classList.toggle('__cover', !!c);
    if (c) { ov.querySelector('.cov b').textContent = c.label || ''; ov.querySelector('.cov i').textContent = c.sub || ''; }
  };
})();
"""

ACT_JS = r"""
(a) => {
  const q = s => document.querySelector(s);
  const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const shown = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
  if (a.kind === 'where') { const el = typeof a.sel === 'string' ? q(a.sel) : null;
    if (el && shown(el)) return center(el); return a.xy ? { x: a.xy[0], y: a.xy[1] } : null; }
  if (a.kind === 'tap') { const el = q(a.sel); if (!el) return 'missing ' + a.sel; el.click(); return 'ok'; }
  if (a.kind === 'film') { if (window.Film.playing) window.Film.stop(); window.Film.playOnly(a.shots);
    return window.Film.playing ? 'ok' : 'film did not start'; }
  if (a.kind === 'js') { return String((0, eval)(a.code)); }
  if (a.kind === 'tween') { return String((0, eval)('(u)=>{' + a.code + '}')(a.u)); }
  return 'unknown ' + a.kind;
}
"""


def render(name, out, site, hook=None, cover_out=None, cover_only=False):
    """Record a scene to `out`. With cover_out, also save its cover still (scenes.COVERS) there;
    with cover_only, stop once the cover is taken and make no video."""
    sc = dict(SCENES.get(name))
    cov = SCENES.COVERS.get(name) if cover_out else None
    if cover_only and not cov:
        raise SystemExit(f"scene {name!r} has no cover")
    if hook:
        sc["hook"] = hook
    dur = float(sc["dur"])
    music = sc.get("music") or f"{sc['page']}/sound/score.mp3"
    tmp = tempfile.mkdtemp(prefix="museums-screen-")
    silent = os.path.join(tmp, "video.mp4")
    acts = sorted(SCENES.expand(sc), key=lambda a: a["at"])
    tweens = [a for a in acts if a["kind"] == "tween"]
    acts = [a for a in acts if a["kind"] != "tween"]
    url = site.rstrip("/") + "/" + sc["page"] + "/"
    with sync_playwright() as p:
        args = ["--ignore-gpu-blocklist", "--no-sandbox", "--enable-unsafe-swiftshader", "--use-gl=angle",
                "--use-angle=swiftshader", "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding", "--mute-audio", "--hide-scrollbars",
                "--autoplay-policy=no-user-gesture-required"]
        kw = {"headless": True, "args": args}
        if os.environ.get("CHROME_PATH"):
            kw["executable_path"] = os.environ["CHROME_PATH"]
        else:
            kw["channel"] = "chrome"
        br = p.chromium.launch(**kw)
        ctx = br.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=DPR,
                             is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        pg.add_init_script(path=os.path.join(HERE, "vclock.js"))
        pg.goto(url, wait_until="load", timeout=240000)
        pg.wait_for_function("window.Gallery && window.Film && document.querySelector('#walk') && !document.querySelector('#walk').disabled",
                             timeout=420000)
        pg.evaluate("()=>document.querySelector('#walk').click()")
        pg.wait_for_timeout(8000)                       # paintings, depth maps and visitors finish arriving
        pg.evaluate("async () => { await document.fonts.ready; }")
        pg.evaluate(OVERLAY_JS)
        pg.evaluate("()=>{ window.__VC.freeze(); }")
        if sc.get("setup"):
            log("setup", pg.evaluate(ACT_JS, {"kind": "js", "code": sc["setup"]}))
        for i in range(int(sc.get("preroll", 30))):
            pg.evaluate("()=>window.__VC.step(1000/30)")
            pg.wait_for_timeout(150)
        cdp = ctx.new_cdp_session(pg)
        ff = None if cover_only else subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
                               "-c:v", "mjpeg", "-i", "-", "-vf", "scale=1080:1920:flags=lanczos,setsar=1",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                               "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", silent],
                              stdin=subprocess.PIPE)
        n, ai, tap = 0, 0, None
        frames = int(round(dur * FPS))
        t_wall = time.time()
        hook, hook_dur = sc.get("hook", ""), float(sc.get("hook_dur", 2.6))
        while n < frames:
            t = n / FPS
            while ai < len(acts) and acts[ai]["at"] <= t + 1e-6:
                a = acts[ai]; ai += 1
                if a["kind"] == "tapmark":
                    xy = pg.evaluate(ACT_JS, {"kind": "where", "sel": a.get("sel"), "xy": a.get("xy")})
                    if xy:
                        tap = {"x": xy["x"], "y": xy["y"], "t0": t}
                    continue
                r = pg.evaluate(ACT_JS, a)
                if r != "ok" and a["kind"] != "js":
                    log(f"  {t:.2f}s {a['kind']} {a.get('sel') or a.get('shots') or ''}: {r}")
            for tw in tweens:
                if tw["at"] <= t <= tw["until"]:
                    u = (t - tw["at"]) / max(1e-6, tw["until"] - tw["at"])
                    pg.evaluate(ACT_JS, {"kind": "tween", "code": tw["code"], "u": u * u * (3 - 2 * u)})
            pg.evaluate("()=>window.__VC.step(1000/30)")
            ha = min(1, t / 0.15, (hook_dur - t) / 0.35) if hook and t < hook_dur else 0.0
            st = {"hook": hook, "hookA": max(0, ha), "end": max(0.0, min(1.0, (t - (dur - END_CARD)) / 0.55))}
            if tap and t - tap["t0"] < 0.6:
                st["tap"] = {"x": tap["x"], "y": tap["y"], "age": t - tap["t0"]}
            pg.evaluate("(s)=>window.__ov(s)", st)
            if cov and t + 1e-6 >= float(cov["t"]):
                pg.evaluate("(c)=>window.__cover(c)", cov)
                pg.wait_for_timeout(60)
                still = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 94, "fromSurface": True,
                                                            "clip": {"x": 0, "y": 0, "width": VW, "height": VH, "scale": DPR}})
                with open(cover_out, "wb") as fh:
                    fh.write(base64.b64decode(still["data"]))
                pg.evaluate("()=>window.__cover(null)")
                log(f"cover at {t:.2f}s -> {cover_out}")
                cov = None
                if cover_only:
                    break
            if cover_only:
                n += 1
                continue
            shot = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 92, "fromSurface": True})
            ff.stdin.write(base64.b64decode(shot["data"]))
            n += 1
            if n % 150 == 0:
                log(f"frame {n}/{frames} ({t:.1f}s) {n / (time.time() - t_wall):.2f} fps")
        if cover_only:
            br.close()
            return {"cover": cover_out}
        ff.stdin.close()
        if ff.wait() != 0:
            raise SystemExit("ffmpeg (video) failed")
        br.close()
    length = n / FPS
    log(f"video: {n} frames, {length:.2f}s, page errors: {errs[:4]}")
    moff = float(sc.get("music_offset", 0))
    fade_out = max(0.1, length - 2.6)
    filt = (f"[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{length:.3f},asetpts=PTS-STARTPTS,"
            f"afade=t=in:d=0.6,afade=t=out:st={fade_out:.3f}:d=2.6,loudnorm=I=-14:TP=-1.5:LRA=11,"
            f"atrim=0:{length:.3f}[a]")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-stream_loop", "-1", "-ss", str(moff), "-i",
           os.path.join(ROOT, music), "-i", silent, "-filter_complex", filt, "-map", "1:v", "-map", "[a]",
           "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", out]
    if subprocess.run(cmd).returncode != 0:
        raise SystemExit("ffmpeg (mux) failed")
    meta = {"frames": n, "seconds": round(length, 2), "music": music, "bytes": os.path.getsize(out), "errors": errs[:4],
            "cover": cover_out if cover_out and os.path.exists(cover_out) else None}
    log("done", json.dumps(meta)[:300])
    return meta


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--scene", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--site", default="http://127.0.0.1:8770")
    ap.add_argument("--dur", type=float, help="cut the scene short (for tests)")
    ap.add_argument("--cover", help="also save the cover still here")
    ap.add_argument("--cover-only", action="store_true", help="only make the cover still (written to --out)")
    a = ap.parse_args()
    if a.dur:
        SCENES.get(a.scene)["dur"] = a.dur
    if a.cover_only:
        render(a.scene, None, a.site, cover_out=a.out, cover_only=True)
    else:
        render(a.scene, a.out, a.site, cover_out=a.cover)
