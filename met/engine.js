/* Gallery engine v2: WebGL2 renderer with per-room lighting, floor reflection, bloom and film grade;
   the Denon wing rooms; hanging; walking, gliding and a free camera for the film. */
(function () {
  'use strict';
  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const G = (window.Gallery = { ready: false, paused: false, film: false, people: true, joy: { x: 0, y: 0 } });
  if (!gl) { document.body.classList.add('nogl'); return; }
  const small = Math.min(innerWidth, innerHeight) < 700;

  /* ---------- matrices ---------- */
  function perspective(fovy, aspect, near, far) { const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]; }
  function mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function view(eye, yaw, pitch) { const cp = Math.cos(pitch), sp = Math.sin(pitch), f = [Math.sin(yaw) * cp, sp, -Math.cos(yaw) * cp], r = [Math.cos(yaw), 0, Math.sin(yaw)];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], d = a => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
    return { m: [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, d(r), d(u), -d(f), 1], f, r, u }; }

  /* ---------- programs ---------- */
  function program(vs, fs) { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aN'); gl.bindAttribLocation(p, 2, 'aUV'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return { p, u }; }
  const NL = 16;
  const scene = program(`#version 300 es
  in vec3 aP; in vec3 aN; in vec2 aUV; uniform mat4 uVP; uniform float uYS; out vec3 vP; out vec3 vN; out vec2 vUV;
  void main(){ vP=aP; vN=aN; vUV=aUV; gl_Position=uVP*vec4(aP.x,aP.y*uYS,aP.z,1.0); }`, `#version 300 es
  precision highp float;
  in vec3 vP; in vec3 vN; in vec2 vUV;
  uniform sampler2D uT; uniform vec3 uCam; uniform vec4 uL[${NL}]; uniform vec3 uLC[${NL}]; uniform int uNL;
  uniform float uEm, uSpec, uAO, uMode, uDim, uOp, uMet; uniform vec3 uAmb;
  uniform sampler2D uD; uniform float uPom; uniform vec3 uTR; uniform vec2 uWH; uniform int uSteps;
  uniform float uInner; uniform vec4 uFogC; uniform vec2 uFogR;
  uniform float uTime; uniform vec4 uFlow, uWater, uTw, uDap;
  uniform float uHDR, uEmK, uUVS, uNS; uniform sampler2D uN; uniform vec4 uRoom; uniform vec2 uRoomY;
  out vec4 o;
  vec3 outC(vec3 lin){ return uHDR>0.5 ? lin : pow(clamp(lin,0.0,1.0),vec3(1.0/2.2)); }
  vec3 perturb(vec3 N, vec3 p, vec2 uv, vec3 m){       // normal map without stored tangents (cotangent frame from derivatives)
    vec3 dp1=dFdx(p), dp2=dFdy(p); vec2 du1=dFdx(uv), du2=dFdy(uv);
    vec3 a=cross(dp2,N), b=cross(N,dp1), T=a*du1.x+b*du2.x, B=a*du1.y+b*du2.y; float k=inversesqrt(max(1e-12,max(dot(T,T),dot(B,B))));
    return normalize(mat3(T*k,B*k,N)*m); }
  float hsh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vnz(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y); }
  float band(float v,float a,float b){ return smoothstep(a-0.03,a+0.03,v)*(1.0-smoothstep(b-0.03,b+0.03,v)); }
  void main(){
    if(uInner>0.5){
      // the paint moves a little: strokes sway, water ripples, lights pulse (uv is mirrored outside the picture)
      vec2 uv=vUV, m=1.0-abs(1.0-mod(vUV,2.0)); float T=uTime;
      float fa=uFlow.x+uFlow.y*band(m.y,uFlow.z,uFlow.w);
      if(fa>0.0){ vec2 q=m*vec2(5.0,5.0); vec2 d=vec2(vnz(q+vec2(T*0.16,T*0.07))-0.5, vnz(q+vec2(31.7-T*0.11,17.3+T*0.13))-0.5)+0.5*vec2(vnz(q*2.3+vec2(-T*0.21,9.1))-0.5, vnz(q*2.3+vec2(4.7,T*0.19))-0.5); uv+=d*fa; }
      if(uWater.z>0.0){ float wm=band(m.y,uWater.x,uWater.y), near=0.35+0.65*clamp((m.y-uWater.x)/max(0.01,uWater.y-uWater.x),0.0,1.0), k=90.0/(0.4+near);
        uv.x+=uWater.z*wm*near*sin(m.y*k+T*1.9+sin(m.x*11.0+T*0.5)*2.2); uv.y+=uWater.z*0.3*wm*near*sin(m.x*37.0+T*1.3+m.y*20.0); }
      vec4 t=texture(uT,uv); if(t.a<0.01) discard;          // a cut-out layer: transparent where nearer or farther things are
      vec3 c=pow(t.rgb,vec3(2.2)); float dist=length(uCam-vP);
      if(uTw.x>0.0){ float l=max(t.r,max(t.g,t.b)), sp=smoothstep(uTw.w,uTw.w+0.22,l)*band(m.y,uTw.y,uTw.z); c*=1.0+uTw.x*sp*sin(T*2.1+vnz(m*13.0)*18.0); }
      if(uDap.z>0.0){ c*=1.0+uDap.z*band(m.y,uDap.x,uDap.y)*(vnz(m*uDap.w+vec2(T*0.23,T*0.17))+0.5*vnz(m*uDap.w*2.1-vec2(T*0.31,T*0.12))-0.75)*1.6; }
      float f=max(smoothstep(uFogR.x,uFogR.y,dist)*uFogC.a, clamp(vN.y,0.0,1.0));
      c=mix(c,pow(uFogC.rgb,vec3(2.2)),f); o=vec4(outC(c*uDim),t.a); return; }
    vec2 uv=vUV; float dd=1.0;
    if(uPom>0.0){
      // march the view ray into the painting through its depth map (1 = nearest, 0 = farthest)
      vec3 V0=normalize(uCam-vP), N0=normalize(vN); float vn=max(dot(V0,N0),0.22);
      vec2 dir=vec2(-dot(V0,uTR)/vn/uWH.x, V0.y/vn/uWH.y);
      float n=float(uSteps), pt=0.0, pd=0.0; vec2 q=uv;
      for(int i=0;i<48;i++){ if(i>uSteps) break;
        float tt=uPom*float(i)/n; q=vUV+dir*tt; float sd=(1.0-textureLod(uD,q,0.0).r)*uPom;
        if(tt>=sd){ float a=pd-pt, b=sd-tt, f=(i==0)?1.0:clamp(a/(a-b),0.0,1.0); q=vUV+dir*mix(pt,tt,f); break; }
        pt=tt; pd=sd; }
      uv=q; dd=textureLod(uD,uv,0.0).r;
      if(uv.x<0.0||uv.x>1.0||uv.y<0.0||uv.y>1.0){ o=vec4(outC(vec3(0.0035,0.0018,0.0009)*uDim),1.0); return; }   // inside of the frame
    }
    vec2 us=uv*uUVS; vec4 t=textureGrad(uT,us,dFdx(vUV)*uUVS,dFdy(vUV)*uUVS); if(uMode>2.5 && t.a<0.5) discard;
    vec3 base=pow(t.rgb,vec3(2.2));
    if(uMode>1.5 && uMode<2.5){ o=vec4(outC(base*uDim*uEmK), t.a*uOp); return; }
    vec3 N=normalize(vN); vec3 V=normalize(uCam-vP); if(dot(N,V)<0.0) N=-N; vec3 Ng=N;
    if(uNS>0.0){ vec3 m=texture(uN,us).xyz*2.0-1.0; m.xy*=uNS; N=perturb(N,vP,us,normalize(m)); }
    vec3 lit=uAmb*(0.62+0.38*N.y); float sp=0.0;
    for(int i=0;i<${NL};i++){ if(i>=uNL) break;
      vec3 d=uL[i].xyz-vP; float dist=length(d); vec3 L=d/dist; float att=clamp(1.0-dist/uL[i].w,0.0,1.0); att*=att;
      float nl=max(dot(N,L),0.0); lit+=uLC[i]*nl*att; sp+=pow(max(dot(N,normalize(L+V)),0.0),48.0)*att*nl; }
    float ao=mix(1.0,0.55+0.45*smoothstep(-0.1,2.2,vP.y),uAO);
    if(uRoom.x<uRoom.y){                                    // light gathers less in corners and where floor meets wall
      float dx=min(vP.x-uRoom.x,uRoom.y-vP.x), dz=min(vP.z-uRoom.z,uRoom.w-vP.z);
      if(Ng.y>0.5) ao*=mix(0.5,1.0,smoothstep(0.0,1.3,min(dx,dz)));
      else if(abs(Ng.y)<0.5){ float dc=abs(Ng.x)>abs(Ng.z)?dz:dx; ao*=mix(0.62,1.0,smoothstep(0.0,1.1,dc))*mix(0.6,1.0,smoothstep(0.0,0.9,vP.y-uRoomY.x))*mix(0.75,1.0,smoothstep(0.0,1.4,uRoomY.y-vP.y)); } }
    vec3 c=base*(lit*ao*(1.0-uEm)+uEm*uEmK)+uSpec*sp*vec3(1.0,0.93,0.8)*ao;
    if(uMet>0.0){                                       // gilding and brass: tinted highlights and a soft room reflection
      vec3 Rr=reflect(-V,N); float e=smoothstep(-0.35,0.95,Rr.y), fres=0.55+0.45*pow(1.0-max(dot(N,V),0.0),3.0);
      vec3 env=mix(vec3(0.012,0.01,0.008),uAmb*0.9+vec3(0.07,0.06,0.045),e*e);
      c=mix(c, base*(lit*ao*0.42+env*fres*ao*1.3)+uSpec*sp*base*3.0*ao, uMet); }
    c*=uDim;
    if(uPom>0.0) c*=mix(0.78,1.04,dd);     // the far reaches of a picture sit in a little shadow
    float a=1.0; if(uMode>0.5 && uMode<1.5){ float fr=pow(1.0-clamp(V.y,0.0,1.0),2.5); a=mix(0.9,0.55,fr); }
    o=vec4(outC(c),a);
  }`);
  const FSQ = `#version 300 es
  out vec2 v; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); v=p; gl_Position=vec4(p*2.0-1.0,0.0,1.0); }`;
  const pBright = program(FSQ, `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D uT; out vec4 o;
  uniform float uHDR;
  void main(){ vec3 c=texture(uT,v).rgb; float l=max(c.r,max(c.g,c.b)); o=vec4(uHDR>0.5 ? c*smoothstep(1.0,2.6,l)*0.5 : c*smoothstep(0.78,1.0,l),1.0); }`);
  const pBlur = program(FSQ, `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D uT; uniform vec2 uD; out vec4 o;
  void main(){ vec3 c=texture(uT,v).rgb*0.227; c+=(texture(uT,v+uD*1.385).rgb+texture(uT,v-uD*1.385).rgb)*0.316; c+=(texture(uT,v+uD*3.231).rgb+texture(uT,v-uD*3.231).rgb)*0.0703; o=vec4(c,1.0); }`);
  const pFinal = program(FSQ, `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D uT; uniform sampler2D uB; uniform float uTime, uBloom, uFade, uHDR, uExp; out vec4 o;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uTime)*43758.5453); }
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
  void main(){
    vec3 c=texture(uT,v).rgb+texture(uB,v).rgb*uBloom;
    if(uHDR>0.5) c=pow(aces(c*uExp),vec3(1.0/2.2));        // filmic: bright skylights roll off instead of clipping
    c=mix(c,c*c*(3.0-2.0*c),0.22);                       // gentle contrast
    float l=dot(c,vec3(0.299,0.587,0.114));
    c*=mix(vec3(0.95,0.98,1.05),vec3(1.05,1.0,0.94),smoothstep(0.1,0.8,l));   // cool shadows, warm lights
    vec2 q=v-0.5; c*=1.0-dot(q,q)*0.75;                  // vignette
    c+=(h(v*vec2(1920.0,1080.0))-0.5)*0.035;             // grain
    o=vec4(c*uFade,1.0);
  }`);

  /* ---------- procedural textures ---------- */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function speckle(c, amt) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const n = (rnd() - 0.5) * amt; p[i] += n; p[i + 1] += n; p[i + 2] += n; } x.putImageData(d, 0, 0); }
  function texFlat(col, amt, veins, nv) { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 256, 256);
    if (veins) { x.lineWidth = 1; for (let i = 0; i < (nv || 9); i++) { x.strokeStyle = `rgba(${veins},${0.05 + rnd() * 0.12})`; x.beginPath(); let px = rnd() * 256, py = rnd() * 256; x.moveTo(px, py);
      for (let k = 0; k < 6; k++) { px += (rnd() - 0.5) * 120; py += (rnd() - 0.3) * 80; x.lineTo(px, py); } x.stroke(); } }
    speckle(c, amt); return c; }
  function texDamask(base, hi, lo) { const S = 256, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, S, S);
    const motif = (cx, cy) => { x.save(); x.translate(cx, cy);
      x.fillStyle = hi; x.beginPath(); x.moveTo(0, -56); x.bezierCurveTo(34, -30, 34, 30, 0, 56); x.bezierCurveTo(-34, 30, -34, -30, 0, -56); x.fill();
      x.fillStyle = base; x.beginPath(); x.ellipse(0, 0, 14, 30, 0, 0, 7); x.fill();
      x.fillStyle = lo; x.beginPath(); x.ellipse(0, 0, 6, 16, 0, 0, 7); x.fill();
      x.fillStyle = hi; [[-30, -44], [30, -44], [-30, 44], [30, 44]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 9, 5, a * b > 0 ? 0.7 : -0.7, 0, 7); x.fill(); });
      x.strokeStyle = lo; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -64); x.bezierCurveTo(44, -34, 44, 34, 0, 64); x.bezierCurveTo(-44, 34, -44, -34, 0, -64); x.stroke(); x.restore(); };
    [[64, 64], [192, 192], [64, 320], [192, -64], [-64, 192], [320, 64]].forEach(p => motif(p[0], p[1])); speckle(c, 10); return c; }
  function texParquet() { const S = 512, c = cv(S, S), x = c.getContext('2d'), colW = 64, pl = 16, tones = ['#8a5a2b', '#7d4f25', '#96652f', '#84562a', '#a06d36', '#75491f'];
    for (let col = 0; col < S / colW; col++) { x.save(); x.beginPath(); x.rect(col * colW, 0, colW, S); x.clip(); x.translate(col * colW + colW / 2, 0); x.rotate((col % 2 ? 1 : -1) * Math.PI / 4);
      for (let i = -60; i < 60; i++) { x.fillStyle = tones[(rnd() * tones.length) | 0]; x.fillRect(-S, i * pl, S * 2, pl - 1); x.fillStyle = 'rgba(40,22,8,0.55)'; x.fillRect(-S, i * pl + pl - 1, S * 2, 1);
        x.strokeStyle = 'rgba(50,28,10,0.12)'; for (let g = 0; g < 3; g++) { const yy = i * pl + 2 + rnd() * (pl - 4); x.beginPath(); x.moveTo(-S, yy); x.lineTo(S, yy + (rnd() - 0.5) * 2); x.stroke(); } }
      x.restore(); x.fillStyle = 'rgba(30,16,6,0.5)'; x.fillRect(col * colW, 0, 1, S); } speckle(c, 10); return c; }
  function texGilt() { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#a9823f'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const a = Math.random(); x.fillStyle = a < 0.5 ? `rgba(255,232,160,${0.05 + Math.random() * 0.08})` : `rgba(90,58,18,${0.04 + Math.random() * 0.07})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3); }
    x.globalAlpha = 0.12; for (let i = 0; i < 40; i++) { x.strokeStyle = Math.random() < 0.5 ? '#fff0c0' : '#6b4a1a'; x.lineWidth = 1; x.beginPath(); const y = Math.random() * 256; x.moveTo(0, y); x.lineTo(256, y + Math.random() * 6 - 3); x.stroke(); } x.globalAlpha = 1; return c; }
  function texGiltDeep() { const c = texGilt(), x = c.getContext('2d'); x.fillStyle = 'rgba(70,44,12,.32)'; x.fillRect(0, 0, 256, 256); return c; }
  // carved acanthus leaves and beads around the top of the frame, drawn as light-and-shade so they read as relief
  function texGiltOrn() { const c = cv(256, 128), x = c.getContext('2d'); x.fillStyle = '#9c7536'; x.fillRect(0, 0, 256, 128);
    const leaf = (cx, flip) => { x.save(); x.translate(cx, 64); x.scale(flip, 1);
      const g = x.createLinearGradient(-40, -50, 40, 50); g.addColorStop(0, '#f6dc96'); g.addColorStop(0.45, '#d4ab5c'); g.addColorStop(1, '#6e4c1c'); x.fillStyle = g;
      x.beginPath(); x.moveTo(-56, 52); x.bezierCurveTo(-60, 0, -20, -40, 4, -58); x.bezierCurveTo(14, -30, 40, -10, 56, 52); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(70,44,12,.75)'; x.lineWidth = 3; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(k * 9, 52); x.quadraticCurveTo(k * 14, 0, k * 6 + 4, -44); x.stroke(); }
      x.strokeStyle = 'rgba(255,240,190,.55)'; x.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(k * 9 + 3, 50); x.quadraticCurveTo(k * 14 + 3, 0, k * 6 + 7, -40); x.stroke(); }
      x.restore(); };
    leaf(64, 1); leaf(192, -1);
    for (let i = 0; i < 8; i++) { const bx = 16 + i * 32; [[6, '#5e3f15'], [5, '#e9c97c'], [2.2, '#fff2c4']].forEach(([r, col], k) => { x.fillStyle = col; x.beginPath(); x.arc(bx - k * 0.8, 120 - k * 0.8, r, 0, 7); x.fill(); x.beginPath(); x.arc(bx - k * 0.8, 8 - k * 0.8, r, 0, 7); x.fill(); }); }
    return c; }
  function texEbony() { const c = cv(256, 64), x = c.getContext('2d'); x.fillStyle = '#0f0c0a'; x.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 256; i += 4) { x.fillStyle = i % 8 ? 'rgba(255,240,220,.06)' : 'rgba(0,0,0,.4)'; x.fillRect(i, 0, 2, 64); } return c; }   // the ripple: fine ridges across the moulding
  function texVelvet() { const c = cv(128, 64), x = c.getContext('2d'); x.fillStyle = '#6a1720'; x.fillRect(0, 0, 128, 64);
    for (let i = -64; i < 128; i += 10) { x.strokeStyle = 'rgba(20,0,4,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); x.strokeStyle = 'rgba(255,170,170,.12)'; x.lineWidth = 2; x.beginPath(); x.moveTo(i + 4, 64); x.lineTo(i + 68, 0); x.stroke(); } return c; }
  function texTufted() { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#3a221b'; x.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 64 + (j % 2) * 32, cy = j * 64 + 32, g = x.createRadialGradient(cx, cy, 2, cx, cy, 40); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.25, 'rgba(0,0,0,.05)'); g.addColorStop(0.7, 'rgba(255,220,200,.08)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = g; x.fillRect(cx - 40, cy - 40, 80, 80);
      x.fillStyle = '#1a0f0c'; x.beginPath(); x.arc(cx, cy, 3.2, 0, 7); x.fill(); }
    speckle(c, 10); return c; }
  function texCeilField() { const c = cv(128, 128), x = c.getContext('2d'); x.fillStyle = '#e3dac6'; x.fillRect(0, 0, 128, 128); speckle(c, 6); return c; }
  function texCofPanel() { const c = cv(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 190); g.addColorStop(0, '#ece4d1'); g.addColorStop(1, '#d6ccb5'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(170,135,70,.75)'; x.lineWidth = 3; x.strokeRect(22, 22, 212, 212);
    // a gilt rosette: two rings of petals around a boss
    x.save(); x.translate(128, 128);
    for (const [n, r0, r1, w, col] of [[16, 30, 62, 9, '#b58a3e'], [12, 16, 40, 8, '#d9b467']]) for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * Math.PI * 2);
      const pg = x.createLinearGradient(0, r0, 0, r1); pg.addColorStop(0, '#f1d690'); pg.addColorStop(1, col); x.fillStyle = pg;
      x.beginPath(); x.moveTo(0, r0); x.quadraticCurveTo(w, (r0 + r1) / 2, 0, r1); x.quadraticCurveTo(-w, (r0 + r1) / 2, 0, r0); x.fill(); x.restore(); }
    const bg = x.createRadialGradient(-4, -4, 1, 0, 0, 15); bg.addColorStop(0, '#fff0bf'); bg.addColorStop(1, '#a37a32'); x.fillStyle = bg; x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fill(); x.restore(); speckle(c, 6); return c; }
  function texShaft() { const c = cv(64, 256), x = c.getContext('2d'), d = x.createImageData(64, 256);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = i / 63, v = j / 255, edge = Math.pow(Math.sin(Math.PI * u), 0.8), fall = Math.pow(1 - v, 1.6) * (0.75 + 0.25 * Math.sin(u * 9.0 + v * 3.0)), k = (j * 64 + i) * 4;
      d.data[k] = 255; d.data[k + 1] = 246; d.data[k + 2] = 226; d.data[k + 3] = Math.round(255 * edge * fall); }
    x.putImageData(d, 0, 0); return c; }
  function texSand(relief) { const c = cv(512, 512), x = c.getContext('2d'); x.fillStyle = '#c2a67c'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { x.fillStyle = Math.random() < 0.5 ? `rgba(240,215,170,${0.04 + Math.random() * 0.08})` : `rgba(90,62,30,${0.03 + Math.random() * 0.07})`; const s = 1 + Math.random() * 5; x.fillRect(Math.random() * 512, Math.random() * 512, s * 2, s); }
    // courses of sandstone blocks
    x.strokeStyle = 'rgba(70,48,22,.5)'; x.lineWidth = 1.5; for (let j = 0; j < 6; j++) { const y = j * 85.3; x.beginPath(); x.moveTo(0, y); x.lineTo(512, y); x.stroke(); for (let i = 0; i < 4; i++) { const bx = i * 128 + (j % 2) * 64 + 8; x.beginPath(); x.moveTo(bx, y); x.lineTo(bx, y + 85.3); x.stroke(); } }
    x.strokeStyle = 'rgba(255,235,200,.25)'; for (let j = 0; j < 6; j++) { x.beginPath(); x.moveTo(0, j * 85.3 + 2); x.lineTo(512, j * 85.3 + 2); x.stroke(); }
    if (relief) { // sunk relief: registers of striding figures and columns of signs, cut with a dark edge and a lit edge
      const cut = f => { x.save(); x.translate(1.5, 1.5); x.strokeStyle = 'rgba(255,238,205,.4)'; x.lineWidth = 1.6; f(); x.restore(); x.strokeStyle = 'rgba(84,58,28,.6)'; x.lineWidth = 1.6; f(); };
      const rnd = (() => { let t = 77; return () => ((t = (t * 16807) % 2147483647) / 2147483647); })();
      for (let reg = 0; reg < 2; reg++) { const by = 60 + reg * 256;
        cut(() => { x.beginPath(); x.moveTo(0, by - 46); x.lineTo(512, by - 46); x.moveTo(0, by + 170); x.lineTo(512, by + 170); x.stroke(); });
        for (let f = 0; f < 4; f++) { const fx = 50 + f * 128, dir = f % 2 ? -1 : 1;
          cut(() => { x.beginPath(); x.arc(fx, by, 11, 0, 7); x.stroke(); x.beginPath(); x.moveTo(fx - 9, by - 8); x.lineTo(fx - 4 * dir, by - 30); x.lineTo(fx + 9, by - 8); x.stroke();      // head and crown
            x.beginPath(); x.moveTo(fx - 20, by + 16); x.lineTo(fx + 20, by + 16); x.lineTo(fx + 9, by + 74); x.lineTo(fx - 9, by + 74); x.closePath(); x.stroke();                                       // shoulders and torso
            x.beginPath(); x.moveTo(fx - 12, by + 74); x.lineTo(fx - 18, by + 112); x.lineTo(fx + 16, by + 112); x.lineTo(fx + 12, by + 74); x.stroke();                                                // kilt
            x.beginPath(); x.moveTo(fx - 8, by + 112); x.lineTo(fx - 14 * dir - 6, by + 166); x.moveTo(fx + 8, by + 112); x.lineTo(fx + 14 * dir + 6, by + 166); x.stroke();                             // legs, striding
            x.beginPath(); x.moveTo(fx + 18 * dir, by + 22); x.lineTo(fx + 40 * dir, by + 44); x.lineTo(fx + 46 * dir, by + 30); x.stroke(); x.beginPath(); x.arc(fx + 50 * dir, by + 26, 6, 0, 7); x.stroke(); }); // arm and offering
          for (let g = 0; g < 5; g++) { const gx = fx + 64 * 0 + 58, gy = by - 30 + g * 38, k = Math.floor(rnd() * 5);
            cut(() => { x.beginPath(); if (k === 0) x.arc(gx, gy, 7, 0, 7); else if (k === 1) { x.moveTo(gx - 8, gy + 7); x.lineTo(gx, gy - 8); x.lineTo(gx + 8, gy + 7); x.closePath(); } else if (k === 2) { x.rect(gx - 8, gy - 5, 16, 10); }
              else if (k === 3) { x.moveTo(gx - 9, gy); x.quadraticCurveTo(gx, gy - 12, gx + 9, gy); x.quadraticCurveTo(gx, gy + 12, gx - 9, gy); } else { x.moveTo(gx - 8, gy - 6); x.lineTo(gx + 8, gy - 6); x.moveTo(gx, gy - 6); x.lineTo(gx, gy + 8); } x.stroke(); }); } } } }
    speckle(c, 9); return c; }
  function texSandCol() { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#bfa276'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) { const g = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, 'rgba(70,48,22,.28)'); g.addColorStop(0.5, 'rgba(255,235,200,.14)'); g.addColorStop(1, 'rgba(70,48,22,.28)'); x.fillStyle = g; x.fillRect(i * 16, 0, 16, 256); }
    speckle(c, 9); return c; }
  function texParkGlass() { const c = cv(256, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#b9cfe2'); g.addColorStop(0.55, '#dfe8ec'); g.addColorStop(0.7, '#cfd6cc'); g.addColorStop(1, '#a9b3a0'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
    const rnd = (() => { let t = 911; return () => ((t = (t * 16807) % 2147483647) / 2147483647); })();
    for (let i = 0; i < 40; i++) { const tx = rnd() * 256, r = 14 + rnd() * 26, ty = 350 + rnd() * 60; x.fillStyle = `rgba(${92 + rnd() * 30},${104 + rnd() * 30},${84 + rnd() * 20},.3)`; x.beginPath(); x.ellipse(tx, ty, r, r * 0.9, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(70,64,56,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(tx, ty + r * 0.6); x.lineTo(tx, 470); x.stroke(); }
    x.fillStyle = 'rgba(150,158,140,.6)'; x.fillRect(0, 440, 256, 72);
    x.fillStyle = 'rgba(70,76,80,.8)'; for (let j = 1; j < 4; j++) x.fillRect(0, j * 128 - 2, 256, 4); x.fillRect(126, 0, 4, 512); return c; }
  function texNile() { const c = cv(256, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, '#1d2a30'); g.addColorStop(1, '#0f171b'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(190,215,225,.1)'; for (let i = 0; i < 40; i++) { const y = Math.random() * 256, x0 = Math.random() * 200; x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + 30, y - 3, x0 + 60, y); x.stroke(); } return c; }
  function texFoliage() { const c = cv(128, 128), x = c.getContext('2d'); x.fillStyle = '#35502c'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 260; i++) { const k = Math.random(); x.fillStyle = k < 0.3 ? `rgba(${50 + Math.random() * 40},${90 + Math.random() * 50},${44 + Math.random() * 30},.85)` : k < 0.62 ? 'rgba(240,232,220,.95)' : k < 0.84 ? 'rgba(222,140,165,.95)' : 'rgba(200,70,90,.9)'; x.beginPath(); x.ellipse(Math.random() * 128, Math.random() * 128, 3 + Math.random() * 6, 2 + Math.random() * 4, Math.random() * 3, 0, 7); x.fill(); } return c; }
  function texGold() { const c = cv(128, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128);
    ['#7a5a22', '#d9bd6f', '#a8873c', '#f0dc98', '#8f6f2c', '#c9a85a', '#6f5120'].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col)); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(70,45,10,.35)'; x.beginPath(); x.arc(i * 8 + 4, 40, 2.4, 0, 7); x.arc(i * 8 + 4, 92, 2, 0, 7); x.fill(); x.fillStyle = 'rgba(255,240,190,.4)'; x.beginPath(); x.arc(i * 8 + 3.2, 39, 1, 0, 7); x.fill(); }
    speckle(c, 14); return c; }
  function texSky() { const c = cv(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 180); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#eef2f4'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#4f4a42'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 256); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); } return c; }
  function texCoffer() { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#d9cfb9'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#b3945a'; x.lineWidth = 8; x.strokeRect(8, 8, 240, 240); x.strokeStyle = '#f1e9d6'; x.lineWidth = 3; x.strokeRect(22, 22, 212, 212); x.strokeStyle = '#9d8048'; x.lineWidth = 2; x.strokeRect(34, 34, 188, 188);
    const g = x.createRadialGradient(128, 128, 4, 128, 128, 44); g.addColorStop(0, '#f0dc98'); g.addColorStop(0.6, '#b3945a'); g.addColorStop(1, 'rgba(179,148,90,0)'); x.fillStyle = g;
    for (let i = 0; i < 8; i++) { x.save(); x.translate(128, 128); x.rotate(i * Math.PI / 4); x.beginPath(); x.ellipse(0, -22, 9, 22, 0, 0, 7); x.fill(); x.restore(); } speckle(c, 8); return c; }
  function texCove() { const c = cv(256, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#cfc3aa'); g.addColorStop(1, '#e4dbc7'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
    x.strokeStyle = '#b3945a'; x.lineWidth = 5; x.strokeRect(10, 12, 236, 104); x.lineWidth = 2; x.strokeStyle = '#9d8048'; x.strokeRect(20, 22, 216, 84);
    x.fillStyle = '#b89a5c'; x.beginPath(); x.ellipse(128, 64, 44, 24, 0, 0, 7); x.fill(); x.fillStyle = '#d9cfb9'; x.beginPath(); x.ellipse(128, 64, 34, 16, 0, 0, 7); x.fill();
    x.fillStyle = '#b3945a'; [[52, 64], [204, 64]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 10, 0, 7); x.fill(); }); speckle(c, 8); return c; }
  function texPainted() { const c = cv(512, 512), x = c.getContext('2d'), g = x.createRadialGradient(256, 256, 30, 256, 256, 330); g.addColorStop(0, '#e9e2cf'); g.addColorStop(0.5, '#a9bccb'); g.addColorStop(1, '#5d7896'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,248,235,${0.05 + rnd() * 0.12})`; x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, 20 + rnd() * 60, 8 + rnd() * 20, rnd() * 3, 0, 7); x.fill(); }
    x.strokeStyle = '#b3945a'; x.lineWidth = 22; x.strokeRect(11, 11, 490, 490); x.strokeStyle = '#f0dc98'; x.lineWidth = 4; x.strokeRect(30, 30, 452, 452); x.beginPath(); x.ellipse(256, 256, 200, 200, 0, 0, 7); x.stroke(); return c; }
  function texSoft(col, pad) { const c = cv(128, 128), x = c.getContext('2d'); x.shadowColor = col; x.shadowBlur = pad; x.shadowOffsetX = 300; x.fillStyle = col; x.fillRect(pad * 1.4 - 300, pad * 1.4, 128 - pad * 2.8, 128 - pad * 2.8); return c; }
  function texDot() { const c = cv(32, 32), x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,244,220,1)'); g.addColorStop(1, 'rgba(255,244,220,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; }
  function texPeople() { const c = cv(512, 320), x = c.getContext('2d');
    const coats = ['#23262d', '#3a2f2a', '#2d3a44', '#4a2a2e', '#2c3327', '#3b3944', '#55504a', '#1f2a3a'], skin = ['#c9a384', '#8b6248', '#e0bfa2', '#a97c5c'];
    for (let i = 0; i < 8; i++) { const ox = i * 64 + 32, coat = coats[i], long = i % 3 === 0, bag = i % 4 === 1; x.save(); x.translate(ox, 0);
      x.fillStyle = '#1b1b1f'; x.beginPath(); x.moveTo(-15, 190); x.lineTo(15, 190); x.lineTo(13, 310); x.lineTo(3, 310); x.lineTo(0, 215); x.lineTo(-3, 310); x.lineTo(-13, 310); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(-9, 312, 8, 5, 0, 0, 7); x.ellipse(9, 312, 8, 5, 0, 0, 7); x.fill();
      x.fillStyle = coat; x.beginPath(); x.moveTo(-22, 82); x.quadraticCurveTo(-22, 62, 0, 60); x.quadraticCurveTo(22, 62, 22, 82); x.lineTo(long ? 20 : 17, long ? 236 : 198); x.quadraticCurveTo(0, long ? 242 : 204, long ? -20 : -17, long ? 236 : 198); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(-22, 78); x.quadraticCurveTo(-30, 120, -26, 172); x.lineTo(-17, 172); x.lineTo(-14, 84); x.fill(); x.beginPath(); x.moveTo(22, 78); x.quadraticCurveTo(30, 120, 26, 172); x.lineTo(17, 172); x.lineTo(14, 84); x.fill();
      x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(-2, 64, 4, 130);
      x.fillStyle = skin[i % 4]; x.fillRect(-4, 50, 8, 12); x.beginPath(); x.ellipse(0, 36, 12, 15, 0, 0, 7); x.fill();
      x.fillStyle = ['#2a1d14', '#111', '#6b5a48', '#8a8480'][i % 4]; x.beginPath(); x.ellipse(0, 31, 13.5, 14, 0, Math.PI * 0.95, Math.PI * 0.05); x.fill(); if (i % 2) { x.beginPath(); x.ellipse(0, 40, 14, 20, 0, 0, 7); x.fill(); }
      if (bag) { x.fillStyle = '#5a4634'; x.fillRect(16, 150, 16, 22); x.strokeStyle = '#5a4634'; x.lineWidth = 2; x.beginPath(); x.moveTo(-14, 72); x.lineTo(22, 152); x.stroke(); }
      x.restore(); } return c; }
  function texMosaic() { const S = 512, c = cv(S, S), x = c.getContext('2d');
    for (let y = 0; y < S; y += 4) for (let i = 0; i < S; i += 4) { const g = 150 + rnd() * 70; x.fillStyle = `rgb(${g + 40 | 0},${g + 10 | 0},${g * 0.45 | 0})`; x.fillRect(i, y, 4, 4); }
    const med = (cx, cy, r) => { x.save(); x.translate(cx, cy); x.strokeStyle = '#7a1f1c'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();
      x.fillStyle = '#1f3c6e'; x.beginPath(); x.arc(0, 0, r - 8, 0, 7); x.fill(); x.fillStyle = '#d9c27a';
      for (let k = 0; k < 8; k++) { x.save(); x.rotate(k * Math.PI / 4); x.beginPath(); x.ellipse(0, -r * 0.45, r * 0.12, r * 0.38, 0, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = '#7a1f1c'; x.beginPath(); x.arc(0, 0, r * 0.16, 0, 7); x.fill(); x.restore(); };
    med(128, 128, 84); med(384, 384, 84); x.strokeStyle = '#1f3c6e'; x.lineWidth = 6; x.strokeRect(3, 3, S - 6, S - 6); x.strokeStyle = '#7a1f1c'; x.lineWidth = 3; x.strokeRect(14, 14, S - 28, S - 28);
    x.strokeStyle = 'rgba(40,24,8,.35)'; x.lineWidth = 1; for (let i = 0; i < S; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.moveTo(0, i); x.lineTo(S, i); x.stroke(); } return c; }
  function texAshlar() { const c = cv(512, 512), x = c.getContext('2d'); x.fillStyle = '#cfc2a8'; x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const bx = k * 128 + (r % 2 ? 64 : 0), t = rnd() * 18 - 9; x.fillStyle = `rgb(${207 + t | 0},${194 + t | 0},${168 + t | 0})`; x.fillRect(bx + 2, r * 64 + 2, 124, 60); }
    x.strokeStyle = 'rgba(120,104,80,.55)'; x.lineWidth = 2; for (let r = 0; r <= 8; r++) { x.beginPath(); x.moveTo(0, r * 64); x.lineTo(512, r * 64); x.stroke(); }
    for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) { const bx = k * 128 + (r % 2 ? 64 : 0); x.beginPath(); x.moveTo(bx, r * 64); x.lineTo(bx, r * 64 + 64); x.stroke(); }
    speckle(c, 14); return c; }
  function texVault() { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#cfc8b4'; x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#b3ad9a'; x.fillRect(14, 14, 228, 228); x.fillStyle = '#8f9a8c'; x.fillRect(24, 24, 208, 208); x.strokeStyle = '#e4dcc6'; x.lineWidth = 5; x.strokeRect(24, 24, 208, 208);
    x.translate(128, 128); for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.fillStyle = i % 2 ? '#e9e2cd' : '#dcd4bc'; x.beginPath(); x.ellipse(0, -46, 20, 44, 0, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(90,84,66,0.5)'; x.lineWidth = 2; x.stroke(); }
    x.fillStyle = '#c9b06a'; x.beginPath(); x.arc(0, 0, 18, 0, 6.3); x.fill(); x.fillStyle = '#efe6cc'; x.beginPath(); x.arc(0, 0, 9, 0, 6.3); x.fill(); return c; }
  function texGalVault() { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#6e3f2c'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#c9a45a'; x.lineWidth = 6; x.strokeRect(8, 8, 240, 240); x.strokeStyle = '#2e3a4c'; x.lineWidth = 3; x.strokeRect(18, 18, 220, 220);
    x.fillStyle = '#7d4a33'; x.fillRect(22, 22, 212, 212); x.translate(128, 128);
    for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.fillStyle = '#c9a45a'; x.beginPath(); x.moveTo(0, -18); x.quadraticCurveTo(26, -60, 0, -96); x.quadraticCurveTo(-26, -60, 0, -18); x.fill();
      x.fillStyle = '#2f4a5e'; x.beginPath(); x.arc(0, -70, 9, 0, 6.3); x.fill(); x.fillStyle = '#d9b86a'; x.fillRect(-60, -98, 120, 4); }
    x.rotate(Math.PI / 4); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.fillStyle = 'rgba(201,164,90,0.75)'; x.beginPath(); x.ellipse(0, -56, 7, 22, 0, 0, 6.3); x.fill(); }
    x.fillStyle = '#c9a45a'; x.beginPath(); x.arc(0, 0, 16, 0, 6.3); x.fill(); x.fillStyle = '#8a2a24'; x.beginPath(); x.arc(0, 0, 8, 0, 6.3); x.fill(); return c; }
  const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  function clockFace(x, R, o) { x.save(); x.translate(o.cx, o.cy);
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, l = i % 5 ? 0.035 : 0.07; x.strokeStyle = o.ink; x.lineWidth = R * (i % 5 ? 0.008 : 0.018); x.beginPath(); x.moveTo(Math.sin(a) * R * (0.985 - l), -Math.cos(a) * R * (0.985 - l)); x.lineTo(Math.sin(a) * R * 0.985, -Math.cos(a) * R * 0.985); x.stroke(); }
    x.fillStyle = o.ink; x.font = `600 ${R * 0.19}px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    ROMAN.forEach((t, i) => { const a = i / 12 * 6.2832; x.save(); x.rotate(a); x.translate(0, -R * 0.76); x.fillText(t, 0, 0); x.restore(); });
    const hand = (a, len, wd) => { x.save(); x.rotate(a); x.fillStyle = o.hand; x.beginPath(); x.moveTo(-wd, R * 0.14); x.lineTo(-wd * 0.55, -len * 0.62); x.lineTo(-wd * 1.5, -len * 0.7); x.lineTo(0, -len); x.lineTo(wd * 1.5, -len * 0.7); x.lineTo(wd * 0.55, -len * 0.62); x.lineTo(wd, R * 0.14); x.closePath(); x.fill(); x.restore(); };
    hand(10 / 12 * 6.2832 + 0.09, R * 0.5, R * 0.035); hand(2 / 12 * 6.2832, R * 0.8, R * 0.024); x.fillStyle = o.hand; x.beginPath(); x.arc(0, 0, R * 0.06, 0, 6.3); x.fill(); x.restore(); }
  function texClockGold() { const S = 1024, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = '#c9bfa9'; x.fillRect(0, 0, S, S); const g = x.createRadialGradient(S / 2, S / 2, 200, S / 2, S / 2, 520);
    g.addColorStop(0, '#f1d58a'); g.addColorStop(0.6, '#c89a3a'); g.addColorStop(1, '#8a6420'); x.fillStyle = g; x.beginPath(); x.arc(S / 2, S / 2, 500, 0, 6.3); x.fill();
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; x.fillStyle = i % 2 ? '#f6e3a4' : '#a67c28'; x.beginPath(); x.ellipse(S / 2 + Math.sin(a) * 448, S / 2 - Math.cos(a) * 448, 34, 46, a, 0, 6.3); x.fill(); }
    x.fillStyle = '#5a3f14'; x.beginPath(); x.arc(S / 2, S / 2, 400, 0, 6.3); x.fill(); x.fillStyle = '#e9c66a'; x.beginPath(); x.arc(S / 2, S / 2, 384, 0, 6.3); x.fill();
    const f = x.createRadialGradient(S / 2, S / 2 - 80, 40, S / 2, S / 2, 370); f.addColorStop(0, '#fffdf4'); f.addColorStop(1, '#e6dfcb'); x.fillStyle = f; x.beginPath(); x.arc(S / 2, S / 2, 362, 0, 6.3); x.fill();
    clockFace(x, 362, { cx: S / 2, cy: S / 2, ink: '#1c1814', hand: '#2a2118' }); return c; }
  function texClockWin() { const S = 1024, c = cv(S, S), x = c.getContext('2d'), R = 490; x.fillStyle = '#1c1d21'; x.fillRect(0, 0, S, S);
    x.save(); x.beginPath(); x.arc(S / 2, S / 2, R, 0, 6.3); x.clip();
    const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#7fa6d6'); g.addColorStop(0.5, '#c9dcec'); g.addColorStop(0.68, '#f1dfba'); g.addColorStop(1, '#cfc6b2'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    const rnd = (() => { let t = 811; return () => ((t = (t * 16807) % 2147483647) / 2147483647); })();
    // Montmartre on the horizon, with the domes of the Sacré-Cœur
    x.fillStyle = '#8496b2'; x.beginPath(); x.moveTo(0, 700); x.quadraticCurveTo(560, 590, 1024, 690); x.lineTo(1024, 1024); x.lineTo(0, 1024); x.fill();
    x.fillStyle = '#b9c6d8'; [[560, 612, 20, 40], [530, 628, 11, 24], [590, 628, 11, 24]].forEach(([dx, dy, w, h]) => { x.fillRect(dx - w, dy, w * 2, 44); x.beginPath(); x.ellipse(dx, dy, w, h, 0, Math.PI, 0); x.fill(); }); x.fillRect(612, 600, 12, 70);
    // roofs of Paris, nearer and darker toward the bottom
    for (let row = 0; row < 7; row++) { const y = 690 + row * 46, sh = 118 - row * 13; x.fillStyle = `rgb(${sh + 10},${sh + 16},${sh + 28})`; let px = -20; while (px < 1040) { const w = 30 + rnd() * 70, h = 26 + rnd() * 40 + row * 6; x.fillRect(px, y - h, w, h + 60);
        if (rnd() < 0.5) { x.beginPath(); x.moveTo(px, y - h); x.lineTo(px + w / 2, y - h - 14 - rnd() * 14); x.lineTo(px + w, y - h); x.fill(); } if (rnd() < 0.3) x.fillRect(px + w * 0.3, y - h - 16, 6, 16); px += w + 2; } }
    x.fillStyle = 'rgba(255,240,214,0.10)'; x.fillRect(0, 560, S, 480); x.restore();
    // glazing bars and the iron of the clock
    x.strokeStyle = '#15161a'; x.lineWidth = 7; for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 6.2832; x.beginPath(); x.moveTo(S / 2 + Math.sin(a) * R * 0.3, S / 2 - Math.cos(a) * R * 0.3); x.lineTo(S / 2 + Math.sin(a) * R, S / 2 - Math.cos(a) * R); x.stroke(); }
    [[R - 9, 20], [R * 0.86, 9], [R * 0.6, 9], [R * 0.3, 10]].forEach(([rr, lw]) => { x.lineWidth = lw; x.beginPath(); x.arc(S / 2, S / 2, rr, 0, 6.3); x.stroke(); });
    clockFace(x, R * 0.955, { cx: S / 2, cy: S / 2, ink: '#121316', hand: '#0e0f12' }); return c; }
  function texWindow() { const c = cv(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 170, 10, 128, 170, 200); g.addColorStop(0, '#f4ecdc'); g.addColorStop(1, '#bdb6a7'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#6c665c'; x.lineWidth = 5; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 256); x.stroke(); } for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); } return c; }
  function texStatue() { const c = cv(256, 2), x = c.getContext('2d');
    const row = (y, a, b) => { const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, y, 256, 1); };
    row(0, '#5d574d', '#f1ebe0'); row(1, '#3f3d3a', '#a9a59d'); return c; }
  function texPlacard(w) { const c = cv(384, 240), x = c.getContext('2d'); x.fillStyle = '#f2ede2'; x.fillRect(0, 0, 384, 240); x.fillStyle = '#1c1916'; x.textBaseline = 'top';
    x.font = '600 22px Georgia, serif'; x.fillText(w.artist, 20, 18); x.font = 'italic 24px Georgia, serif'; let y = wrap(x, w.orig, 20, 54, 344, 28, 3);
    x.font = '17px Georgia, serif'; x.fillStyle = '#4a443c'; y = Math.max(y + 10, 150); x.fillText(w.date, 20, y); x.fillText(w.medium, 20, y + 24); x.fillText(`${Math.round(w.h * 100)} × ${Math.round(w.w * 100)} cm`, 20, y + 48); return c; }
  function wrap(x, text, px, py, maxW, lh, maxL) { let line = '', n = 1; text.split(' ').forEach(wd => { const t = line ? line + ' ' + wd : wd;
    if (x.measureText(t).width > maxW && line && n < maxL) { x.fillText(line, px, py); py += lh; n++; line = wd; } else line = t; }); x.fillText(line, px, py); return py + lh; }

  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  function upload(t, src) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); }
  function mkTex(src, repeat) { const t = gl.createTexture(); upload(t, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; }
  function fit(img, max) { const s = Math.min(1, max / Math.max(img.width, img.height)); if (s === 1 && !(img instanceof HTMLCanvasElement)) return img;
    const c = cv(Math.round(img.width * s), Math.round(img.height * s)), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c; }

  /* ---------- materials and batches ---------- */
  const mats = {}, raw = {}; let cur = 'greathall';
  function mat(name, src, o) { mats[name] = Object.assign({ tex: mkTex(src, !(o && o.clamp)), em: 0, spec: 0, ao: 0, kind: 'opaque', op: 1 }, o || {}); }
  function B(m) { const k = cur + '|' + m; return raw[k] || (raw[k] = []); }
  function quad(m, a, b, c, d, n, uv) { const A = B(m), v = (p, i) => A.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[i], uv[i + 1]); v(a, 0); v(b, 2); v(c, 4); v(a, 0); v(c, 4); v(d, 6); }
  // ---- modelled details: smooth-shaded triangles, swept mouldings and turned (lathe) parts ----
  function tri3(m, a, b, c) { const A = B(m); for (const v of [a, b, c]) A.push(v.p[0], v.p[1], v.p[2], v.n[0], v.n[1], v.n[2], v.u, v.v); }
  // per-segment end normals of a 2D profile; neighbouring segments are smoothed unless they meet at a crease
  function profN(P, sg) { const seg = []; for (let i = 0; i < P.length - 1; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy) || 1; seg.push([-dy / l * sg, dx / l * sg]); }
    const sm = (s, t) => { if (!t || s[0] * t[0] + s[1] * t[1] < 0.55) return s; const a = [s[0] + t[0], s[1] + t[1]], l = Math.hypot(a[0], a[1]); return [a[0] / l, a[1] / l]; };
    return seg.map((s, i) => [sm(s, seg[i - 1]), sm(s, seg[i + 1])]); }
  const arcPts = (P, cx, cy, rx, ry, a0, a1, n) => { for (let i = 0; i <= n; i++) { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; P.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return P; };
  // sweep a moulding profile [outward offset, height] around a rectangle (mitred corners).
  // O = origin, U/V = the rectangle's axes, Nn = the direction the profile rises in; kinds(i) -> {m, rep} per profile segment
  function sweepRect(O, U, V, Nn, a0, a1, b0, b1, P, kinds, open) {   // open: no bottom side, the sides stop square at b0
    const ob = open ? 0 : -1, NS = profN(P, 1), cs = [[a0, b0, -1, ob], [a1, b0, 1, ob], [a1, b1, 1, 1], [a0, b1, -1, 1]], L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const at = (a, b, d) => [O[0] + U[0] * a + V[0] * b + Nn[0] * d, O[1] + U[1] * a + V[1] * b + Nn[1] * d, O[2] + U[2] * a + V[2] * b + Nn[2] * d];
    for (let s = open ? 1 : 0; s < 4; s++) { const A = cs[s], Bc = cs[(s + 1) % 4], od = [[0, -1], [1, 0], [0, 1], [-1, 0]][s], W = [U[0] * od[0] + V[0] * od[1], U[1] * od[0] + V[1] * od[1], U[2] * od[0] + V[2] * od[1]];
      for (let i = 0; i < P.length - 1; i++) { const k = kinds(i), V2 = (C, j, nn) => { const o = P[j][0], a = C[0] + C[2] * o, b = C[1] + C[3] * o, along = (s % 2 ? b - b0 : a - a0);
          return { p: at(a, b, P[j][1]), n: [W[0] * nn[0] + Nn[0] * nn[1], W[1] * nn[0] + Nn[1] * nn[1], W[2] * nn[0] + Nn[2] * nn[1]], u: along / (k.rep || 0.5), v: k.bi ? (L[j] - L[k.bi[0]]) / (L[k.bi[1]] - L[k.bi[0]]) : L[j] * 4 }; };
        const p0 = V2(A, i, NS[i][0]), p1 = V2(A, i + 1, NS[i][1]), q0 = V2(Bc, i, NS[i][0]), q1 = V2(Bc, i + 1, NS[i][1]); tri3(k.m, p0, q0, q1); tri3(k.m, p0, q1, p1); } } }
  // a turned part: profile [radius, height] from the bottom up
  function lathe(m, cx, y0, cz, P, segs, rep) { const NS = profN(P.map(([r, y]) => [y, r]), 1).map(e => e.map(n => [n[1], n[0]])), L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    for (let j = 0; j < segs; j++) { const t0 = j / segs * Math.PI * 2, t1 = (j + 1) / segs * Math.PI * 2;
      for (let i = 0; i < P.length - 1; i++) { const V2 = (t, k, nn) => ({ p: [cx + Math.cos(t) * P[k][0], y0 + P[k][1], cz + Math.sin(t) * P[k][0]], n: [Math.cos(t) * nn[0], nn[1], Math.sin(t) * nn[0]], u: t / Math.PI * (rep || 1), v: L[k] * 3 });
        const a = V2(t0, i, NS[i][0]), b = V2(t0, i + 1, NS[i][1]), c = V2(t1, i, NS[i][0]), d = V2(t1, i + 1, NS[i][1]); tri3(m, a, c, d); tri3(m, a, d, b); } } }
  // a round tube along a path (rope, rails)
  function tube(m, pts, r, segs) { const rings = pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], T = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], tl = Math.hypot(...T);
      T[0] /= tl; T[1] /= tl; T[2] /= tl; let A = [T[1] * 0 - T[2] * 1, T[2] * 0 - T[0] * 0, T[0] * 1 - T[1] * 0]; if (Math.hypot(...A) < 0.1) A = [1, 0, 0]; const al = Math.hypot(...A); A = A.map(v => v / al);
      const Bv = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]];
      return Array.from({ length: segs + 1 }, (_, j) => { const t = j / segs * Math.PI * 2, n = [A[0] * Math.cos(t) + Bv[0] * Math.sin(t), A[1] * Math.cos(t) + Bv[1] * Math.sin(t), A[2] * Math.cos(t) + Bv[2] * Math.sin(t)];
        return { p: [p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n, u: i * 0.25, v: j / segs }; }); });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < segs; j++) { tri3(m, rings[i][j], rings[i + 1][j], rings[i + 1][j + 1]); tri3(m, rings[i][j], rings[i + 1][j + 1], rings[i][j + 1]); } }
  // the profile of a carved gilt frame: sight edge, bead, deep cove, an ornamented torus and an outer ogee down to the wall
  function giltProfile(fw, base) { const H = 0.055 + fw * 0.4, Y = g => base + g * H, P = [[-0.012, base + 0.003], [-0.012, Y(0.12)]];
    arcPts(P, fw * 0.035, Y(0.12), fw * 0.047, H * 0.12, 180, 0, 6); P.push([fw * 0.1, Y(0.12)]);
    arcPts(P, fw * 0.1, Y(0.8), fw * 0.44, H * 0.68, 270, 360, 8); P.push([fw * 0.56, Y(0.84)]);
    const t0 = P.length - 1; arcPts(P, fw * 0.72, Y(0.84), fw * 0.16, H * 0.16, 180, 0, 9); const t1 = P.length - 1;
    arcPts(P, fw * 0.88, Y(0.6), fw * 0.08, H * 0.24, 90, 0, 4); arcPts(P, fw * 1.0, Y(0.6), fw * 0.04, H * 0.24, 180, 270, 3); P.push([fw * 1.0, 0.004]);
    return { P, orn: [t0, t1] }; }
  // a black Dutch frame: gilt sight edge, a stepped flat with ripple mouldings, and a raised ogee
  function ebonyProfile(fw, base) { const H = 0.035 + fw * 0.18, Y = g => base + g * H, P = [[-0.012, base + 0.003], [-0.012, Y(0.18)], [fw * 0.02, Y(0.3)], [fw * 0.05, Y(0.3)]];
    const g1 = P.length - 1; P.push([fw * 0.06, Y(0.45)], [fw * 0.3, Y(0.62)]); arcPts(P, fw * 0.42, Y(0.62), fw * 0.12, H * 0.32, 180, 90, 4); arcPts(P, fw * 0.42, Y(1.24), fw * 0.18, H * 0.3, 270, 360, 4);
    P.push([fw * 0.66, Y(1.0)], [fw * 0.92, Y(0.86)]); arcPts(P, fw * 0.92, Y(0.5), fw * 0.08, H * 0.36, 90, 0, 4); P.push([fw * 1.0, 0.004]);
    return { P, gilt: [0, g1] }; }
  function giltFrame(at, R, N, hw, y0, y1, fw, base, style) { const O = at(0, 0, 0), U = R, V = [0, 1, 0];
    if (style === 'ebony') { const { P, gilt } = ebonyProfile(fw, base); sweepRect(O, U, V, N, -hw, hw, y0, y1, P, i => i < gilt[1] ? { m: 'gilt' } : { m: 'ebony', rep: 0.05 }); return; }
    const { P, orn } = giltProfile(fw, base);
    sweepRect(O, U, V, N, -hw, hw, y0, y1, P, i => i >= orn[0] && i < orn[1] ? { m: 'giltOrn', rep: Math.max(0.07, fw * 0.32), bi: orn } : { m: i > orn[1] ? 'giltDeep' : 'gilt' });
  }
  // a straight moulding along a wall: profile [out from the wall, up] listed from the bottom up; caps close the ends
  const doorK = d => Math.min(1.9, Math.max(1, d.h / 3.4));   // grander doors get bolder mouldings
  function run(O, T, Nn, Up, len, P, kinds, caps) { const NS = profN(P, -1), L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const at = (s, o, h) => [O[0] + T[0] * s + Nn[0] * o + Up[0] * h, O[1] + T[1] * s + Nn[1] * o + Up[1] * h, O[2] + T[2] * s + Nn[2] * o + Up[2] * h];
    for (let i = 0; i < P.length - 1; i++) { const k = kinds(i), V2 = (s, j, nn) => ({ p: at(s, P[j][0], P[j][1]), n: [Nn[0] * nn[0] + Up[0] * nn[1], Nn[1] * nn[0] + Up[1] * nn[1], Nn[2] * nn[0] + Up[2] * nn[1]], u: s / (k.rep || 0.5), v: k.bi ? (L[j] - L[k.bi[0]]) / (L[k.bi[1]] - L[k.bi[0]]) : L[j] * 4 });
      const a0 = V2(0, i, NS[i][0]), a1 = V2(0, i + 1, NS[i][1]), b0 = V2(len, i, NS[i][0]), b1 = V2(len, i + 1, NS[i][1]); tri3(k.m, a0, b0, b1); tri3(k.m, a0, b1, a1); }
    (caps || []).forEach(end => { const s = end ? len : 0, sg = end ? 1 : -1, n = [T[0] * sg, T[1] * sg, T[2] * sg], c = { p: at(s, 0, (P[0][1] + P[P.length - 1][1]) / 2), n, u: 0, v: 0 }, m = kinds(0).m;
      const ring = [[0, P[0][1]], ...P, [0, P[P.length - 1][1]]];
      for (let j = 0; j < ring.length - 1; j++) { const p = { p: at(s, ring[j][0], ring[j][1]), n, u: ring[j][0] * 3, v: ring[j][1] * 3 }, q = { p: at(s, ring[j + 1][0], ring[j + 1][1]), n, u: ring[j + 1][0] * 3, v: ring[j + 1][1] * 3 }; tri3(m, c, p, q); } }); }
  // classical profiles (metres)
  const DADO = (() => { const P = [[0, 0], [0.045, 0.012], [0.05, 0.03]]; arcPts(P, 0.05, 0.06, 0.035, 0.03, -90, 90, 6); P.push([0.045, 0.1], [0.02, 0.11], [0, 0.112]); return P; })();
  const CROWN = (() => { const P = [[0, 0], [0.025, 0.012], [0.025, 0.04]]; arcPts(P, 0.025, 0.06, 0.022, 0.02, -90, 90, 5); const g0 = P.length - 1;
    P.push([0.05, 0.1], [0.06, 0.13]); arcPts(P, 0.06, 0.3, 0.17, 0.17, 270, 360, 7); const g1 = P.length - 1; P.push([0.25, 0.32], [0.27, 0.33], [0.27, 0.37], [0.25, 0.375], [0, 0.375]); P.g = [g0, g1]; return P; })();
  const ARCHI = (() => { const P = [[-0.004, 0.001], [-0.004, 0.045], [0.05, 0.045], [0.055, 0.053], [0.13, 0.053]]; const f = P.length - 1;
    arcPts(P, 0.148, 0.053, 0.018, 0.02, 180, 0, 5); const b = P.length - 1; P.push([0.17, 0.06]); arcPts(P, 0.17, 0.11, 0.07, 0.05, 270, 360, 5); arcPts(P, 0.28, 0.11, 0.04, 0.04, 180, 90, 3);
    P.push([0.3, 0.15], [0.31, 0.15], [0.31, 0.0]); P.f = f; P.b = b; return P; })();
  const CORNICE = (() => { const P = [[0, 0], [0.02, 0.012], [0.02, 0.05]]; arcPts(P, 0.02, 0.07, 0.02, 0.02, -90, 90, 4); const g0 = P.length - 1; P.push([0.04, 0.1]);
    arcPts(P, 0.04, 0.24, 0.14, 0.14, 270, 360, 6); P.push([0.2, 0.25], [0.2, 0.32], [0.18, 0.34], [0, 0.35]); const R = P.reverse(); R.g = R.length - 1 - g0; return R; })();
  // ---- ceilings ----
  const COF = (() => { const P = [[0, 0], [0, 0.045], [0.016, 0.05]]; const b0 = P.length - 1; arcPts(P, 0.032, 0.05, 0.016, 0.022, 180, 0, 5); const b1 = P.length - 1;
    P.push([0.056, 0.07]); arcPts(P, 0.056, 0.27, 0.15, 0.2, 270, 360, 6); P.push([0.23, 0.27]); P.b = [b0, b1]; return P; })();
  function richCeiling(r, skies) { const { x0, x1, z0, z1, h } = r, C = COVE, X = [1, 0, 0], Z = [0, 0, 1], D = [0, -1, 0];
    // the cove as a true quarter-round, framed by a gilt bead where it meets the ceiling
    const cove = []; arcPts(cove, 0, C, C, C, 270, 360, 12);
    sweepRect([0, h, 0], X, Z, D, x0 + C, x1 - C, z0 + C, z1 - C, cove, () => ({ m: 'cove', rep: 3, bi: [0, cove.length - 1] }));
    const bead = [[-0.05, 0], [-0.05, 0.025]]; arcPts(bead, 0, 0.025, 0.05, 0.04, 180, 0, 7); bead.push([0.05, 0]);
    sweepRect([0, h - 0.004, 0], X, Z, D, x0 + C, x1 - C, z0 + C, z1 - C, bead, () => ({ m: 'gilt', rep: 0.4 }));
    // the flat field and its sunk coffers (left out around the laylights)
    const fx0 = x0 + C + 0.06, fx1 = x1 - C - 0.06, fz0 = z0 + C + 0.06, fz1 = z1 - C - 0.06;
    // the field, cut around the laylight openings
    const xs = [...new Set([fx0, fx1, ...skies.flatMap(q => [q[0], q[1]])])].filter(v => v >= fx0 && v <= fx1).sort((p, q) => p - q), zs = [...new Set([fz0, fz1, ...skies.flatMap(q => [q[2], q[3]])])].filter(v => v >= fz0 && v <= fz1).sort((p, q) => p - q);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) { const a0 = xs[i], a1 = xs[i + 1], b0 = zs[j], b1 = zs[j + 1], mx = (a0 + a1) / 2, mz = (b0 + b1) / 2;
      if (a1 - a0 < 1e-3 || b1 - b0 < 1e-3 || skies.some(q => mx > q[0] && mx < q[1] && mz > q[2] && mz < q[3])) continue;
      quad('ceilField', [a0, h, b0], [a1, h, b0], [a1, h, b1], [a0, h, b1], D, [a0 / 3, b0 / 3, a1 / 3, b0 / 3, a1 / 3, b1 / 3, a0 / 3, b1 / 3]); }
    const nx = Math.max(1, Math.round((fx1 - fx0) / 2.6)), nz = Math.max(1, Math.round((fz1 - fz0) / 2.6)), cx = (fx1 - fx0) / nx, cz = (fz1 - fz0) / nz, bw = 0.23;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a0 = fx0 + i * cx, a1 = a0 + cx, b0 = fz0 + j * cz, b1 = b0 + cz;
      if (skies.some(s => a1 > s[0] - 0.45 && a0 < s[1] + 0.45 && b1 > s[2] - 0.45 && b0 < s[3] + 0.45)) continue;
      sweepRect([0, h, 0], X, Z, D, a0 + bw, a1 - bw, b0 + bw, b1 - bw, COF, k => ({ m: k >= COF.b[0] && k < COF.b[1] ? 'gilt' : 'ceilField', rep: k >= COF.b[0] && k < COF.b[1] ? 0.3 : 3 }));
      quad('cofPanel', [a0 + bw, h - 0.002, b0 + bw], [a1 - bw, h - 0.002, b0 + bw], [a1 - bw, h - 0.002, b1 - bw], [a0 + bw, h - 0.002, b1 - bw], D, [0, 0, 1, 0, 1, 1, 0, 1]); } }
  // a laylight: frosted glass set up in a deep well, bronze glazing bars, a gilt rim, and a shaft of daylight below
  function laylight(xa, xb, za, zb, h) { const L = 0.75, gy = h + L, X = [1, 0, 0], Z = [0, 0, 1], D = [0, -1, 0];
    quad('sky', [xa, gy, za], [xb, gy, za], [xb, gy, zb], [xa, gy, zb], D, [xa / 2.5, za / 2.5, xb / 2.5, za / 2.5, xb / 2.5, zb / 2.5, xa / 2.5, zb / 2.5]);
    const well = [[0, 0], [0, L - 0.16], [0.03, L - 0.15]]; const g0 = well.length - 1; arcPts(well, 0.05, L - 0.15, 0.02, 0.03, 180, 0, 4); const g1 = well.length - 1;
    well.push([0.08, L - 0.11]); arcPts(well, 0.08, L, 0.22, 0.11, 270, 360, 5); well.push([0.36, L]);
    sweepRect([0, gy, 0], X, Z, D, xa, xb, za, zb, well, k => ({ m: k >= g0 && k < g1 ? 'gilt' : 'ceilField', rep: k >= g0 && k < g1 ? 0.3 : 2 }));
    const bar = 0.025, yb = gy - 0.09;
    for (let x = xa + 1.2; x < xb - 0.3; x += 1.2) box('iron', x - bar, yb, za, x + bar, gy - 0.004, zb, 1);
    for (let z = za + 1.2; z < zb - 0.3; z += 1.2) box('iron', xa, yb, z - bar, xb, gy - 0.004, z + bar, 1);
    // daylight falling at a slight angle, fading toward the floor
    const sx = h * 0.16, sz = h * 0.07, top = gy - 0.1, bot = 0.4, T = [[xa, za], [xb, za], [xb, zb], [xa, zb]];
    for (let i = 0; i < 4; i++) { const p = T[i], q = T[(i + 1) % 4], n = [0, 0, 1];
      quad('shaft', [p[0], top, p[1]], [q[0], top, q[1]], [q[0] + sx, bot, q[1] + sz], [p[0] + sx, bot, p[1] + sz], n, [0, 0, 1, 0, 1, 1, 0, 1]); } }
  function box(m, x0, y0, z0, x1, y1, z1, s) { s = s || 1; const q = (a, b, c, d, n, ua, va, ub, vb) => quad(m, a, b, c, d, n, [ua * s, va * s, ub * s, va * s, ub * s, vb * s, ua * s, vb * s]);
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], x0, y0, x1, y1); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], x1, y0, x0, y1);
    q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], z1, y0, z0, y1); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], z0, y0, z1, y1);
    q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], x0, z1, x1, z0); q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], x0, z0, x1, z1); }
  function cyl(m, cx, cz, r, y0, y1, seg, s) { seg = seg || 14; s = s || 1; for (let i = 0; i < seg; i++) { const a0 = i / seg * 6.28319, a1 = (i + 1) / seg * 6.28319, am = (a0 + a1) / 2;
      const p = a => [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r], A0 = p(a0), A1 = p(a1);
      quad(m, [A0[0], y0, A0[2]], [A1[0], y0, A1[2]], [A1[0], y1, A1[2]], [A0[0], y1, A0[2]], [Math.cos(am), 0, Math.sin(am)], [a0 * r * s, y0 * s, a1 * r * s, y0 * s, a1 * r * s, y1 * s, a0 * r * s, y1 * s]); }
    for (let i = 0; i < seg; i++) { const a0 = i / seg * 6.28319, a1 = (i + 1) / seg * 6.28319, c = [cx, y1, cz], A0 = [cx + Math.cos(a0) * r, y1, cz + Math.sin(a0) * r], A1 = [cx + Math.cos(a1) * r, y1, cz + Math.sin(a1) * r];
      quad(m, c, A0, A1, c, [0, 1, 0], [cx * s, cz * s, A0[0] * s, A0[2] * s, A1[0] * s, A1[2] * s, cx * s, cz * s]); } }

  /* ---------- build ---------- */
  const lightsBy = {}, blocked = [], walk = [], people = [], amb = { greathall: [0.64, 0.61, 0.56], masters: [0.56, 0.54, 0.5], dutch: [0.54, 0.54, 0.55], modern: [0.6, 0.58, 0.55], american: [0.55, 0.54, 0.53], dendur: [0.6, 0.6, 0.6] };
  const side2axis = s => (s === 'N' || s === 'S') ? 'x' : 'z';
  const COVE = 1.5;
  function build() {
    mat('floor', texParquet(), { kind: 'floor', spec: 0.4 });
    mat('wallRed', texDamask('#7b2228', '#8a2a30', '#6a1b21'), { ao: 1 }); mat('wallNavy', texDamask('#1b2740', '#202e4a', '#162036'), { ao: 1 }); mat('wallGrey', texFlat('#b9ae9c', 10), { ao: 1 });
    mat('marble', texFlat('#3a2a28', 12, '230,210,200'), { spec: 0.3 }); mat('porphyry', texFlat('#6e3b34', 22, '240,220,210', 14), { spec: 0.55 }); mat('stone', texFlat('#c9bfa9', 10, '120,105,90'), { ao: 1 });
    mat('gilt', texGilt(), { spec: 1.1, met: 1 }); mat('giltDeep', texGiltDeep(), { spec: 0.9, met: 1 }); mat('giltOrn', texGiltOrn(), { spec: 1.0, met: 1 }); mat('ebony', texEbony(), { spec: 0.9, met: 0.25 });
    mat('brass', texGilt(), { spec: 1.3, met: 1 }); mat('velvet', texVelvet(), { spec: 0.08 }); mat('tufted', texTufted(), { spec: 0.35 }); mat('turned', texFlat('#3b2616', 12), { spec: 0.5 });
    mat('ceilField', texCeilField(), { spec: 0.05 }); mat('cofPanel', texCofPanel(), { spec: 0.1 }); mat('iron', texFlat('#4a3a26', 6), { spec: 0.7, met: 0.5 }); mat('shaft', texShaft(), { kind: 'add', op: 0.13, clamp: true });
    mat('gold', texGold(), { spec: 0.9, em: 0.14 }); mat('coffer', texCoffer(), {}); mat('cove', texCove(), {}); mat('painted', texPainted(), { em: 0.35 }); mat('sky', texSky(), { em: 1, emk: 1.9 });
    mat('leather', texFlat('#2a1b17', 10), { spec: 0.3 }); mat('wood', texFlat('#3b2616', 12), { spec: 0.3 }); mat('rope', texFlat('#5c1a20', 14), {});
    mat('shadow', texSoft('#000', 22), { kind: 'blend', op: 0.5, clamp: true }); mat('pool', texSoft('#fff3d6', 26), { kind: 'add', op: 0.09, clamp: true });
    mat('dot', texDot(), { kind: 'add', op: 0.38, clamp: true }); mat('people', texPeople(), { kind: 'cut', clamp: true });
    mat('limestone', texFlat('#d3c7b0', 9, '150,138,118', 6), { spec: 0.08 }); mat('riser', texFlat('#9c917d', 9, '120,108,90', 4), {}); mat('ashlar', texAshlar(), { spec: 0.05 }); mat('greyMarble', texFlat('#a49e93', 14, '226,222,214', 16), { spec: 0.35, em: 0.06 });
    mat('mosaic', texMosaic(), { em: 0.22 }); mat('window', texWindow(), { em: 0.8, emk: 2.6 });
    mat('statue', texStatue(), { spec: 0.25, em: 0.04, clamp: true });
    mat('wallPlum', texDamask('#55323c', '#613a45', '#472932'), { ao: 1 }); mat('wallSlate', texFlat('#3f464d', 8), { ao: 1 }); mat('wallInk', texFlat('#1c1d21', 6), { ao: 1 });
    mat('vault', texVault(), { em: 0.3 }); mat('iron', texFlat('#4a5a52', 10), { spec: 0.2 }); mat('galVault', texGalVault(), { em: 0.22 }); mat('wallStone', texFlat('#d8cfba', 8), { ao: 1 });
    mat('wallPale', texFlat('#cfc7b8', 8), { ao: 1 }); mat('wallLime', texFlat('#d2c8b2', 9, '150,135,115', 5), { ao: 1 }); mat('wallMasters', texFlat('#5b5f55', 7), { ao: 1 }); mat('wallDutch', texFlat('#3d4a50', 7), { ao: 1 }); mat('wallModern', texFlat('#8d877b', 7), { ao: 1 }); mat('wallAmerican', texFlat('#2f3c52', 7), { ao: 1 });
    mat('sand', texSand(0), { ao: 1 }); mat('sandRelief', texSand(1), { ao: 1 }); mat('sandCol', texSandCol(), { ao: 1 }); mat('granite', texFlat('#6a6763', 16, '200,196,190', 10), { spec: 0.35 }); mat('parkGlass', texParkGlass(), { em: 0.9, emk: 1.35, clamp: true });
    mat('nile', texNile(), { spec: 0.9 }); mat('inkDoor', texFlat('#0c0a08', 3), { em: 0.02 }); mat('foliage', texFoliage(), { ao: 1 }); mat('wallGraphite', texFlat('#4a4b4c', 7), { ao: 1 }); mat('wallVermeer', texFlat('#46505a', 7), { ao: 1 }); mat('wallOlive', texFlat('#4e4f42', 7), { ao: 1 }); mat('pier', texFlat('#424446', 7), { ao: 1 }); mat('rail', texFlat('#1d1f22', 6), { spec: 0.4 }); mat('floorStone', texFlat('#c4b9a6', 12, '235,228,215', 14), { kind: 'floor', spec: 0.45 });

    ROOMS.forEach(r => { cur = r.id; const { x0, x1, z0, z1, h } = r; lightsBy[r.id] = []; if (r.custom) return; let skies = [];
      quad(r.floor || 'floor', [x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], [0, 1, 0], [x0 / 1.6, z1 / 1.6, x1 / 1.6, z1 / 1.6, x1 / 1.6, z0 / 1.6, x0 / 1.6, z0 / 1.6]);
      if (r.gal) galTop(r); else {
      if (r.id === 'denon') quad('painted', [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
      else r.rich = true;
      // coves
      skies = [];
      // skylights and the pools of light under them
      if (r.noSky) { const lx = x1 - x0; [0.2, 0.5, 0.8].forEach(f => lightsBy[r.id].push({ p: [x0 + lx * f, h - 1.5, (z0 + z1) / 2], rad: 18, c: [0.27, 0.26, 0.24], fill: 1 })); }
      else if (r.id !== 'denon') { const lx = x1 - x0, lz = z1 - z0, alongX = lx >= lz, L = alongX ? lx : lz, Wd = alongX ? lz : lx, n = Math.max(1, Math.round(L / 15));
        for (let i = 0; i < n; i++) { const c0 = (alongX ? x0 : z0) + L * (i + 0.16) / n, c1 = (alongX ? x0 : z0) + L * (i + 0.84) / n, s0 = (alongX ? z0 : x0) + Wd * 0.27, s1 = (alongX ? z0 : x0) + Wd * 0.73;
          const P = (c, s, y) => alongX ? [c, y, s] : [s, y, c], uu = (c1 - c0) / 2.5, vv = (s1 - s0) / 2.5;
          { const xa = alongX ? c0 : s0, xb = alongX ? c1 : s1, za = alongX ? s0 : c0, zb = alongX ? s1 : c1; skies.push([xa, xb, za, zb]); laylight(xa, xb, za, zb, h); }
          const e = 1.2; quad('pool', P(c0 - e, s0 - e, 0.012), P(c1 + e, s0 - e, 0.012), P(c1 + e, s1 + e, 0.012), P(c0 - e, s1 + e, 0.012), [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
        }
        [1 / 6, 1 / 2, 5 / 6].forEach(f => lightsBy[r.id].push({ p: alongX ? [x0 + lx * f, h - 2, (z0 + z1) / 2] : [(x0 + x1) / 2, h - 2, z0 + lz * f], rad: Math.max(22, L / 3), c: [0.3, 0.29, 0.27], fill: 1 })); }
      else lightsBy[r.id].push({ p: [0, 9, 0], rad: 24, c: [0.5, 0.45, 0.38], fill: 1 }); }
      if (!r.gal) { if (r.rich) richCeiling(r, skies); else { const C = COVE, cove = []; arcPts(cove, 0, C, C, C, 270, 360, 12); sweepRect([0, h, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], x0 + C, x1 - C, z0 + C, z1 - C, cove, () => ({ m: 'cove', rep: 3, bi: [0, cove.length - 1] })); } }
      ['N', 'S', 'W', 'E'].forEach(side => wallFace(r, side));
      walk.push({ x0: x0 + 0.5, x1: x1 - 0.5, z0: z0 + 0.5, z1: z1 - 0.5 });
      r.doors.forEach(d => { if (side2axis(d.side) === 'x') { const zc = d.side === 'N' ? z0 : z1; walk.push({ x0: d.a + 0.35, x1: d.b - 0.35, z0: zc - 0.9, z1: zc + 0.9 }); }
        else { const xc = d.side === 'W' ? x0 : x1; walk.push({ x0: xc - 0.9, x1: xc + 0.9, z0: d.a + 0.35, z1: d.b - 0.35 }); } });
    });

    // the Great Hall's information desk, the rail before Washington Crossing the Delaware, and the Temple of Dendur
    cur = 'greathall'; { const g = ROOMS.find(r => r.id === 'greathall'), cx = (g.x0 + g.x1) / 2, cz = (g.z0 + g.z1) / 2 - 1;
      const desk = [[2.3, 0], [2.3, 0.12], [2.2, 0.16], [2.2, 0.92], [2.3, 0.98], [2.34, 1.06], [0, 1.06]]; lathe('stone', cx, 0, cz, desk, 8, 4);
      const urn = [[0.3, 0], [0.34, 0.06], [0.16, 0.2], [0.12, 0.4], [0.3, 0.62], [0.46, 0.9], [0.5, 1.1], [0.42, 1.24], [0.5, 1.3], [0, 1.3]]; lathe('gilt', cx, 1.06, cz, urn.map(([r, y]) => [r * 0.9, y * 0.9]), 16);
      const bq = [[0.2, 0]]; arcPts(bq, 0, 0.75, 0.95, 0.8, -70, 90, 9); lathe('foliage', cx, 2.15, cz, bq, 14, 3);
      blocked.push({ x0: cx - 2.7, x1: cx + 2.7, z0: cz - 2.7, z1: cz + 2.7 });
      { const top = g.h - COVE - 0.4, capP = [[0, 0.9], [0.03, 0.86], [0.03, 0.8]]; arcPts(capP, 0.09, 0.8, 0.06, 0.14, 180, 270, 4); capP.push([0.12, 0.62], [0.12, 0.5]); arcPts(capP, 0.2, 0.5, 0.08, 0.3, 180, 270, 5); capP.push([0.3, 0.16], [0.3, 0.04], [0.32, 0]);
        const baseP = [[0.14, 0], [0.14, 0.5], [0.1, 0.54]]; arcPts(baseP, 0.1, 0.62, 0.05, 0.08, -90, 90, 5); baseP.push([0, 0.74]);
        const pil = (px, pz, wx, wz) => { box('stone', px - wx, 0, pz - wz, px + wx, top, pz + wz, 0.5);
          sweepRect([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], px - wx, px + wx, pz - wz, pz + wz, baseP, () => ({ m: 'stone', rep: 1 }));
          sweepRect([0, top, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], px - wx, px + wx, pz - wz, pz + wz, capP, () => ({ m: 'stone', rep: 1 })); };
        [-7.2, -4.4, 4.4, 7.2].forEach(px => { pil(px, g.z0 + 0.32, 0.55, 0.32); pil(px, g.z1 - 0.32, 0.55, 0.32); });
        [12.6, 15.2, 22.8, 25.4].forEach(pz => { pil(g.x1 - 0.32, pz, 0.32, 0.55); pil(g.x0 + 0.32, pz, 0.32, 0.55); });
      }
      [[g.x0 + 1.4, g.z0 + 1.4], [g.x1 - 1.4, g.z0 + 1.4], [g.x0 + 1.4, g.z1 - 1.4], [g.x1 - 1.4, g.z1 - 1.4]].forEach(([ux, uz]) => { lathe('stone', ux, 0, uz, [[0.55, 0], [0.55, 0.8], [0.6, 0.86], [0, 0.86]], 8, 2); lathe('stone', ux, 0.86, uz, urn, 16); const b2 = [[0.2, 0]]; arcPts(b2, 0, 0.6, 0.8, 0.7, -70, 90, 8); lathe('foliage', ux, 2.1, uz, b2, 12, 3);
        blocked.push({ x0: ux - 0.9, x1: ux + 0.9, z0: uz - 0.9, z1: uz + 0.9 }); }); }
    cur = 'american'; { const r = ROOMS.find(q => q.id === 'american'), bx = r.x1 - 3.2;
      box('rail', bx - 0.04, 0, -5, bx + 0.04, 0.92, 5, 1); box('rail', bx - 0.06, 0.88, -5, bx + 0.06, 0.94, 5, 1);
      [-5, 0, 5].forEach(z => box('rail', bx - 0.12, 0, z - 0.12, bx + 0.12, 0.05, z + 0.12, 1));
      blocked.push({ x0: bx - 0.3, x1: r.x1, z0: -5.3, z1: 5.3 });
      lightsBy.american.push({ p: [r.x1 - 6, 6.5, 0], rad: 14, c: [0.34, 0.31, 0.27], fill: 1 }); }
    cur = 'dendur'; { const r = ROOMS.find(q => q.id === 'dendur'), zc = (r.z0 + r.z1) / 2, X = [1, 0, 0], Z = [0, 0, 1], U = [0, 1, 0], py = 0.55;
      // the wall of glass onto Central Park
      for (let x = r.x0 + 0.6; x < r.x1 - 0.7; x += 3.4) { const xb = Math.min(x + 3.4, r.x1 - 0.6);
        quad('parkGlass', [x, 0.5, r.z0 + 0.06], [xb, 0.5, r.z0 + 0.06], [xb, r.h - 1.7, r.z0 + 0.06], [x, r.h - 1.7, r.z0 + 0.06], [0, 0, 1], [0, 1, 1, 1, 1, 0, 0, 0]);
        box('iron', xb - 0.05, 0.5, r.z0 + 0.04, xb + 0.05, r.h - 1.7, r.z0 + 0.16, 1); }
      for (let i = 0; i < 4; i++) lightsBy.dendur.push({ p: [r.x0 + 4 + i * 6.8, 5, r.z0 + 1.5], rad: 13, c: [0.3, 0.33, 0.36], fill: 1 });
      // the platform and the reflecting pool before it (the Nile, in the museum's design)
      const px0 = r.x0 + 3, px1 = r.x1 - 7.2, pz0 = zc - 5, pz1 = zc + 5;
      box('granite', px0, 0, pz0, px1, py, pz1, 0.6);
      const wx0 = px1 + 0.5, wx1 = r.x1 - 2.6; box('granite', wx0 - 0.3, 0, pz0 - 0.3, wx1 + 0.3, 0.16, pz1 + 0.3, 0.6);
      quad('nile', [wx0, 0.165, pz1], [wx1, 0.165, pz1], [wx1, 0.165, pz0], [wx0, 0.165, pz0], [0, 1, 0], [0, 0, 1, 0, 1, 2, 0, 2]);
      blocked.push({ x0: px0 - 0.4, x1: wx1 + 0.6, z0: pz0 - 0.6, z1: pz1 + 0.6 });
      // an Egyptian cavetto cornice: a flaring hollow over a roll moulding
      const cav = [[0, 0]]; arcPts(cav, 0, 0.09, 0.07, 0.09, -90, 90, 5); cav.push([0, 0.2]); arcPts(cav, 0.42, 0.2, 0.42, 0.62, 180, 100, 7); cav.push([0.36, 0.9], [0, 0.9]);
      const cornice = (x0, x1, z0, z1, y, k) => { const P = cav.map(([o, h]) => [o * k, h * k]); sweepRect([0, y, 0], X, Z, U, x0, x1, z0, z1, P, () => ({ m: 'sandRelief', rep: 1.2 }));
        quad('sand', [x0, y + 0.9 * k, z1], [x1, y + 0.9 * k, z1], [x1, y + 0.9 * k, z0], [x0, y + 0.9 * k, z0], U, [0, 0, 2, 0, 2, 2, 0, 2]); };
      const wall = (x0, x1, z0, z1, y0, y1, relief) => { const m = relief ? 'sandRelief' : 'sand', w = x1 - x0, d = z1 - z0, h = y1 - y0, q = (a, b, c, e, n, uw) => quad(m, a, b, c, e, n, [0, h / 3, uw / 3, h / 3, uw / 3, 0, 0, 0]);
        q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], w); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], w);
        q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], d); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], d); };
      // the gate
      const gx0 = px1 - 3.4, gx1 = px1 - 1.6, gh = 6.2;
      wall(gx0, gx1, zc - 2.5, zc - 1.05, py, py + gh, 1); wall(gx0, gx1, zc + 1.05, zc + 2.5, py, py + gh, 1); wall(gx0, gx1, zc - 1.05, zc + 1.05, py + 4.3, py + gh, 1);
      quad('sand', [gx0, py + 4.3, zc - 1.05], [gx1, py + 4.3, zc - 1.05], [gx1, py + 4.3, zc + 1.05], [gx0, py + 4.3, zc + 1.05], [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
      cornice(gx0, gx1, zc - 2.5, zc + 2.5, py + gh, 0.9);
      // the temple: a porch with two columns, then the offering hall and sanctuary behind
      const tx0 = px0 + 1.6, tx1 = tx0 + 10.5, th = 5.6, tz0 = zc - 3.3, tz1 = zc + 3.3, bodyX = tx1 - 2.6;
      wall(tx0, bodyX, tz0, tz1, py, py + th, 1);
      wall(bodyX, tx1, tz0, tz0 + 0.8, py, py + th, 1); wall(bodyX, tx1, tz1 - 0.8, tz1, py, py + th, 1); wall(bodyX, tx1, tz0 + 0.8, tz1 - 0.8, py + th - 0.9, py + th, 1);
      quad('sand', [bodyX, py + th - 0.9, tz0 + 0.8], [tx1, py + th - 0.9, tz0 + 0.8], [tx1, py + th - 0.9, tz1 - 0.8], [bodyX, py + th - 0.9, tz1 - 0.8], [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
      quad('sand', [bodyX, py + 0.004, tz1 - 0.8], [tx1, py + 0.004, tz1 - 0.8], [tx1, py + 0.004, tz0 + 0.8], [bodyX, py + 0.004, tz0 + 0.8], U, [0, 0, 1, 0, 1, 2, 0, 2]);
      quad('inkDoor', [bodyX + 0.012, py, zc + 0.75], [bodyX + 0.012, py, zc - 0.75], [bodyX + 0.012, py + 3.3, zc - 0.75], [bodyX + 0.012, py + 3.3, zc + 0.75], X, [0, 1, 1, 1, 1, 0, 0, 0]);
      sweepRect([bodyX + 0.01, 0, zc], Z, U, X, -0.75, 0.75, py, py + 3.3, [[-0.01, 0], [0, 0.07], [0.3, 0.07], [0.3, 0]], () => ({ m: 'sandRelief', rep: 1.5 }), true);
      const col = [[0.5, 0], [0.56, 0.12], [0.46, 0.3], [0.43, 3.2], [0.47, 3.26], [0.43, 3.32]]; arcPts(col, 0.43, 4.45, 0.36, 1.13, -90, 0, 8); col.push([0.8, 4.52], [0.5, 4.56], [0.5, 4.7], [0, 4.7]);
      [zc - 1.25, zc + 1.25].forEach(cz2 => lathe('sandCol', tx1 - 0.55, py, cz2, col, 20, 2));
      [[tz0 + 0.8, zc - 1.7], [zc + 1.7, tz1 - 0.8]].forEach(([a, b]) => wall(tx1 - 0.75, tx1 - 0.35, a, b, py, py + 2.3, 1));
      cornice(tx0, tx1, tz0, tz1, py + th, 0.85);
      lightsBy.dendur.push({ p: [tx1 + 3, 7, zc], rad: 15, c: [0.4, 0.36, 0.28], fill: 1 }); }
    // benches
    [['masters', -9, 0.7], ['masters', 9, 0.7], ['american', 27.5, 0], ['dutch', 0, -13], ['modern', -30, 0], ['dendur', -15, 13.2], ['dendur', -22, 13.2]].forEach(([rm, bx, bz]) => { cur = rm; (G.seats = G.seats || []).push([rm, bx, bz]);
      { const x0 = bx - 1.3, x1 = bx + 1.3, z0 = bz - 0.4, z1 = bz + 0.4, cush = [[0, 0]]; arcPts(cush, -0.03, 0.06, 0.06, 0.07, 0, 90, 5); cush.push([-0.14, 0.135]);
        sweepRect([0, 0.38, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], x0 + 0.03, x1 - 0.03, z0 + 0.03, z1 - 0.03, cush, () => ({ m: 'tufted', rep: 0.7 }));
        quad('tufted', [x0 + 0.17, 0.516, z1 - 0.17], [x1 - 0.17, 0.516, z1 - 0.17], [x1 - 0.17, 0.516, z0 + 0.17], [x0 + 0.17, 0.516, z0 + 0.17], [0, 1, 0], [0, 0, (x1 - x0) / 0.8, 0, (x1 - x0) / 0.8, 1, 0, 1]);
        box('turned', x0 + 0.06, 0.31, z0 + 0.06, x1 - 0.06, 0.38, z1 - 0.06, 1);
        const leg = [[0.02, 0], [0.032, 0.02], [0.026, 0.06], [0.04, 0.12], [0.03, 0.2], [0.042, 0.26], [0.036, 0.31], [0, 0.31]];
        [[x0 + 0.12, z0 + 0.12], [x1 - 0.12, z0 + 0.12], [x0 + 0.12, z1 - 0.12], [x1 - 0.12, z1 - 0.12]].forEach(([lx, lz]) => lathe('turned', lx, 0, lz, leg, 10)); }
      quad('shadow', [bx - 1.9, 0.014, bz + 1], [bx + 1.9, 0.014, bz + 1], [bx + 1.9, 0.014, bz - 1], [bx - 1.9, 0.014, bz - 1], [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
      blocked.push({ x0: bx - 1.6, x1: bx + 1.6, z0: bz - 0.7, z1: bz + 0.7 }); });

    hang();
    // visitors: small groups at the famous pictures, kept to the sides of the viewing line
    const stand = (id, list) => { const w = WORKS.find(q => q.id === id); if (!w || w.x == null) return; list.forEach(([a, d, v, hgt]) => people.push({ look: id, room: w.room, x: w.x + w.r[0] * a + w.nn[0] * d, z: w.z + w.r[2] * a + w.nn[2] * d, v, h: hgt })); };
    stand('washington-delaware', [[-4.0, 4.4, 0, 1.74], [-2.5, 5.2, 3, 1.66], [2.7, 4.8, 5, 1.8], [4.2, 5.6, 2, 1.7], [-0.8, 6.8, 6, 1.62], [1.3, 7.2, 1, 1.76]]);
    stand('heart-of-the-andes', [[-1.6, 2.8, 4, 1.72], [1.9, 3.1, 7, 1.68]]); stand('madame-x', [[-0.9, 2.2, 2, 1.7], [1.0, 2.6, 5, 1.62]]); stand('rocky-mountains', [[1.8, 3.0, 1, 1.78]]);
    stand('harvesters', [[-1.3, 2.0, 3, 1.72], [1.7, 1.7, 6, 1.66]]); stand('death-of-socrates', [[-1.7, 2.6, 0, 1.76], [1.6, 2.3, 4, 1.7]]); stand('juan-de-pareja', [[0.9, 1.9, 7, 1.68]]);
    stand('aristotle-homer', [[-1.2, 2.2, 5, 1.74], [1.3, 2.5, 2, 1.64]]); stand('water-pitcher', [[0.6, 1.7, 0, 1.72]]);
    stand('wheat-field-cypresses', [[-1.0, 1.8, 1, 1.66], [1.1, 2.1, 2, 1.8]]); stand('horse-fair', [[-2.6, 3.4, 6, 1.7], [2.4, 3.0, 3, 1.64], [0.4, 4.6, 7, 1.76]]);
    stand('water-lilies-bridge', [[0.9, 1.9, 4, 1.7]]); stand('dance-class', [[-0.8, 1.8, 5, 1.62]]); stand('joan-of-arc', [[1.7, 2.8, 0, 1.74]]);
    [[-6, 14, 0, 1.74], [5.5, 16, 3, 1.62], [3, 24.5, 5, 1.78], [-4.5, 23, 2, 1.7], [7.5, 21, 6, 1.8], [-7.5, 19, 1, 1.68]].forEach(([x, z, v, hh]) => people.push({ room: 'greathall', x, z, v, h: hh }));
    [[-14, 16, 4, 1.72], [-13.2, 21.6, 7, 1.66], [-20, 25.4, 2, 1.78], [-30, 25.6, 5, 1.7], [-37.6, 21, 0, 1.64], [-26, 12.8, 3, 1.74]].forEach(([x, z, v, hh]) => people.push({ room: 'dendur', x, z, v, h: hh }));

    // freeze geometry
    G.batches = []; Object.keys(raw).forEach(k => { const [room, m] = k.split('|'), data = new Float32Array(raw[k]), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
      G.batches.push({ room, m, vao, n: data.length / 8 }); delete raw[k]; });
    ROOMS.forEach(r => { const ls = lightsBy[r.id], fills = ls.filter(l => l.fill), pics = ls.filter(l => !l.fill).sort((a, b) => b.size - a.size).slice(0, NL - fills.length), all = fills.concat(pics);
      const L = new Float32Array(NL * 4), C = new Float32Array(NL * 3); all.forEach((l, i) => { L.set([l.p[0], l.p[1], l.p[2], l.rad], i * 4); C.set(l.c, i * 3); }); lightsBy[r.id] = { L, C, n: all.length }; });
  }
  function floorAt() { return 0; }
  G.floorAt = floorAt;
  /* The Gallery of Honour: a painted barrel vault with a skylight down its crown and stone ribs over the piers */
  function galTop(r) { const { x0, x1, z0, z1 } = r, top = r.h - COVE, zc = (z0 + z1) / 2, hw = (z1 - z0) / 2, rise = 5.2, SEG = 24, arc = [];
    for (let i = 0; i <= SEG; i++) { const a = Math.PI * i / SEG; arc.push([zc - Math.cos(a) * hw, top + Math.sin(a) * rise]); }
    let vacc = 0; for (let i = 0; i < SEG; i++) { const p = arc[i], q = arc[i + 1], len = Math.hypot(q[0] - p[0], q[1] - p[1]), mz = (p[0] + q[0]) / 2 - zc, my = (p[1] + q[1]) / 2 - top, nl = Math.hypot(mz / hw / hw, my / rise / rise), N = [0, -my / rise / rise / nl, -mz / hw / hw / nl];
      const glass = Math.abs(i + 0.5 - SEG / 2) < SEG * 0.2, T = 3;
      if (glass) quad('sky', [x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]], N, [x0 / 2.5, vacc / 2.5, x1 / 2.5, vacc / 2.5, x1 / 2.5, (vacc + len) / 2.5, x0 / 2.5, (vacc + len) / 2.5]);
      else quad('galVault', [x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]], N, [x0 / T, vacc / T, x1 / T, vacc / T, x1 / T, (vacc + len) / T, x0 / T, (vacc + len) / T]);
      // stone ribs over the piers
      [-18, -6, 6, 18].forEach(x => { const k = 0.97, P = a => [zc + (a[0] - zc) * k, top + (a[1] - top) * k], pp = P(p), qq = P(q);
        quad('stone', [x - 0.6, pp[1], pp[0]], [x + 0.6, pp[1], pp[0]], [x + 0.6, qq[1], qq[0]], [x - 0.6, qq[1], qq[0]], N, [0, vacc, 0.5, vacc, 0.5, vacc + len, 0, vacc + len]);
        quad('stone', [x - 0.6, p[1], p[0]], [x - 0.6, pp[1], pp[0]], [x - 0.6, qq[1], qq[0]], [x - 0.6, q[1], q[0]], [-1, 0, 0], [0, 0, 0.3, 0, 0.3, len, 0, len]);
        quad('stone', [x + 0.6, p[1], p[0]], [x + 0.6, pp[1], pp[0]], [x + 0.6, qq[1], qq[0]], [x + 0.6, q[1], q[0]], [1, 0, 0], [0, 0, 0.3, 0, 0.3, len, 0, len]); });
      vacc += len;
      // the end walls close the vault (the east end above the Night Watch door, the west end above the entrance)
      const uv = [0.5, 1, (p[0] - z0) / (2 * hw), 1 - (p[1] - top) / rise, (q[0] - z0) / (2 * hw), 1 - (q[1] - top) / rise, 0.5, 1];
      quad(r.wall, [x1 - 0.02, top, zc], [x1 - 0.02, p[1], p[0]], [x1 - 0.02, q[1], q[0]], [x1 - 0.02, top, zc], [-1, 0, 0], uv);
      quad(r.wall, [x0 + 0.02, top, zc], [x0 + 0.02, q[1], q[0]], [x0 + 0.02, p[1], p[0]], [x0 + 0.02, top, zc], [1, 0, 0], [0.5, 1, uv[4], uv[5], uv[2], uv[3], 0.5, 1]); }
    // a gilded cornice where the vault meets the walls
    [[z0, 1], [z1, -1]].forEach(([z, sg]) => box('gold', x0, top - 0.25, Math.min(z, z + sg * 0.3), x1, top, Math.max(z, z + sg * 0.3), 0.4));
    // daylight down the middle of the gallery
    for (let x = x0 + 4; x < x1 - 4; x += 12) quad('pool', [x - 1, 0.012, zc - 3.6], [x + 9, 0.012, zc - 3.6], [x + 9, 0.012, zc + 3.6], [x - 1, 0.012, zc + 3.6], [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
    [0.12, 0.37, 0.63, 0.88].forEach(f => lightsBy[r.id].push({ p: [x0 + (x1 - x0) * f, top + rise * 0.5, zc], rad: 26, c: [0.36, 0.35, 0.33], fill: 1 })); }
  G.loadStatue = (url, S, room = 'greathall', flag = 'statueReady') => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(t => { const bs = atob(t.trim()), u8 = new Uint8Array(bs.length); for (let i = 0; i < bs.length; i++) u8[i] = bs.charCodeAt(i); return u8.buffer; }).then(buf => {
    const dv = new DataView(buf), hl = dv.getUint32(0, true), hdr = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); let o = 4 + hl; const al = n => (n + 3) & ~3;
    const q = new Uint16Array(buf, o, hdr.nv * 3); o += al(hdr.nv * 6); const nq = new Int8Array(buf, o, hdr.nv * 3); o += al(hdr.nv * 3); const aq = new Uint8Array(buf, o, hdr.nv); o += al(hdr.nv);
    const idx = new Uint32Array(buf, o, hdr.nf * 3), s = S.scanHeight / (hdr.max[1] - hdr.min[1]), base = S.floor + S.deck, V = new Float32Array(hdr.nv * 8);
    for (let i = 0; i < hdr.nv; i++) { const y = (hdr.min[1] + q[i * 3 + 1] / 65535 * (hdr.max[1] - hdr.min[1])) * s;
      V[i * 8] = S.x + (hdr.min[0] + q[i * 3] / 65535 * (hdr.max[0] - hdr.min[0])) * s; V[i * 8 + 1] = base + y; V[i * 8 + 2] = S.z + (hdr.min[2] + q[i * 3 + 2] / 65535 * (hdr.max[2] - hdr.min[2])) * s;
      V[i * 8 + 3] = nq[i * 3] / 127; V[i * 8 + 4] = nq[i * 3 + 1] / 127; V[i * 8 + 5] = nq[i * 3 + 2] / 127;
      V[i * 8 + 6] = Math.pow(aq[i] / 255, 1.3) * 0.98 + 0.01; V[i * 8 + 7] = 0.25 + 0.5 * Math.min(1, Math.max(0, (0.6 - y) / 0.06)); }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, of]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, of); });
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
    G.batches.push({ room, m: 'statue', vao, n: idx.length, idx: true }); G[flag] = true; });
  /* Visitors: real 3D people (Microsoft Rocketbox avatars, MIT licence), posed in Blender and baked into each room. */
  const CAST = [['Female_Adult_02', ['lean', 'seat']], ['Female_Adult_04', ['behind', 'phone']], ['Female_Adult_06', ['stand', 'chin']], ['Female_Adult_09', ['weight', 'behind']],
    ['Female_Adult_11', ['chin', 'seat']], ['Female_Adult_14', ['lean', 'weight']], ['Male_Adult_02', ['behind', 'seat']], ['Male_Adult_03', ['chin', 'lean']],
    ['Male_Adult_04', ['phone', 'weight']], ['Male_Adult_05', ['behind', 'stand']], ['Male_Adult_08', ['lean', 'chin']], ['Male_Adult_12', ['weight', 'phone']],
    ['Male_Adult_13', ['behind', 'seat']], ['Male_Adult_14', ['stand', 'lean']]];
  G.seats = G.seats || [];
  G.loadPeople = base => {
    const STANDS = [], SEATS = []; CAST.forEach(([n, ps]) => ps.forEach(p => (p === 'seat' ? SEATS : STANDS).push([n, p])));
    const hash = (a, b) => { let h = Math.imul(a * 73856093 ^ b * 19349663, 0x9E3779B1); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
    const slots = []; let k = 0;   // who stands where, and which way they look
    const roomCount = {}; people.forEach(p => { if (p.era) return; const r = ROOMS.find(q => q.id === p.room); if (!r) return;
      let best = p.look ? WORKS.find(w => w.id === p.look) : null, bd = best ? -1 : 1e9; WORKS.forEach(w => { if (bd < 0) return; if (w.room !== p.room || w.x == null) return; const d = Math.hypot(w.x - p.x, w.z - p.z); if (d < bd) { bd = d; best = w; } });
      const n = roomCount[p.room] = (roomCount[p.room] || 0) + 1, pick = STANDS[(k * 5 + n * 3 + (p.v | 0)) % STANDS.length]; k++;
      let ang = best ? Math.atan2(best.x - p.x, best.z - p.z) : hash(k, 7) * 6.283; ang += (hash(k, 3) - 0.5) * 0.5;
      slots.push({ room: p.room, x: p.x, z: p.z, ang, h: p.h || 1.7, who: pick }); });
    G.seats.forEach(([rm, bx, bz], i) => { if (hash(i, 11) > 0.6) return; const r = ROOMS.find(q => q.id === rm); if (!r) return;
      const score = dz => WORKS.reduce((m, w) => w.room === rm && w.x != null && (w.z - bz) * dz > 1 && Math.abs(w.x - bx) < Math.abs(w.z - bz) * 1.2 ? Math.max(m, w.w * w.h) : m, 0),
        faceZ = score(1) === score(-1) ? ((bz - r.z0) < (r.z1 - bz) ? 1 : -1) : score(1) > score(-1) ? 1 : -1, sx = bx + (hash(i, 5) - 0.5) * 1.4;
      slots.push({ room: rm, x: sx, z: bz, ang: faceZ > 0 ? 0 : Math.PI, h: 1.66 + hash(i, 9) * 0.14, who: SEATS[i % SEATS.length], seat: true }); });
    const files = {}, texs = {}; slots.forEach(s => { files[s.who.join('_')] = 1; texs[s.who[0]] = 1; });
    const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    const bin = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }).then(b => { const dv = new DataView(b), hl = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))); let o = 4 + hl;
      const P = new Float32Array(b, o, h.nv * 3); o += h.nv * 12; const N = new Int8Array(b, o, h.nv * 4); o += h.nv * 4; const T = new Uint16Array(b, o, h.nv * 2); o += h.nv * 4;
      const I = h.i32 ? new Uint32Array(b, o, h.nOpaque + h.nHair) : new Uint16Array(b, o, h.nOpaque + h.nHair); return { h, P, N, T, I }; });
    return Promise.all([Promise.all(Object.keys(files).map(f => bin(base + f + '.bin').then(m => [f, m]))), Promise.all(Object.keys(texs).map(n => Promise.all([img(base + n + '.jpg'), img(base + n + '_hair.png')]).then(t => [n, t])))])
      .then(([ms, ts]) => { const M = Object.fromEntries(ms);
        ts.forEach(([n, [a, hr]]) => { mat('rb_' + n, a, { kind: 'opaque', spec: 0.12, clamp: true }); mat('rbh_' + n, hr, { kind: 'cut', spec: 0.05, clamp: true }); });
        const groups = {}; const shadows = {};
        slots.forEach(s => { const m = M[s.who.join('_')], key = s.room + '|' + s.who[0]; const g = groups[key] = groups[key] || { v: [], o: [], hr: [], n: 0 };
          const sc = s.h / (s.seat ? 1.72 : m.h.h) , ca = Math.cos(s.ang), sa = Math.sin(s.ang), fx = sa, fz = ca, rx = -fz, rz = fx, y0 = s.seat ? 0 : 0, base0 = g.n;
          for (let i = 0; i < m.h.nv; i++) { const x = m.P[i * 3] * sc, y = m.P[i * 3 + 1] * sc + y0, z = m.P[i * 3 + 2] * sc, nx = m.N[i * 4] / 127, ny = m.N[i * 4 + 1] / 127, nz = m.N[i * 4 + 2] / 127;
            g.v.push(s.x + x * rx - z * fx, y, s.z + x * rz - z * fz, nx * rx - nz * fx, ny, nx * rz - nz * fz, m.T[i * 2] / 65535, 1 - m.T[i * 2 + 1] / 65535); }
          for (let i = 0; i < m.h.nOpaque; i++) g.o.push(base0 + m.I[i]); for (let i = m.h.nOpaque; i < m.h.nOpaque + m.h.nHair; i++) g.hr.push(base0 + m.I[i]); g.n += m.h.nv;
          const sh = shadows[s.room] = shadows[s.room] || [], R = s.seat ? 0.45 : 0.42, cx = s.seat ? s.x - fx * 0.25 : s.x, cz = s.seat ? s.z - fz * 0.25 : s.z;
          sh.push(cx - R, 0.016, cz + R, 0, 1, 0, 0, 1, cx + R, 0.016, cz + R, 0, 1, 0, 1, 1, cx + R, 0.016, cz - R, 0, 1, 0, 1, 0, cx - R, 0.016, cz + R, 0, 1, 0, 0, 1, cx + R, 0.016, cz - R, 0, 1, 0, 1, 0, cx - R, 0.016, cz - R, 0, 1, 0, 0, 0);
          if (!s.seat) blocked.push({ x0: s.x - 0.28, x1: s.x + 0.28, z0: s.z - 0.28, z1: s.z + 0.28 }); });
        const add = (room, m, v, idx) => { if (!idx.length) return; const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
          [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, of]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, of); });
          const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW); gl.bindVertexArray(null);
          G.batches.push({ room, m, vao, n: idx.length, idx: true, ppl: true }); };
        const now = rm => rm === 'carre' ? 'carre@now' : rm;   // the 1787 Salon has no modern visitors
        Object.keys(groups).forEach(key => { const [room, n] = key.split('|'), g = groups[key], v = new Float32Array(g.v); add(now(room), 'rb_' + n, v, g.o); add(now(room), 'rbh_' + n, v, g.hr); });
        Object.keys(shadows).forEach(room => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shadows[room]), gl.STATIC_DRAW);
          [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, of]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, of); }); gl.bindVertexArray(null);
          G.batches.push({ room: now(room), m: 'shadow', vao, n: shadows[room].length / 8, ppl: true }); });
        G._slots = slots; G.people3d = slots.length; }); };
  function wallFace(r, side) {
    const ax = side2axis(side), a0 = ax === 'x' ? r.x0 : r.z0, a1 = ax === 'x' ? r.x1 : r.z1, fixed = side === 'N' ? r.z0 : side === 'S' ? r.z1 : side === 'W' ? r.x0 : r.x1;
    const n = side === 'N' ? [0, 0, 1] : side === 'S' ? [0, 0, -1] : side === 'W' ? [1, 0, 0] : [-1, 0, 0], sg = n[0] + n[2], top = r.h - COVE;
    const P = (a, y, off) => ax === 'x' ? [a, y, fixed + sg * (off || 0)] : [fixed + sg * (off || 0), y, a];
    const bx = (m, lo, hi, ya, yb, dep, s) => { const p = P(lo, ya, 0), q = P(hi, yb, dep); box(m, Math.min(p[0], q[0]), ya, Math.min(p[2], q[2]), Math.max(p[0], q[0]), yb, Math.max(p[2], q[2]), s); };
    const solid = (lo, hi, y0, y1) => { if (hi - lo < 0.01) return;
      quad(r.wall, P(lo, y0), P(hi, y0), P(hi, y1), P(lo, y1), n, [lo / 1.3, -y0 / 1.3, hi / 1.3, -y0 / 1.3, hi / 1.3, -y1 / 1.3, lo / 1.3, -y1 / 1.3]);
      const dado = r.plain ? 'greyMarble' : 'marble', band = r.plain ? 'stone' : 'gold';
      const ds = r.doors.filter(d => d.side === side), dA = ds.find(d => Math.abs(d.b - lo) < 1e-3), dB = ds.find(d => Math.abs(d.a - hi) < 1e-3), nearA = !!dA, nearB = !!dB;
      const s0 = lo + (dA ? 0.31 * doorK(dA) : 0), s1 = hi - (dB ? 0.31 * doorK(dB) : 0), O = P(Math.min(s0, s1), 0, 0), T = ax === 'x' ? [1, 0, 0] : [0, 0, 1], U = [0, 1, 0], len = Math.abs(s1 - s0);
      const oAt = y => [O[0], y, O[2]], dadoM = r.plain ? 'stone' : 'gilt';
      if (y0 === 0) { bx(dado, lo, hi, 0, r.plain ? 0.3 : 0.82, 0.07, 0.6);
        if (len > 0.05) run(oAt(r.plain ? 0.28 : 0.8), T, n, U, len, DADO, () => ({ m: dadoM, rep: 0.6 }), [nearA ? 0 : null, nearB ? 1 : null].filter(v => v !== null)); }
      if (hi - lo > 0.05) run((p => [p[0], top - 0.36, p[2]])(P(lo, 0, 0)), T, n, U, hi - lo, CROWN, i => ({ m: i >= CROWN.g[0] && i < CROWN.g[1] ? 'stone' : (r.plain ? 'stone' : 'gilt'), rep: 0.6 }), []);
    };
    let c = a0;
    r.doors.filter(d => d.side === side).sort((p, q) => p.a - q.a).forEach(d => { solid(c, d.a, 0, top); solid(d.a, d.b, d.h, top); const g = -0.31;
      quad('stone', P(d.a, 0), P(d.a, 0, g), P(d.a, d.h, g), P(d.a, d.h), ax === 'x' ? [1, 0, 0] : [0, 0, 1], [0, 0, 0.3, 0, 0.3, d.h / 2, 0, d.h / 2]);
      quad('stone', P(d.b, 0), P(d.b, 0, g), P(d.b, d.h, g), P(d.b, d.h), ax === 'x' ? [-1, 0, 0] : [0, 0, -1], [0, 0, 0.3, 0, 0.3, d.h / 2, 0, d.h / 2]);
      quad('stone', P(d.a, d.h), P(d.b, d.h), P(d.b, d.h, g), P(d.a, d.h, g), [0, -1, 0], [0, 0, 1, 0, 1, 0.3, 0, 0.3]);
      quad('marble', P(d.a, 0.004), P(d.b, 0.004), P(d.b, 0.004, g), P(d.a, 0.004, g), [0, 1, 0], [0, 0, 1, 0, 1, 0.3, 0, 0.3]);
      { // a carved architrave around the opening, a frieze and a crowning cornice with returns
        const T = ax === 'x' ? [1, 0, 0] : [0, 0, 1], O = P(0, 0, 0), stone = 'stone', g = r.plain ? 'stone' : 'gilt', k = doorK(d), W = 0.31 * k;
        const AR = Object.assign(ARCHI.map(([o, h]) => [o * k, h * k]), { f: ARCHI.f, b: ARCHI.b }), CO = Object.assign(CORNICE.map(([o, h]) => [o * k, h * k]), { g: CORNICE.g });
        sweepRect(O, T, [0, 1, 0], n, d.a, d.b, 0.34 * k, d.h, AR, i => i < AR.f ? { m: stone, rep: 1 } : i < AR.b ? { m: g, rep: 0.5 } : i < AR.length - 3 ? { m: g, rep: 0.5 } : { m: stone, rep: 1 }, true);
        const fz = d.h + W, fh = Math.min(0.42 * k, Math.max(0.24, (top - 0.4 - fz) * 0.4)), ch = fz + fh;
        if (ch + 0.36 * k < top - 0.3) { bx(stone, d.a - W, d.b + W, fz, ch, 0.11 * k, 1);
          sweepRect([O[0], ch, O[2]], T, n, [0, 1, 0], d.a - W - 0.05, d.b + W + 0.05, -0.5, 0.11 * k, CO, i => ({ m: i >= CO.g ? g : stone, rep: 0.6 })); }
        [d.a - W - 0.02, d.b + 0.01].forEach(a0 => bx(stone, a0, a0 + W + 0.01, 0, 0.34 * k, 0.17 * k, 1)); }   // plinth blocks at the foot
      c = d.b; });
    solid(c, a1, 0, top);
  }
  function hang() {
    const layer = id => id === 'carre' ? 'carre@now' : id;
    const place = (w, r, x, z, n) => { cur = layer(r.id); const N = [n[0], 0, n[1]], R = [N[2], 0, -N[0]], hw = w.w / 2;
      const y0 = w.id === 'mona-lisa' ? 1.45 : w.h < 1.3 ? 1.78 - w.h / 2 : w.h < 2.6 ? 1.25 : 1.45, y1 = y0 + w.h, dep = 0.11;
      const at = (a, y, d) => [x + R[0] * a + N[0] * d, y, z + R[2] * a + N[2] * d];
      Object.assign(w, { x, z, n, nn: N, r: R, y0 });
      mat('p:' + w.id, placeholder(w), { em: 0.88, clamp: true }); mat('l:' + w.id, texPlacard(w), { em: 0.8, clamp: true });
      quad('p:' + w.id, at(-hw, y0, dep), at(hw, y0, dep), at(hw, y1, dep), at(-hw, y1, dep), N, [0, 1, 1, 1, 1, 0, 0, 0]);
      const fw = w.fw, fd = 0.17, bar = (a0, a1, ya, yb, d0, d1, m) => { const p = at(a0, ya, d0), q = at(a1, yb, d1); box(m, Math.min(p[0], q[0]), ya, Math.min(p[2], q[2]), Math.max(p[0], q[0]), yb, Math.max(p[2], q[2]), 3); };
      giltFrame(at, R, N, hw, y0, y1, fw, dep, w.frame || (w.room === 'dutch' && w.h < 1.25 && w.w < 1.25 ? 'ebony' : 'gilt'));
      const sp = fw + 0.35 + Math.min(0.5, w.h * 0.08); quad('shadow', at(-hw - sp, y0 - sp * 1.5, 0.006), at(hw + sp, y0 - sp * 1.5, 0.006), at(hw + sp, y1 + sp * 0.7, 0.006), at(-hw - sp, y1 + sp * 0.7, 0.006), N, [0, 1, 1, 1, 1, 0, 0, 0]);
      const la = hw + fw + 0.14, lw = 0.32, lh = 0.2, ly = Math.min(1.3, y0 + 0.1);
      quad('l:' + w.id, at(la, ly, 0.02), at(la + lw, ly, 0.02), at(la + lw, ly + lh, 0.02), at(la, ly + lh, 0.02), N, [0, 1, 1, 1, 1, 0, 0, 0]);
      const tall = innerWidth / innerHeight < 0.8, depth = n[0] ? r.x1 - r.x0 : r.z1 - r.z0;
      const dv = w.d || Math.min(Math.max(1.05 * w.h, (tall ? 1.35 : 0.66) * w.w, 1.3) + 0.6, depth - 1.6);
      w.view = { x: x + N[0] * dv, z: z + N[2] * dv, yaw: Math.atan2(-N[0], N[2]), pitch: Math.atan2(y0 + w.h / 2 - 1.65, dv), dist: dv }; w.cy = y0 + w.h / 2;
      w.quad = { c: at(0, w.cy, dep), n: N, r: R, hw, hh: w.h / 2 };
      const ld = 1.6 + w.h * 0.45; if (Math.max(w.w, w.h) > 0.9) lightsBy[r.id].push({ p: [x + N[0] * ld, y1 + 1.2, z + N[2] * ld], rad: 6 + Math.max(w.w, w.h) * 1.7, c: [0.6, 0.54, 0.44], size: w.w * w.h }); };
    WORKS.forEach(w => { w.fw = Math.min(0.42, 0.07 + 0.035 * Math.max(w.w, w.h)); });
    HANG.forEach(hg => { const r = ROOMS.find(q => q.id === hg.room), ws = hg.ids.map(id => WORKS.find(w => w.id === id)).filter(Boolean); if (!ws.length) return;
      const ax = side2axis(hg.side), fixed = hg.side === 'N' ? r.z0 : hg.side === 'S' ? r.z1 : hg.side === 'W' ? r.x0 : r.x1, n = hg.side === 'N' ? [0, 1] : hg.side === 'S' ? [0, -1] : hg.side === 'W' ? [1, 0] : [-1, 0];
      // facing the wall, "left to right" runs with the viewer's right-hand vector
      const rv = ax === 'x' ? n[1] : -n[0], total = ws.reduce((s, w) => s + w.w + 2 * w.fw, 0), gap = (hg.a1 - hg.a0 - total) / (ws.length + 1);
      let t = gap; ws.forEach(w => { const c = t + w.fw + w.w / 2, a = rv > 0 ? hg.a0 + c : hg.a1 - c; place(w, r, ax === 'x' ? a : fixed, ax === 'x' ? fixed : a, n); t += w.w + 2 * w.fw + gap; });
      if (r.id !== 'galerie') { cur = layer(r.id); const off = 0.95, sg = n[0] + n[1], P = (a, y, o) => ax === 'x' ? [a, y, fixed + sg * o] : [fixed + sg * o, y, a];   // rope barrier
        const b = (lo, hi, ya, yb, o0, o1, m) => { const p = P(lo, ya, o0), q = P(hi, yb, o1); box(m, Math.min(p[0], q[0]), ya, Math.min(p[2], q[2]), Math.max(p[0], q[0]), yb, Math.max(p[2], q[2]), 2); };
        const L = hg.a1 - hg.a0, np = Math.max(2, Math.round(L / 2.4)); const post = [[0, 0], [0.15, 0], [0.15, 0.018], [0.12, 0.04], [0.06, 0.06], [0.03, 0.085], [0.022, 0.11], [0.022, 0.84], [0.034, 0.855], [0.034, 0.875], [0.02, 0.885]]; arcPts(post, 0, 0.925, 0.042, 0.042, -65, 90, 6).push([0, 0.968]);
        for (let i = 0; i <= np; i++) { const a = hg.a0 + L * i / np, p = P(a, 0, off); lathe('brass', p[0], 0, p[2], post, 14);
          if (i < np) { const q = P(hg.a0 + L * (i + 1) / np, 0, off), pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14; pts.push([p[0] + (q[0] - p[0]) * t, 0.86 - 0.16 * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t]); } tube('velvet', pts, 0.019, 8); } }
        const p = P(hg.a0, 0, 0), q = P(hg.a1, 0, off + 0.3); blocked.push({ x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), z0: Math.min(p[2], q[2]), z1: Math.max(p[2], q[2]) }); } });
    const ml = WORKS.find(w => w.id === 'mona-lisa'); if (ml) place(ml, ROOMS.find(q => q.id === 'etats'), 0, 33, [0, -1]);
    hangSalon();
  }
  // ---- the Salon of 1787: frame against frame from the dado to the cornice ----
  function texSalonFill(k) { const c = cv(256, 256), x = c.getContext('2d'), rnd = (() => { let t = 977 + k * 131; return () => ((t = (t * 16807) % 2147483647) / 2147483647); })(), kind = k % 3;
    const blob = (cx, cy, rx, ry, col, a) => { x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.3); x.fill(); };
    if (kind === 0) { // a landscape: pale sky, a horizon, dark masses of trees
      const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, ['#8d8f86', '#a69675', '#7f8a8c'][k % 3 === 0 ? (k / 3) % 3 | 0 : 0]); g.addColorStop(0.5, '#b4a27c'); g.addColorStop(0.62, '#5c533c'); g.addColorStop(1, '#2c2619'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      x.filter = 'blur(9px)'; for (let i = 0; i < 7; i++) blob(rnd() * 256, 120 + rnd() * 60, 20 + rnd() * 50, 25 + rnd() * 40, '#2f2c1e', 0.55); blob(rnd() * 256, 60, 60, 18, '#d8c9a4', 0.35); }
    else if (kind === 1) { // a portrait: dark ground, a lit face and a costume
      x.fillStyle = '#2a231b'; x.fillRect(0, 0, 256, 256); x.filter = 'blur(10px)'; const cx = 110 + rnd() * 36;
      blob(cx, 205, 85, 70, ['#5a2a22', '#2b3340', '#4a4434', '#6b5a48'][(rnd() * 4) | 0], 0.85); blob(cx, 105, 30, 38, '#c99a78', 0.85); blob(cx, 78, 38, 28, '#cfc6b4', 0.45); }
    else { // a history picture: a warm dark scene with groups of figures in the light
      const g = x.createRadialGradient(128, 120, 10, 128, 140, 190); g.addColorStop(0, '#7a6244'); g.addColorStop(1, '#1f1912'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      x.filter = 'blur(8px)'; for (let i = 0; i < 9; i++) blob(50 + rnd() * 156, 120 + rnd() * 90, 8 + rnd() * 16, 22 + rnd() * 26, ['#b98f6c', '#6e2a20', '#2a3550', '#d8cbb0'][(rnd() * 4) | 0], 0.7); }
    x.filter = 'none'; x.globalAlpha = 1; x.fillStyle = 'rgba(70,45,10,0.22)'; x.fillRect(0, 0, 256, 256);   // old varnish
    const v = x.createRadialGradient(128, 128, 70, 128, 128, 190); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)'); x.fillStyle = v; x.fillRect(0, 0, 256, 256); return c; }
  function hangSalon() { const S = typeof SALON !== 'undefined' && SALON; if (!S) return; const r = ROOMS.find(q => q.id === S.room); cur = r.id + '@' + S.year; G.salon = S;
    for (let k = 0; k < 9; k++) mat('sf' + k, texSalonFill(k), { em: 0.62, clamp: true });
    const top = r.h - COVE - 0.45, yMin = 0.75, C = 0.05, rnd = (() => { let t = 4242; return () => ((t = (t * 16807) % 2147483647) / 2147483647); })();
    const walls = {}; ['N', 'S', 'W', 'E'].forEach(side => { const ax = side2axis(side), a0 = (ax === 'x' ? r.x0 : r.z0) + 0.3, a1 = (ax === 'x' ? r.x1 : r.z1) - 0.3, nx = Math.round((a1 - a0) / C), ny = Math.round((top - yMin) / C);
      const occ = new Uint8Array(nx * ny), Wl = { side, ax, a0, a1, nx, ny, occ, fixed: side === 'N' ? r.z0 : side === 'S' ? r.z1 : side === 'W' ? r.x0 : r.x1, n: side === 'N' ? [0, 1] : side === 'S' ? [0, -1] : side === 'W' ? [1, 0] : [-1, 0] };
      Wl.mark = (u0, u1, y0, y1) => { for (let j = Math.max(0, Math.floor((y0 - yMin) / C)); j < Math.min(ny, Math.ceil((y1 - yMin) / C)); j++) for (let i = Math.max(0, Math.floor((u0 - a0) / C)); i < Math.min(nx, Math.ceil((u1 - a0) / C)); i++) occ[j * nx + i] = 1; };
      Wl.free = (u0, u1, y0, y1) => { if (u0 < a0 || u1 > a1 || y0 < yMin || y1 > top) return false; for (let j = Math.floor((y0 - yMin) / C); j < Math.ceil((y1 - yMin) / C); j++) for (let i = Math.floor((u0 - a0) / C); i < Math.ceil((u1 - a0) / C); i++) if (occ[j * nx + i]) return false; return true; };
      r.doors.filter(d => d.side === side).forEach(d => Wl.mark(d.a - 0.3, d.b + 0.3, 0, d.h + 0.4)); walls[side] = Wl; });
    const frame = (Wl, u, y0, w, h, m, fw) => { const N = [Wl.n[0], 0, Wl.n[1]], R = [N[2], 0, -N[0]], x = Wl.ax === 'x' ? u : Wl.fixed, z = Wl.ax === 'x' ? Wl.fixed : u, hw = w / 2, y1 = y0 + h, dep = 0.09;
      const at = (a, y, d) => [x + R[0] * a + N[0] * d, y, z + R[2] * a + N[2] * d], uv = m.uv || [0, 1, 1, 1, 1, 0, 0, 0];
      quad(m.id, at(-hw, y0, dep), at(hw, y0, dep), at(hw, y1, dep), at(-hw, y1, dep), N, uv);
      const bar = (a0, a1, ya, yb, d0, d1) => { const p = at(a0, ya, d0), q = at(a1, yb, d1); box('gold', Math.min(p[0], q[0]), ya, Math.min(p[2], q[2]), Math.max(p[0], q[0]), yb, Math.max(p[2], q[2]), 3); };
      giltFrame(at, R, N, hw, y0, y1, fw, dep, 'gilt');
      quad('shadow', at(-hw - fw - 0.25, y0 - fw - 0.35, 0.006), at(hw + fw + 0.25, y0 - fw - 0.35, 0.006), at(hw + fw + 0.25, y1 + fw + 0.15, 0.006), at(-hw - fw - 0.25, y1 + fw + 0.15, 0.006), N, [0, 1, 1, 1, 1, 0, 0, 0]);
      return { x, z, N, R, y0, hw }; };
    // the pictures we know were there: big ones high and central as in Martini's print, portraits near the eye
    S.works.slice().sort((p, q) => q.w * q.h - p.w * p.h).forEach(w => { const Wl = walls[w.wall], fw = Math.min(0.3, 0.06 + 0.03 * Math.max(w.w, w.h)), m = 0.06, tgt = w.h > 2 ? 4.3 : w.h > 1.15 ? 2.9 : 1.75, mid = (Wl.a0 + Wl.a1) / 2;
      let best = null, bs = 1e9; for (let u = Wl.a0 + w.w / 2 + fw + m; u <= Wl.a1 - w.w / 2 - fw - m; u += 0.1) for (let y = yMin + fw + m; y + w.h + fw + m <= top; y += 0.1) {
        const sc = Math.abs(y + w.h / 2 - tgt) + 0.22 * Math.abs(u - mid) + (w.h < 1.2 ? 0.25 * Math.abs(y - 0.95) : 0); if (sc >= bs) continue;
        if (Wl.free(u - w.w / 2 - fw - m, u + w.w / 2 + fw + m, y - fw - m, y + w.h + fw + m)) { bs = sc; best = [u, y]; } }
      if (!best) { console.warn('salon: no room for', w.id); return; }
      Wl.mark(best[0] - w.w / 2 - fw - 0.04, best[0] + w.w / 2 + fw + 0.04, best[1] - fw - 0.04, best[1] + w.h + fw + 0.04);
      mat('ps:' + w.id, placeholder(w), { em: 0.86, clamp: true }); const g = frame(Wl, best[0], best[1], w.w, w.h, { id: 'ps:' + w.id }, fw);
      Object.assign(w, { x: g.x, z: g.z, nn: g.N, r: g.R, y0: g.y0, cy: g.y0 + w.h / 2, fw }); });
    // everything else on the walls: canvases we cannot name, packed into what is left
    const sizes = [[1.6, 1.2], [1.2, 1.5], [1.0, 0.8], [0.8, 1.0], [0.7, 0.55], [0.55, 0.7], [1.4, 1.0], [0.9, 0.7], [0.5, 0.6], [0.45, 0.38], [2.0, 1.4], [0.6, 0.5]]; let fk = 0;
    Object.values(walls).forEach(Wl => { for (let pass = 0; pass < 3; pass++) for (let y = yMin + 0.12; y < top - 0.3; y += 0.1) for (let u = Wl.a0 + 0.2; u < Wl.a1 - 0.2; u += 0.1) {
      const order = sizes.slice().sort(() => rnd() - 0.5).sort((p, q) => q[0] * q[1] * (y > 5 ? 1.6 : 1) - p[0] * p[1]);
      for (const [sw, sh] of order) { const fw = Math.min(0.14, 0.045 + 0.022 * Math.max(sw, sh)), m = 0.05; if (pass < 2 && sw * sh < 0.3) continue;
        if (!Wl.free(u - fw - m, u + sw + fw + m, y - fw - m, y + sh + fw + m)) continue;
        Wl.mark(u - fw - 0.03, u + sw + fw + 0.03, y - fw - 0.03, y + sh + fw + 0.03); const k = (sw > sh * 1.15 ? [0, 3, 6, 2, 5] : sw < sh * 0.95 ? [1, 4, 7] : [2, 5, 8, 0])[(fk++) % (sw > sh * 1.15 ? 5 : sw < sh * 0.95 ? 3 : 4)], ou = rnd() * 0.4, ov = rnd() * 0.4;
        frame(Wl, u + sw / 2, y, sw, sh, { id: 'sf' + k, uv: [ou * 0.4, 0.88 + ov * 0.3, 0.6 + ou * 0.4, 0.88 + ov * 0.3, 0.6 + ou * 0.4, ov * 0.3, ou * 0.4, ov * 0.3] }, fw); break; } } });
    // the crowd: Martini's print is full of visitors, so the room fills
    for (let i = 0; i < 26; i++) { const x = r.x0 + 1.6 + rnd() * (r.x1 - r.x0 - 3.2), z = r.z0 + 1.6 + rnd() * (r.z1 - r.z0 - 3.2); if (Math.hypot(x - 59.6, z - 46.15) < 1.2) continue; people.push({ room: r.id, x, z, v: (rnd() * 8) | 0, h: 1.55 + rnd() * 0.25, era: S.year }); } }
  G.salonImage = (w, img) => { const m = mats['ps:' + w.id]; if (m) upload(m.tex, fit(img, 1024 * (small ? 0.6 : 1))); };
  G.salonNear = () => { if (!G.salon || G.era !== G.salon.year || inner) return null; let best = null, bd = 1e9; G.salon.works.forEach(w => { if (w.x == null) return; const dx = w.x - cam.x, dz = w.z - cam.z, d = Math.hypot(dx, dz);
      const face = -(dx * w.nn[0] + dz * w.nn[2]) / (d || 1), look = (Math.sin(cam.yaw) * dx - Math.cos(cam.yaw) * dz) / (d || 1); if (d < 7 && face > 0.3 && look > 0.8 && d - look < bd) { bd = d - look; best = w; } }); return best; };
  G.setEra = y => { G.era = y || null; };
  G.goTo = (x, z, yaw, pitch, done) => { if (inner || entering) return; if (insp) G.inspect(null); glideTo(x, z, yaw, pitch, done); };
  function placeholder(w) { const c = cv(8, 8), x = c.getContext('2d'); x.fillStyle = '#2a2420'; x.fillRect(0, 0, 8, 8); return c; }
  const white = mkTex((() => { const c = cv(2, 2), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); return c; })(), false);
  G.depthOn = true;
  G.setDepth = (w, img) => { const m = mats['p:' + w.id]; if (!m) return; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    m.depth = t; m.work = w; w.depthImg = img; w.pom = Math.min(0.7, 0.08 + 0.07 * Math.max(w.w, w.h)); };
  G.setImage = (w, img) => { const m = mats['p:' + w.id]; if (!m) return; upload(m.tex, fit(img, (w.featured ? 1536 : 1024) * (small ? 0.6 : 1))); w.img = img; };
  /* photographic surfaces (CC0, Poly Haven), tinted to each room's colour; the procedural ones stand in until they load */
  G.loadSurfaces = dir => {
    const load = n => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error(n)); im.src = dir + n; });
    const tint = (img, hex, gain) => { const c = cv(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); if (!hex && !gain) return c;
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data, t = hex ? [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) : null; let mean = 0;
      for (let i = 0; i < p.length; i += 4) mean += 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; mean /= p.length / 4;
      for (let i = 0; i < p.length; i += 4) { if (t) { const l = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) / mean, f = 1 + (l - 1) * 0.9; p[i] = t[0] * f; p[i + 1] = t[1] * f; p[i + 2] = t[2] * f; }
        else { p[i] *= gain; p[i + 1] *= gain; p[i + 2] *= gain; } }
      x.putImageData(d, 0, 0); return c; };
    const specs = [['floor', 'herringbone_parquet', null, 0.86, 0.8, 0.9], ['floorStone', 'marble_01', '#b9b0a2', 0.8, 0.7, 0.6], ['wallPale', 'beige_wall_001', '#cdc5b6', 0, 1, 0.9], ['wallRed', 'quatrefoil_jacquard_fabric', '#7b2329', 0, 2, 0.6], ['wallNavy', 'beige_wall_001', '#1f2c46', 0, 1, 0.9], ['wallPlum', 'quatrefoil_jacquard_fabric', '#55323c', 0, 2, 0.6], ['wallSlate', 'beige_wall_001', '#4d4f52', 0, 1, 0.9], ['wallInk', 'beige_wall_001', '#1c1d21', 0, 1, 0.9], ['wallStone', 'floor_tiles_04', '#d9d0bb', 0, 1.9, 0.8],
      ['wallGrey', 'beige_wall_001', '#b4a996', 0, 1, 0.9], ['ashlar', 'floor_tiles_04', null, 0.95, 1.9, 1], ['limestone', 'marble_01', null, 0.95, 1, 0.8], ['riser', 'marble_01', null, 0.68, 1, 0.8]];
    return Promise.all(specs.map(([m, name, hex, gain, uvs, ns]) => Promise.all([load(name + '-d.jpg'), load(name + '-n.jpg')]).then(([d, n]) => { const M = mats[m]; if (!M) return;
      upload(M.tex, tint(d, hex, gain)); M.nrm = mkTex(n, true); M.uvs = uvs; M.ns = ns; }).catch(e => console.warn('surface', e.message)))); };
  G.setWorkCanvas = (w, c) => { const m = mats['p:' + w.id]; if (m) upload(m.tex, c); };

  /* ---------- camera ---------- */
  const cam = { x: 0, z: 26, yaw: 0, pitch: 0.1, eye: 1.65, fov: 1.05, fy: 0 }; let tyaw = 0, tpitch = 0.1, vx = 0, vz = 0, bob = 0, stepAcc = 0;
  const keys = {}; let glide = null;
  const inR = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  const canWalk = (x, z) => walk.some(r => inR(r, x, z)) && !blocked.some(r => inR(r, x, z));
  function roomAt(x, z) { let best = ROOMS[0], bd = 1e9; for (const r of ROOMS) { if (inR(r, x, z)) return r; const dx = Math.max(r.x0 - x, 0, x - r.x1), dz = Math.max(r.z0 - z, 0, z - r.z1), d = dx * dx + dz * dz; if (d < bd) { bd = d; best = r; } } return best; }
  const LINKS = [['greathall', 'masters', [[0, 9.7]], 'z'], ['greathall', 'dendur', [[-11.3, 19]], 'x'], ['masters', 'dutch', [[0, -8.3]], 'z'], ['masters', 'modern', [[-18.3, 0]], 'x'], ['masters', 'american', [[18.3, 0]], 'x']];
  function route(fx, fz, tx, tz) { const A = roomAt(fx, fz).id, Bq = roomAt(tx, tz).id, pts = [];
    if (A !== Bq) { const prev = { [A]: null }, q = [A]; while (q.length) { const c = q.shift(); if (c === Bq) break; LINKS.forEach(l => { const o = l[0] === c ? l[1] : l[1] === c ? l[0] : null; if (o && !(o in prev)) { prev[o] = [c, l]; q.push(o); } }); }
      const chain = []; let c = Bq; while (prev[c]) { chain.unshift([prev[c][0], c, prev[c][1]]); c = prev[c][0]; } let px = fx, pz = fz;
      chain.forEach(([from, to, l]) => { const door = l[2].slice().sort((a, b) => Math.hypot(a[0] - px, a[1] - pz) + Math.hypot(a[0] - tx, a[1] - tz) - Math.hypot(b[0] - px, b[1] - pz) - Math.hypot(b[0] - tx, b[1] - tz))[0];
        const fr = ROOMS.find(r => r.id === from), cx = (fr.x0 + fr.x1) / 2, cz = (fr.z0 + fr.z1) / 2, s = l[3] === 'x' ? Math.sign(cx - door[0]) : Math.sign(cz - door[1]);
        const a = l[3] === 'x' ? [door[0] + s * 1.5, door[1]] : [door[0], door[1] + s * 1.5], b = l[3] === 'x' ? [door[0] - s * 1.5, door[1]] : [door[0], door[1] - s * 1.5]; pts.push(a, b); px = b[0]; pz = b[1]; }); }
    pts.push([tx, tz]); const out = []; let px = fx, pz = fz;
    pts.forEach(p => { if ((pz - 33.4) * (p[1] - 33.4) < 0) { const t = (33.4 - pz) / (p[1] - pz), xi = px + (p[0] - px) * t;
        if (Math.abs(xi) < 5.2) { const sx = (Math.abs(px) > Math.abs(p[0]) ? Math.sign(px) : Math.sign(p[0])) || 1; out.push([sx * 6.6, pz < 33.4 ? 31.6 : 35.2], [sx * 6.6, pz < 33.4 ? 35.2 : 31.6]); } }
      out.push(p); px = p[0]; pz = p[1]; }); return out; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function glideTo(tx, tz, yaw, pitch, done) {
    if (reduce) { cam.x = tx; cam.z = tz; if (yaw != null) { cam.yaw = tyaw = yaw; cam.pitch = tpitch = pitch || 0; } done && done(); return; }
    const pts = [[cam.x, cam.z]].concat(route(cam.x, cam.z, tx, tz)), seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    glide = { pts, seg, total, yaw, pitch: pitch || 0, done, dur: Math.max(1.4, Math.min(10, total / 5.5 + 1)), t: 0 }; }
  const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  let insp = null;
  function inspectStep(dt) { const I = insp, w = I.w; I.t += dt; I.idle += dt;
    const amp = Math.max(0.35, Math.min(2.4, w.view.dist * 0.32 + w.w * 0.08));
    if (I.idle > 1.6) { I.ta = Math.sin((I.t - I.t0) * 0.42) * amp * 0.8; I.tb = Math.sin((I.t - I.t0) * 0.29) * 0.22; } else I.t0 = I.t - Math.asin(Math.max(-1, Math.min(1, I.ta / (amp * 0.8)))) / 0.42;
    I.ta = Math.max(-amp, Math.min(amp, I.ta)); I.tb = Math.max(-0.5, Math.min(0.6, I.tb));
    const k = Math.min(1, dt * 3); I.boost += (1.6 - I.boost) * Math.min(1, dt * 1.5); I.a += (I.ta - I.a) * k; I.b += (I.tb - I.b) * k;
    const d = Math.max(1.1, w.view.dist * 0.82), tx = w.x + w.nn[0] * d + w.r[0] * I.a, tz = w.z + w.nn[2] * d + w.r[2] * I.a, te = Math.min(2.2, Math.max(1.35, 1.65 + I.b));
    const kp = Math.min(1, dt * 2.6); cam.x += (tx - cam.x) * kp; cam.z += (tz - cam.z) * kp; cam.eye += (te - cam.eye) * kp;
    const dx = w.x - cam.x, dz = w.z - cam.z, ty = Math.atan2(dx, -dz), tp = Math.atan2(w.cy - cam.eye, Math.hypot(dx, dz));
    cam.yaw += angDiff(ty, cam.yaw) * kp; cam.pitch += (tp - cam.pitch) * kp; tyaw = cam.yaw; tpitch = cam.pitch; }
  G.inspect = w => { glide = null; vx = vz = 0; insp = w ? { w, a: 0, b: 0, ta: 0, tb: 0, t: 0, t0: 0, idle: 0, boost: 1 } : null; if (!w) { tyaw = cam.yaw; tpitch = cam.pitch; } G.onInspect && G.onInspect(w); };
  G.inspecting = () => insp && insp.w;
  function step(dt) {
    if (G.film) return;
    if (inner) { innerStep(dt); return; }
    if (entering) { enterStep(dt); return; }
    cam.fy += (floorAt(cam.x, cam.z) - cam.fy) * Math.min(1, dt * 9);
    if (insp) { const moving = Math.hypot(G.joy.x, G.joy.y) > 0.25 || ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown'].some(k => keys[k]);
      if (moving) G.inspect(null); else { inspectStep(dt); return; } }
    if (glide && Math.hypot(G.joy.x, G.joy.y) > 0.25) { glide = null; tyaw = cam.yaw; tpitch = cam.pitch; }
    if (glide) { const g = glide; g.t += dt; const u = Math.min(1, g.t / g.dur), e = u * u * u * (u * (u * 6 - 15) + 10); let s = e * g.total, i = 0; const ox = cam.x, oz = cam.z;
      while (i < g.seg.length - 1 && s > g.seg[i]) { s -= g.seg[i]; i++; } const a = g.pts[i], b = g.pts[i + 1], f = g.seg[i] ? s / g.seg[i] : 1;
      cam.x = a[0] + (b[0] - a[0]) * f; cam.z = a[1] + (b[1] - a[1]) * f; const remain = g.total * (1 - e); let ty, tp = 0;
      if (g.yaw != null && (remain < 3.5 || g.total < 0.3)) { ty = g.yaw; tp = g.pitch; } else ty = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
      const k = Math.min(1, dt * 3.2); cam.yaw += angDiff(ty, cam.yaw) * k; cam.pitch += (tp - cam.pitch) * k; tyaw = cam.yaw; tpitch = cam.pitch; walked(Math.hypot(cam.x - ox, cam.z - oz));
      if (u >= 1) { if (g.yaw != null) { cam.yaw = tyaw = g.yaw; cam.pitch = tpitch = g.pitch; } glide = null; g.done && g.done(); } return; }
    if (keys.ArrowLeft) tyaw -= 1.6 * dt; if (keys.ArrowRight) tyaw += 1.6 * dt;
    const kl = Math.min(1, dt * 12); cam.yaw += (tyaw - cam.yaw) * kl; cam.pitch += (tpitch - cam.pitch) * kl;
    const sp = keys.ShiftLeft || keys.ShiftRight ? 6 : 3, f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - G.joy.y, st = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + G.joy.x;
    const wx = (Math.sin(cam.yaw) * f + Math.cos(cam.yaw) * st) * sp, wz = (-Math.cos(cam.yaw) * f + Math.sin(cam.yaw) * st) * sp, kv = Math.min(1, dt * 7); vx += (wx - vx) * kv; vz += (wz - vz) * kv;
    if (Math.abs(vx) + Math.abs(vz) > 0.01) { const nx = cam.x + vx * dt, nz = cam.z + vz * dt, ox = cam.x, oz = cam.z;
      if (canWalk(nx, nz)) { cam.x = nx; cam.z = nz; } else if (canWalk(nx, cam.z)) { cam.x = nx; vz = 0; } else if (canWalk(cam.x, nz)) { cam.z = nz; vx = 0; } else { vx = vz = 0; } walked(Math.hypot(cam.x - ox, cam.z - oz)); }
    cam.eye += (1.65 + Math.sin(bob * 4.2) * 0.022 - cam.eye) * Math.min(1, dt * 10);
  }
  function walked(d) { if (d <= 0) return; bob += d; stepAcc += d; if (stepAcc > 0.72) { stepAcc = 0; G.onStep && G.onStep(); } }

  /* ---------- framebuffers ---------- */
  let fb = null;
  const HDR = !!gl.getExtension('EXT_color_buffer_float'); G.hdr = HDR; gl.getExtension('OES_texture_float_linear');
  function target(w, h, linear) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (HDR) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, w, h }; }
  function setupFB(w, h) { if (fb) { [fb.ms, fb.res.f, fb.a.f, fb.b.f].forEach(f => gl.deleteFramebuffer(f)); [fb.res.t, fb.a.t, fb.b.t].forEach(t => gl.deleteTexture(t)); [fb.rc, fb.rd].forEach(r => gl.deleteRenderbuffer(r)); }
    const s = small ? 0 : Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), ms = gl.createFramebuffer(), rc = gl.createRenderbuffer(), rd = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, HDR ? gl.RGBA16F : gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    const q = (v) => Math.max(2, Math.round(v / 4)); fb = { ms, rc, rd, res: target(w, h), a: target(q(w), q(h)), b: target(q(w), q(h)), w, h }; }

  /* ---------- dynamic geometry: visitors and dust ---------- */
  const dynVao = gl.createVertexArray(), dynBuf = gl.createBuffer(); gl.bindVertexArray(dynVao); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
  const motes = []; for (let i = 0; i < 240; i++) motes.push([rnd() * 16, rnd() * 6, rnd() * 16, 0.006 + rnd() * 0.01, rnd() * 6.28]);
  function dyn(verts) { gl.bindVertexArray(dynVao); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, verts.length / 8); }
  function bill(out, cx, y0, cz, hw, hh, R, Uv, n, u0, u1) { const p = (a, b) => [cx + R[0] * a + Uv[0] * b, y0 + R[1] * a + Uv[1] * b, cz + R[2] * a + Uv[2] * b];
    const A = p(-hw, 0), Bv = p(hw, 0), C = p(hw, hh), D = p(-hw, hh), v = (q, u, w) => out.push(q[0], q[1], q[2], n[0], n[1], n[2], u, w); v(A, u0, 1); v(Bv, u1, 1); v(C, u1, 0); v(A, u0, 1); v(C, u1, 0); v(D, u0, 0); }

  /* ---------- render ---------- */
  let VP, V, time = 0, fade = 1; G.setFade = f => { fade = f; };
  function useMat(m, dim) {
    if (m.depth && G.depthOn) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.depth); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(scene.u.uPom, m.work.pom * (insp && insp.w === m.work ? insp.boost : 1)); gl.uniform3fv(scene.u.uTR, m.work.r); gl.uniform2f(scene.u.uWH, m.work.w, m.work.h);
      gl.uniform1i(scene.u.uSteps, small ? 14 : Math.min(40, 18 + Math.round(m.work.pom * 40))); }
    else gl.uniform1f(scene.u.uPom, 0); gl.uniform1f(scene.u.uEm, m.em); gl.uniform1f(scene.u.uSpec, m.spec); gl.uniform1f(scene.u.uMet, m.met || 0); gl.uniform1f(scene.u.uAO, m.ao); gl.uniform1f(scene.u.uOp, m.op); gl.uniform1f(scene.u.uDim, dim);
    gl.uniform1f(scene.u.uMode, m.kind === 'floor' ? 1 : (m.kind === 'blend' || m.kind === 'add') ? 2 : m.kind === 'cut' ? 3 : 0); gl.bindTexture(gl.TEXTURE_2D, m.tex);
    gl.uniform1f(scene.u.uEmK, HDR && dim >= 1 ? (m.emk || 1) : 1); gl.uniform1f(scene.u.uUVS, m.uvs || 1);
    if (m.nrm) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, m.nrm); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(scene.u.uNS, m.ns || 1); } else gl.uniform1f(scene.u.uNS, 0); }
  function setRoom(id) { id = id.split('@')[0]; const l = lightsBy[id], r = ROOMS.find(q => q.id === id); gl.uniform4fv(scene.u.uL, l.L); gl.uniform3fv(scene.u.uLC, l.C); gl.uniform1i(scene.u.uNL, l.n); gl.uniform3fv(scene.u.uAmb, amb[id]);
    if (r && !r.custom) { gl.uniform4f(scene.u.uRoom, r.x0, r.x1, r.z0, r.z1); gl.uniform2f(scene.u.uRoomY, 0, r.h - COVE); } else gl.uniform4f(scene.u.uRoom, 1, 0, 0, 0); }
  function draw(dt) {
    time += dt || 0.016; const dpr = Math.min(small ? 1.3 : 2, window.devicePixelRatio || 1), w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } if (!fb || fb.w !== w || fb.h !== h) setupFB(w, h);
    const aspect = w / h; G.aspect = aspect;
    if (inner) { drawInner(w, h, aspect); post(w, h); return; }
    const ey = cam.eye + cam.fy, fov = cam.fov * (aspect < 1 ? 1.2 : 1); V = view([cam.x, ey, cam.z], cam.yaw, cam.pitch); VP = mul(perspective(fov, aspect, 0.08, 260), V.m); G.fovNow = fov;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.ms); gl.viewport(0, 0, w, h); gl.clearColor(0.03, 0.026, 0.022, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE);
    gl.useProgram(scene.p); gl.uniformMatrix4fv(scene.u.uVP, false, VP); gl.uniform3f(scene.u.uCam, cam.x, ey, cam.z); gl.uniform1f(scene.u.uInner, 0); gl.uniform1f(scene.u.uHDR, HDR ? 1 : 0); gl.uniform1i(scene.u.uT, 0); gl.uniform1i(scene.u.uD, 1); gl.uniform1i(scene.u.uN, 2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, white); gl.activeTexture(gl.TEXTURE0);
    const here = roomAt(cam.x, cam.z).id, vis = id => { const k = id.indexOf('@'); return k < 0 || (id.slice(k + 1) === 'now' ? !G.era : G.era === id.slice(k + 1)); };
    const pass = (ys, kinds, dim) => { gl.uniform1f(scene.u.uYS, ys); let lr = null; for (const b of G.batches) { const m = mats[b.m]; if (!kinds.includes(m.kind) || (b.ppl && !G.people) || !vis(b.room) || (ys < 0 && b.room === 'escalier')) continue; if (b.room !== lr) { setRoom(b.room); lr = b.room; } useMat(m, dim); gl.bindVertexArray(b.vao);
      if (b.idx) gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_INT, 0); else gl.drawArrays(gl.TRIANGLES, 0, b.n); } };
    const mirror = cam.fy > -0.3;
    const folk = (ys, dim) => { if (!G.people) return; gl.uniform1f(scene.u.uYS, ys); useMat(mats.people, dim); let lr = null; const nrm = [-V.f[0], 0, -V.f[2]], R = [Math.cos(cam.yaw), 0, Math.sin(cam.yaw)];
      for (const r of ROOMS) { if (!vis(r.id) || (ys < 0 && r.custom)) continue; const out = []; people.forEach(p => { if (p.room === r.id && (p.era ? p.era === G.era : !(G.era && p.room === 'carre')) && Math.hypot(p.x - cam.x, p.z - cam.z) > 0.9) bill(out, p.x, p.y || 0, p.z, p.h * 0.19, p.h, R, [0, 1, 0], nrm, p.v / 8, (p.v + 1) / 8); }); if (out.length) { setRoom(r.id); dyn(out); } } };
    gl.disable(gl.BLEND); if (mirror) pass(-1, ['opaque', 'cut'], 0.8);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); pass(1, ['floor'], 1);
    gl.disable(gl.BLEND); pass(1, ['opaque', 'cut'], 1);
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); pass(1, ['blend'], 1); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); pass(1, ['add'], 1);
    { const out = [], wrapN = (v, c) => c + ((((v - c) % 16) + 16) % 16) - 8;   // dust drifting in the light
      for (const m of motes.slice(0, 80)) { const x = wrapN(m[0] + Math.sin(time * 0.07 + m[4]) * 0.5, cam.x), y = (m[1] + time * 0.8 * m[3]) % 6, z = wrapN(m[2] + Math.cos(time * 0.05 + m[4]) * 0.5, cam.z);
        if (Math.hypot(x - cam.x, z - cam.z) > 1.6) bill(out, x, y + 0.2 + floorAt(x, z), z, m[3], m[3] * 2, V.r, V.u, [0, 1, 0], 0, 1); }
      setRoom(here); gl.uniform1f(scene.u.uYS, 1); useMat(mats.dot, 1); dyn(out); }
    gl.depthMask(true); gl.disable(gl.BLEND);
    post(w, h);
  }
  function post(w, h) {
    // resolve, bloom, grade
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb.res.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null);
    const fsq = (prog, tgt, tex) => { gl.bindFramebuffer(gl.FRAMEBUFFER, tgt ? tgt.f : null); gl.viewport(0, 0, tgt ? tgt.w : w, tgt ? tgt.h : h); gl.useProgram(prog.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.u.uT, 0); };
    fsq(pBright, fb.a, fb.res.t); gl.uniform1f(pBright.u.uHDR, HDR ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (let i = 0; i < (small ? 1 : 2); i++) { const s = i + 1; fsq(pBlur, fb.b, fb.a.t); gl.uniform2f(pBlur.u.uD, s / fb.a.w, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); fsq(pBlur, fb.a, fb.b.t); gl.uniform2f(pBlur.u.uD, 0, s / fb.a.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    fsq(pFinal, null, fb.res.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fb.a.t); gl.uniform1i(pFinal.u.uB, 1); gl.uniform1f(pFinal.u.uTime, time % 10); gl.uniform1f(pFinal.u.uBloom, HDR ? 0.9 : 0.55); gl.uniform1f(pFinal.u.uFade, fade); gl.uniform1f(pFinal.u.uHDR, HDR ? 1 : 0); gl.uniform1f(pFinal.u.uExp, G.exposure || 1.25); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  }

  /* ---------- inside a painting: a layered relief built from its depth map ---------- */
  let inner = null, entering = null;
  const IN = { F: 2.6, D: 6, fov: 0.7 };   // far things sit up to 4x the picture plane's distance
  function grid(W, H) { const c = cv(W, H); return [c, c.getContext('2d', { willReadFrequently: true })]; }
  function pushPull(rgb, wt, W, H) {          // fill holes in a masked image from its surroundings
    const levels = [{ rgb, wt, W, H }];
    while (levels[levels.length - 1].W > 1 || levels[levels.length - 1].H > 1) { const p = levels[levels.length - 1], W2 = Math.max(1, Math.ceil(p.W / 2)), H2 = Math.max(1, Math.ceil(p.H / 2)), r2 = new Float32Array(W2 * H2 * 3), w2 = new Float32Array(W2 * H2);
      for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) { const i = y * p.W + x, j = (y >> 1) * W2 + (x >> 1), w = p.wt[i]; w2[j] += w; r2[j * 3] += p.rgb[i * 3] * w; r2[j * 3 + 1] += p.rgb[i * 3 + 1] * w; r2[j * 3 + 2] += p.rgb[i * 3 + 2] * w; }
      for (let j = 0; j < W2 * H2; j++) if (w2[j] > 0) { r2[j * 3] /= w2[j]; r2[j * 3 + 1] /= w2[j]; r2[j * 3 + 2] /= w2[j]; w2[j] = Math.min(1, w2[j]); }
      levels.push({ rgb: r2, wt: w2, W: W2, H: H2 }); }
    for (let l = levels.length - 2; l >= 0; l--) { const p = levels[l], c = levels[l + 1];
      for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) { const i = y * p.W + x, w = p.wt[i]; if (w >= 1) continue;
        const fx = Math.min(c.W - 1, Math.max(0, (x + 0.5) / 2 - 0.5)), fy = Math.min(c.H - 1, Math.max(0, (y + 0.5) / 2 - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(c.W - 1, x0 + 1), y1 = Math.min(c.H - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
        for (let k = 0; k < 3; k++) { const v = (c.rgb[(y0 * c.W + x0) * 3 + k] * (1 - ax) + c.rgb[(y0 * c.W + x1) * 3 + k] * ax) * (1 - ay) + (c.rgb[(y1 * c.W + x0) * 3 + k] * (1 - ax) + c.rgb[(y1 * c.W + x1) * 3 + k] * ax) * ay;
          p.rgb[i * 3 + k] = p.rgb[i * 3 + k] * w + v * (1 - w); } p.wt[i] = 1; } }
    return levels[0].rgb; }
  /* The painting is split into a few cut-out layers at natural breaks in its depth (like a theatre set or a
     multiplane camera). Each layer keeps the painting undistorted; parts hidden behind nearer layers are filled in
     from their surroundings, so a little of what was behind can show as you move. */
  function buildInner(w) {
    const a = w.w / w.h, R = small ? 640 : 1024, TW = a >= 1 ? R : Math.max(16, Math.round(R * a)), TH = a >= 1 ? Math.max(16, Math.round(R / a)) : R, n = TW * TH;
    const [, px] = grid(TW, TH); px.imageSmoothingQuality = 'high'; px.drawImage(w.img, 0, 0, TW, TH); const P = px.getImageData(0, 0, TW, TH).data;
    const [, dx] = grid(TW, TH); dx.imageSmoothingQuality = 'high'; dx.drawImage(w.depthImg, 0, 0, TW, TH); const dd = dx.getImageData(0, 0, TW, TH).data, Dp = new Float32Array(n);
    for (let i = 0; i < n; i++) Dp[i] = dd[i * 4] / 255;
    // cuts at the emptiest points of the depth histogram, so layers part where objects part
    const HB = 64, hist = new Float32Array(HB); for (let i = 0; i < n; i++) hist[Math.min(HB - 1, (Dp[i] * HB) | 0)]++;
    for (let pass = 0; pass < 3; pass++) { const c = hist.slice(); for (let i = 0; i < HB; i++) { let s2 = 0, k = 0; for (let j = -2; j <= 2; j++) if (i + j >= 0 && i + j < HB) { s2 += c[i + j]; k++; } hist[i] = s2 / k; } }
    const cand = []; for (let i = 4; i < HB - 4; i++) if (hist[i] <= hist[i - 1] && hist[i] <= hist[i + 1]) cand.push(i); cand.sort((p, q) => hist[p] - hist[q]);
    const cuts = []; for (const c of cand) { if (cuts.length >= 4) break; if (cuts.every(k => Math.abs(k - c) >= 7)) cuts.push(c); }
    if (cuts.length < 2) { const sorted = Float32Array.from(Dp).sort(); [0.3, 0.55, 0.8].forEach(q => { const b = Math.round(sorted[Math.floor(q * (n - 1))] * HB); if (cuts.every(k => Math.abs(k - b) >= 5)) cuts.push(b); }); }
    const cv2 = cuts.map(c => (c + 0.5) / HB).sort((p, q) => p - q), bin = new Uint8Array(n); let K = cv2.length + 1, bands = null;
    for (let i = 0; i < n; i++) { let b = 0; while (b < cv2.length && Dp[i] >= cv2[b]) b++; bin[i] = b; }
    const dmin = 1 / IN.F, mult = d => 1 / (dmin + d * (1 - dmin)), Hp = 2 * IN.D * Math.tan(IN.fov / 2), Wp = Hp * a, M = 0.45;
    /* A real scene, where the picture gives us a horizon: the painter's eye is a camera at eye height above flat ground.
       Every row below the horizon then has a known distance to the ground, which calibrates the depth map into metres. */
    const SC = (typeof SCENE !== 'undefined' && SCENE[w.id]) || {}; let MT = null;
    if (SC.hz != null) { const T = Math.tan((SC.fov || 40) * Math.PI / 360), e = SC.eye || 1.6, far = SC.far || 80, hz = SC.hz; let A, B;
      if (SC.near) { B = 1 / far; A = 1 / SC.near - B; }
      else { const xs = [], ys = [], row = new Float32Array(Math.ceil(TW / 3));
        for (let y = Math.ceil((hz + 0.05) * TH); y < TH; y += 2) { let c = 0; for (let x = 0; x < TW; x += 3) row[c++] = Dp[y * TW + x]; const r = row.subarray(0, c).slice().sort(); xs.push(r[Math.floor(c * 0.12)]); ys.push(((y + 0.5) / TH - hz) * 2 * T / e); }
        const wts = xs.map(() => 1); A = 0; B = 1 / far;
        if (xs.length > 6) for (let it = 0; it < 8; it++) { let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; xs.forEach((x, i) => { const q = wts[i]; sw += q; sx += q * x; sy += q * ys[i]; sxx += q * x * x; sxy += q * x * ys[i]; });
          const den = sw * sxx - sx * sx; if (Math.abs(den) < 1e-9) break; A = (sw * sxy - sx * sy) / den; B = (sy - A * sx) / sw;
          xs.forEach((x, i) => { const r = (ys[i] - (A * x + B)) / Math.max(0.02, ys[i]); wts[i] = 1 / (1 + (r / 0.25) * (r / 0.25) * (r < 0 ? 4 : 1)); }); }
        if (!(A > 0)) { B = 1 / far; A = 1 / 4 - B; } }
      const inv = d => Math.max(1 / far, A * d + B), sorted = Float32Array.from(Dp).sort(), zn = 1 / inv(sorted[Math.floor(n * 0.97)]), zm = 1 / inv(sorted[Math.floor(n * 0.5)]);
      const aT = Math.atan(hz * 2 * T), aB = Math.atan((hz - 1) * 2 * T), reach = SC.reach || Math.max(0.5, zn * 0.42);
      MT = { T, e, hz, far, inv, A, B, zn, zm, p0: (aT + aB) / 2, half: (aT - aB) / 2, reach, xh: SC.side || reach * 0.45 }; }
    if (MT) { /* the scene's own layers: 0 the far distance and sky, 1 the ground, 2+ whatever stands up from the ground */
      const gk = 2 * MT.T / MT.e, oh = new Float32Array(48); let on = 0;
      const forced = new Uint8Array(n);
      (SC.up || []).forEach(([u0, v0, u1, v1, tone]) => { // a figure the depth map missed: stand it up where its feet touch the ground
        const x0 = Math.round(u0 * TW), x1 = Math.round(u1 * TW), y0 = Math.round(v0 * TH), y1 = Math.min(TH - 1, Math.round(v1 * TH)), dF = Math.min(1, Math.max(0, ((v1 - MT.hz) * gk - MT.B) / MT.A)), L = i => P[i * 4] * 0.3 + P[i * 4 + 1] * 0.6 + P[i * 4 + 2] * 0.1;
        let m = 0, c = 0; for (let x = x0; x < x1; x++) { m += L(y0 * TW + x) + L(y1 * TW + x); c += 2; } for (let y = y0; y < y1; y++) { m += L(y * TW + x0) + L(y * TW + x1 - 1); c += 2; } m /= c;
        const hit = new Uint8Array(n); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * TW + x, l = L(i); if (tone === 'light' ? l > m * 1.15 : l < m * 0.85) hit[i] = 1; }
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { let c2 = 0; for (let b = -2; b <= 2; b++) for (let a2 = -2; a2 <= 2; a2++) c2 += hit[Math.min(TH - 1, Math.max(0, y + b)) * TW + Math.min(TW - 1, Math.max(0, x + a2))]; if (c2 >= 5) { const i = y * TW + x; forced[i] = 1; Dp[i] = dF; } } });
      const endRun = (x, y0, y1) => { const len = y1 - y0 + 1; if (len < 4) return; const q = Math.max(2, Math.min(6, len >> 2)); let dB = 0, dT = 0; for (let j = 0; j < q; j++) { dB += Dp[(y1 - j) * TW + x]; dT += Dp[(y0 + j) * TW + x]; } dB /= q; dT /= q;
        const r = MT.inv(dT) / MT.inv(dB); if (r > 0.6 && r < 1.5) for (let y = y0; y <= y1; y++) if (!forced[y * TW + x]) Dp[y * TW + x] = dB; };   // upright things stand at the distance of their feet; slopes keep their slope
      for (let x = 0; x < TW; x++) { let obj = false, izo = 0, rs = -1; // down each column: what stands up keeps its own distance, right down to its feet
        for (let y = 0; y < TH; y++) { const gv = ((y + 0.5) / TH - MT.hz) * gk, i = y * TW + x, iz = MT.inv(Dp[i]); let b;
          if (forced[i]) b = 2; else if (gv <= 0) { b = iz > 2.2 / MT.far ? 2 : 0; obj = false; }
          else if (SC.flat) b = 1; else if (iz > gv * 1.3) { b = 2; izo = obj ? izo * 0.9 + iz * 0.1 : iz; obj = true; }
          else if (obj && iz < izo * 1.12 && iz > izo * 0.8) b = 2; else { b = 1; obj = false; }
          if (gv <= 0 && b === 2) { obj = true; izo = iz; }
          bin[i] = b; if (b === 2 && rs < 0) rs = y; else if (b !== 2 && rs >= 0) { endRun(x, rs, y - 1); rs = -1; } }
        if (rs >= 0) endRun(x, rs, TH - 1); }
      for (let i = 0; i < n; i++) if (bin[i] === 2) { oh[Math.min(47, (Dp[i] * 48) | 0)]++; on++; }
      const oc = []; if (on > n * 0.01) { for (let pass = 0; pass < 2; pass++) { const c = oh.slice(); for (let i = 0; i < 48; i++) oh[i] = ((c[i - 1] || 0) + c[i] * 2 + (c[i + 1] || 0)) / 4; }
        let lo2 = 0, hi2 = 47; while (lo2 < 47 && oh[lo2] < on * 0.002) lo2++; while (hi2 > 0 && oh[hi2] < on * 0.002) hi2--; const mean = on / Math.max(1, hi2 - lo2 + 1), cd = [];
        for (let i = lo2 + 3; i <= hi2 - 3; i++) if (oh[i] <= oh[i - 1] && oh[i] <= oh[i + 1] && oh[i] < mean * 0.6) cd.push(i); cd.sort((p, q) => oh[p] - oh[q]);
        for (const c of cd) { if (oc.length >= 3) break; if (oc.every(k => Math.abs(k - c) >= 5)) oc.push(c); } }
      const ocv = oc.map(c => (c + 0.5) / 48).sort((p, q) => p - q); if (ocv.length) for (let i = 0; i < n; i++) if (bin[i] === 2) { let b = 0; while (b < ocv.length && Dp[i] >= ocv[b]) b++; bin[i] = 2 + b; }
      { // how far you may walk depends on how close the nearest standing thing is: the nearer it is, the sooner its edges tear
        const zs = []; for (let i = 0; i < n; i += 5) if (bin[i] >= 2) { const gv = (((i / TW) | 0) + 0.5) / TH; zs.push(1 / Math.max(MT.inv(Dp[i]), (gv - MT.hz) * gk)); }
        zs.sort((p, q) => p - q); MT.zObj = zs.length > 40 ? zs[Math.floor(zs.length * 0.04)] : MT.zm;
        if (!SC.reach) MT.reach = Math.min(2.4, Math.max(0.25, MT.zObj * 0.3)); if (!SC.side) MT.xh = Math.min(0.8, Math.max(0.06, MT.zObj * 0.07)); }
      K = 3 + ocv.length; bands = [[0, 1], [0, 1]]; for (let b = 0; b <= ocv.length; b++) bands.push([b ? ocv[b - 1] : 0, b < ocv.length ? ocv[b] : 1]); }
    const place = (u, v, d, k) => { // where a point of the picture sits in the scene
      if (!MT) { const m = mult(d) * (1 + 0.004 * (K - k)); return [(u - 0.5) * Wp * m, (0.5 - v) * Hp * m, -IN.D * m]; }
      const gv = (v - MT.hz) * 2 * MT.T / MT.e; let iz = k === 1 || v > 1 ? Math.max(gv, 1 / MT.far) : Math.max(MT.inv(d), gv);
      const z = (1 + 0.004 * (K - k)) / iz; return [(u - 0.5) * 2 * MT.T * a * z, (MT.hz - v) * 2 * MT.T * z, -z]; };
    const ownDepth = k => { // a layer's own depth, spread outward from its own pixels, so its edges do not lean back toward what is behind
      const W1 = GW + 1, H1 = GH + 1, rg = new Float32Array(W1 * H1 * 3), wg = new Float32Array(W1 * H1);
      for (let y = 0; y < TH; y += 2) for (let x = 0; x < TW; x += 2) { const i = y * TW + x; if (bin[i] !== k) continue; const j = Math.round(y / TH * GH) * W1 + Math.round(x / TW * GW); rg[j * 3] += Dp[i]; wg[j]++; }
      for (let j = 0; j < W1 * H1; j++) if (wg[j] > 0) { rg[j * 3] /= wg[j]; wg[j] = 1; }
      const o = new Float32Array(W1 * H1); for (let j = 0; j < o.length; j++) o[j] = wg[j] ? rg[j * 3] : -1;
      for (let pass = 0; pass < 4; pass++) { const c = o.slice(); for (let y = 0; y < H1; y++) for (let x = 0; x < W1; x++) { const j = y * W1 + x, v0 = c[j]; if (v0 < 0) continue; let sum = v0 * 2, cn = 2;
        for (const q of [x > 0 ? j - 1 : -1, x < W1 - 1 ? j + 1 : -1, y > 0 ? j - W1 : -1, y < H1 - 1 ? j + W1 : -1]) if (q >= 0 && c[q] >= 0 && Math.abs(c[q] - v0) < 0.1) { sum += c[q]; cn++; } o[j] = sum / cn; } }
      for (let it = 0; it < W1 + H1; it++) { let left = 0; const c = o.slice(); for (let y = 0; y < H1; y++) for (let x = 0; x < W1; x++) { const j = y * W1 + x; if (c[j] >= 0) continue;
        const m = Math.max(x > 0 ? c[j - 1] : -1, x < W1 - 1 ? c[j + 1] : -1, y > 0 ? c[j - W1] : -1, y < H1 - 1 ? c[j + W1] : -1); if (m >= 0) o[j] = m; else left++; } if (!left) break; }
      for (let j = 0; j < o.length; j++) if (o[j] < 0) o[j] = 0; return o; };
    // a smoothed depth for gentle relief within each layer
    const GS = MT ? 5 : 8, GW = Math.max(8, Math.round(TW / GS)), GH = Math.max(8, Math.round(TH / GS)), [, gx] = grid(GW + 1, GH + 1); gx.filter = 'blur(1px)'; gx.drawImage(w.depthImg, 0, 0, GW + 1, GH + 1);
    const gd = gx.getImageData(0, 0, GW + 1, GH + 1).data, G = new Float32Array((GW + 1) * (GH + 1)); for (let i = 0; i < G.length; i++) G[i] = gd[i * 4] / 255;
    const layers = [], small4 = 4, SW = Math.ceil(TW / small4), SH = Math.ceil(TH / small4), Rd = Math.ceil(0.06 * Math.max(TW, TH) / small4);
    let fogC = [0, 0, 0];
    for (let k = 0; k < K; k++) {
      let cnt = 0; for (let i = 0; i < n; i++) if (bin[i] === k) cnt++; if (cnt < n * 0.004 && k > 0) continue;
      const lo = bands ? bands[k][0] : k === 0 ? 0 : cv2[k - 1], hi = bands ? bands[k][1] : k === K - 1 ? 1 : cv2[k], Gk = MT && k > 1 ? ownDepth(k) : G, rgb = new Float32Array(n * 3), wt = new Float32Array(n);
      for (let i = 0; i < n; i++) { rgb[i * 3] = P[i * 4]; rgb[i * 3 + 1] = P[i * 4 + 1]; rgb[i * 3 + 2] = P[i * 4 + 2]; wt[i] = bin[i] === k ? 1 : 0; }
      const fill = pushPull(rgb, wt, TW, TH), al = new Float32Array(n);
      if (k === 0) al.fill(1);
      else { // own pixels, plus a margin behind nearer layers so moving reveals filled-in background, not holes
        const sm = new Uint8Array(SW * SH); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (bin[y * TW + x] === k) sm[((y / small4) | 0) * SW + ((x / small4) | 0)] = 1;
        const t1 = new Uint8Array(SW * SH), t2 = new Uint8Array(SW * SH);
        for (let y = 0; y < SH; y++) { let last = -1e9; for (let x = 0; x < SW; x++) { if (sm[y * SW + x]) last = x; t1[y * SW + x] = x - last <= Rd ? 1 : 0; } last = 1e9; for (let x = SW - 1; x >= 0; x--) { if (sm[y * SW + x]) last = x; if (last - x <= Rd) t1[y * SW + x] = 1; } }
        for (let x = 0; x < SW; x++) { let last = -1e9; for (let y = 0; y < SH; y++) { if (t1[y * SW + x]) last = y; t2[y * SW + x] = y - last <= Rd ? 1 : 0; } last = 1e9; for (let y = SH - 1; y >= 0; y--) { if (t1[y * SW + x]) last = y; if (last - y <= Rd) t2[y * SW + x] = 1; } }
        for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x; al[i] = bin[i] === k || (bin[i] > k && t2[((y / small4) | 0) * SW + ((x / small4) | 0)]) ? 1 : 0; }
        const tmp = new Float32Array(n);   // feather the cut edge by a couple of pixels
        for (let p = 0; p < 2; p++) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x; tmp[i] = (al[i] * 2 + (x > 0 ? al[i - 1] : al[i]) + (x < TW - 1 ? al[i + 1] : al[i])) / 4; }
          for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x; al[i] = (tmp[i] * 2 + (y > 0 ? tmp[i - TW] : tmp[i]) + (y < TH - 1 ? tmp[i + TW] : tmp[i])) / 4; } } }
      const img = new ImageData(TW, TH); for (let i = 0; i < n; i++) { img.data[i * 4] = fill[i * 3]; img.data[i * 4 + 1] = fill[i * 3 + 1]; img.data[i * 4 + 2] = fill[i * 3 + 2]; img.data[i * 4 + 3] = Math.round(al[i] * 255); }
      if (k === 0) { let r = 0, g = 0, b = 0, c = 0; for (let x = 0; x < TW; x += 2) for (const y of [0, TH - 1]) { const i = (y * TW + x) * 3; r += fill[i]; g += fill[i + 1]; b += fill[i + 2]; c++; } fogC = [r / c / 255 * 0.6, g / c / 255 * 0.6, b / c / 255 * 0.6]; }
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const wrap = gl.MIRRORED_REPEAT; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      // the layer's surface: on its rays from the eye, with relief kept inside the layer's own depth band
      const eu = k === 0 || MT ? Math.max(M, (2.7 / a - 1) / 2 + 0.25) : 0.14, ev = k === 0 || MT ? Math.max(M, (2.7 * a - 1) / 2 + 0.25) : 0.14, nx = Math.round(GW * (1 + 2 * eu)), ny = Math.round(GH * (1 + 2 * ev)), V = new Float32Array((nx + 1) * (ny + 1) * 8), I = new Uint32Array(nx * ny * 6);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = -eu + (1 + 2 * eu) * i / nx, v = -ev + (1 + 2 * ev) * j / ny;
        const gx2 = Math.min(GW, Math.max(0, Math.round(u * GW))), gy2 = Math.min(GH, Math.max(0, Math.round(v * GH))), d = Math.min(hi, Math.max(lo, Gk[gy2 * (GW + 1) + gx2]));
        const out = Math.max(0, -u, u - 1, -v, v - 1) / M, P3 = place(u, v, d, k);
        V.set([P3[0], P3[1], P3[2], 0, MT ? Math.min(1, Math.pow(out * 5, 1.3)) : k === 0 ? Math.min(1, out * out * 1.6) : 0, 0, u, v], (j * (nx + 1) + i) * 8); }
      let q = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const kk = j * (nx + 1) + i; I.set([kk, kk + 1, kk + nx + 2, kk, kk + nx + 2, kk + nx + 1], q); q += 6; }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([p, c, of]) => { gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, c, gl.FLOAT, false, 32, of); });
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindVertexArray(null);
      layers.push({ vao, n: I.length, bufs: [vb, ib], tex: t });
      if (k === 1 && MT && MT.hz < 1) { // the ground carries on under your feet, below the bottom of the picture
        const ft = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, new ImageData(new Uint8ClampedArray(P.buffer.slice(0)), TW, TH)); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
        const fx = 40, fy = 28, v1 = 1.95, FV = new Float32Array((fx + 1) * (fy + 1) * 8), FI = new Uint32Array(fx * fy * 6);
        for (let j = 0; j <= fy; j++) for (let i = 0; i <= fx; i++) { const u = -eu + (1 + 2 * eu) * i / fx, v = 0.999 + (v1 - 0.999) * Math.pow(j / fy, 1.6), P3 = place(u, Math.max(v, 1.0001), 0, 1), o2 = Math.max(Math.pow(Math.max(0, -u, u - 1) / M * 5, 1.3), Math.pow((v - 1) / (v1 - 1), 2) * 1.3);
          FV.set([P3[0], P3[1], P3[2], 0, Math.min(1, o2), 0, u, v], (j * (fx + 1) + i) * 8); }
        let q2 = 0; for (let j = 0; j < fy; j++) for (let i = 0; i < fx; i++) { const kk = j * (fx + 1) + i; FI.set([kk, kk + 1, kk + fx + 2, kk, kk + fx + 2, kk + fx + 1], q2); q2 += 6; }
        const fvao = gl.createVertexArray(); gl.bindVertexArray(fvao); const fvb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fvb); gl.bufferData(gl.ARRAY_BUFFER, FV, gl.STATIC_DRAW);
        [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([p, c, of]) => { gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, c, gl.FLOAT, false, 32, of); });
        const fib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, fib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, FI, gl.STATIC_DRAW); gl.bindVertexArray(null);
        layers.push({ vao: fvao, n: FI.length, bufs: [fvb, fib], tex: ft }); } }
    { // a soft dark window at the picture plane: you look through the frame, and the cut edges of the layers never show
      const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), id = x.createImageData(S, S), fu = 0.035 / a * Math.min(a, 1), fv = 0.035 * Math.max(a, 1) / Math.max(a, 1);
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = (i + 0.5) / S, v = (j + 0.5) / S, e = Math.min(Math.min(u, 1 - u) / Math.max(fu, 0.02), Math.min(v, 1 - v) / Math.max(fv, 0.02)) - 0.25, q = 1 - Math.min(1, Math.max(0, e)), o = (j * S + i) * 4;
        id.data[o] = id.data[o + 1] = id.data[o + 2] = 0; id.data[o + 3] = Math.round(255 * q * q * (3 - 2 * q)); }
      x.putImageData(id, 0, 0); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const zW = -IN.D * 0.995, B = 12, us = [-B, -0.001, 1.001, 1 + B], V = new Float32Array(16 * 8), Ix = [];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) V.set([(us[i] - 0.5) * Wp * 0.995, (0.5 - us[j]) * Hp * 0.995, zW, 0, 1, 0, us[i], us[j]], (j * 4 + i) * 8);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const k = j * 4 + i; Ix.push(k, k + 1, k + 5, k, k + 5, k + 4); }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([p, c, of]) => { gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, c, gl.FLOAT, false, 32, of); });
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(Ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
      var win = { vao, n: Ix.length, bufs: [vb, ib], tex: t }; }
    const p0 = MT ? MT.p0 : 0;
    return { w, a, Wp, Hp, layers, win, fog: fogC, MT, SC, p0, cam: { x: 0, y: 0, z: 0, yaw: 0, pitch: p0 }, tyaw: 0, tpitch: p0, idle: 0, t: 0 }; }
  function freeInner(I) { [...I.layers, I.win].forEach(L => { gl.deleteVertexArray(L.vao); L.bufs.forEach(b => gl.deleteBuffer(b)); gl.deleteTexture(L.tex); }); }
  const fitK = (a, aspect) => Math.min(1.8, Math.max(1, Math.sqrt(a / aspect)));   // whole picture in view; on a narrow screen, step back a little
  function innerFov(aspect) { return 2 * Math.atan(Math.tan(inner.MT ? inner.MT.half : IN.fov / 2) * fitK(inner.a, aspect) * 1.02); }
  function innerStep(dt) { const I = inner, c = I.cam; I.t += dt; I.idle += dt;
    const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - G.joy.y, st = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + G.joy.x;
    if (keys.ArrowLeft) I.tyaw -= 0.8 * dt; if (keys.ArrowRight) I.tyaw += 0.8 * dt;
    if (I.MT) { const R = I.MT; if (Math.abs(f) + Math.abs(st) > 0.05) { I.idle = 0; const sp = 1.3; c.x += (Math.sin(c.yaw) * f + Math.cos(c.yaw) * st) * sp * dt; c.z += (-Math.cos(c.yaw) * f + Math.sin(c.yaw) * st) * sp * dt; walked(dt * 1.2); }
      else if (I.idle > 2.2) { c.z += (-R.reach * 0.3 - c.z) * Math.min(1, dt * 0.1); I.tyaw = Math.sin(I.t * 0.23) * 0.09; I.tpitch = I.p0 + Math.sin(I.t * 0.17) * 0.03; c.x += (Math.sin(I.t * 0.19) * R.xh * 0.25 - c.x) * Math.min(1, dt * 0.3); }
      c.x = Math.max(-R.xh, Math.min(R.xh, c.x)); c.z = Math.max(-R.reach, Math.min(0.25, c.z)); c.y += (Math.sin(I.t * 0.31) * 0.02 - c.y) * Math.min(1, dt * 0.5);
      I.tyaw = Math.max(-0.28, Math.min(0.28, I.tyaw)); I.tpitch = Math.max(I.p0 - 0.15, Math.min(I.p0 + 0.15, I.tpitch)); const k = Math.min(1, dt * 4); c.yaw += (I.tyaw - c.yaw) * k; c.pitch += (I.tpitch - c.pitch) * k; return; }
    if (Math.abs(f) + Math.abs(st) > 0.05) { I.idle = 0; const sp = 1.6; c.x += (Math.sin(c.yaw) * f + Math.cos(c.yaw) * st) * sp * dt; c.z += (-Math.cos(c.yaw) * f + Math.sin(c.yaw) * st) * sp * dt; }
    else if (I.idle > 2.2) { c.z += (-IN.D * 0.12 - c.z) * Math.min(1, dt * 0.12); I.tyaw = Math.sin(I.t * 0.23) * 0.07; I.tpitch = Math.sin(I.t * 0.17) * 0.03; c.x += (Math.sin(I.t * 0.19) * I.Wp * 0.02 - c.x) * Math.min(1, dt * 0.3); }
    c.x = Math.max(-I.Wp * 0.09, Math.min(I.Wp * 0.09, c.x)); c.z = Math.max(-IN.D * 0.3, Math.min(0.2, c.z)); c.y += (Math.sin(I.t * 0.31) * I.Hp * 0.015 - c.y) * Math.min(1, dt * 0.5);
    I.tyaw = Math.max(-0.2, Math.min(0.2, I.tyaw)); I.tpitch = Math.max(-0.15, Math.min(0.15, I.tpitch)); const k = Math.min(1, dt * 4); c.yaw += (I.tyaw - c.yaw) * k; c.pitch += (I.tpitch - c.pitch) * k;
    if (Math.abs(f) + Math.abs(st) > 0.05) walked(dt * 1.2); }
  function drawInner(w, h, aspect) { const I = inner, c = I.cam, fov = innerFov(aspect);
    V = view([c.x, c.y, c.z], c.yaw, c.pitch); VP = mul(perspective(fov, aspect, 0.05, 500), V.m); G.fovNow = fov;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.ms); gl.viewport(0, 0, w, h); gl.clearColor(I.fog[0], I.fog[1], I.fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.useProgram(scene.p); gl.uniformMatrix4fv(scene.u.uVP, false, VP); gl.uniform3f(scene.u.uCam, c.x, c.y, c.z);
    gl.uniform1f(scene.u.uYS, 1); gl.uniform1f(scene.u.uInner, 1); gl.uniform1f(scene.u.uHDR, HDR ? 1 : 0); gl.uniform1f(scene.u.uEmK, 1); gl.uniform1f(scene.u.uUVS, 1); gl.uniform1f(scene.u.uNS, 0); gl.uniform1f(scene.u.uPom, 0); gl.uniform1f(scene.u.uDim, 1); gl.uniform4f(scene.u.uFogC, I.fog[0], I.fog[1], I.fog[2], I.MT ? 0.22 : 0.5); if (I.MT) gl.uniform2f(scene.u.uFogR, I.MT.zm * 1.5, I.MT.far * 1.02); else gl.uniform2f(scene.u.uFogR, IN.D * 1.2, IN.D * IN.F * 1.15);
    { const S = I.SC, z4 = [0, 0, 0, 0], fl = S.flow || [0.0016, 0, 0, 1], q = G.still ? 0 : 1; gl.uniform1f(scene.u.uTime, I.t % 3600); gl.uniform4f(scene.u.uFlow, fl[0] * q, (fl[1] || 0) * q, fl[2] || 0, fl[3] == null ? 1 : fl[3]);
      gl.uniform4fv(scene.u.uWater, S.water ? [S.water[0], S.water[1], S.water[2] * q, 0] : z4); gl.uniform4fv(scene.u.uTw, S.twinkle ? [S.twinkle[0] * q, S.twinkle[1], S.twinkle[2], S.twinkle[3] || 0.6] : z4); gl.uniform4fv(scene.u.uDap, S.dapple ? [S.dapple[0], S.dapple[1], S.dapple[2] * q, S.dapple[3] || 9] : z4); }
    gl.activeTexture(gl.TEXTURE0); gl.uniform1i(scene.u.uT, 0);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    for (const L of I.MT ? I.layers : [...I.layers, I.win]) { gl.bindTexture(gl.TEXTURE_2D, L.tex); gl.bindVertexArray(L.vao); gl.drawElements(gl.TRIANGLES, L.n, gl.UNSIGNED_INT, 0); }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(scene.u.uInner, 0);
    // motes of light drifting through the scene
    const out = [], sp = IN.D * 1.6; for (const m of motes) { const x = c.x + ((m[0] / 16 * sp + Math.sin(time * 0.07 + m[4]) * 0.4 - c.x) % sp + sp) % sp - sp / 2, y = c.y + ((m[1] / 6 * sp * 0.6 + time * m[3] * 4) % (sp * 0.6)) - sp * 0.3,
      z = c.z - ((m[2] / 16 * sp * 1.4 + time * 0.05) % (sp * 1.4)) - 0.3; if (Math.hypot(x - c.x, y - c.y, z - c.z) > 1.4) bill(out, x, y, z, m[3] * 2.2, m[3] * 4.4, V.r, V.u, [0, 1, 0], 0, 1); }
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); setRoom(G.roomAt ? (G.roomAt(cam.x, cam.z) || {}).id || 'greathall' : 'greathall'); useMat(mats.dot, 1); gl.uniform1f(scene.u.uOp, 0.55); dyn(out); gl.depthMask(true); gl.disable(gl.BLEND); }
  // walking up to the canvas, then through it
  function enterStep(dt) { const E = entering; E.t += dt; const u = Math.min(1, E.t / E.dur), e = u * u * (3 - 2 * u), w = E.w;
    cam.x = E.from.x + (E.to.x - E.from.x) * e; cam.z = E.from.z + (E.to.z - E.from.z) * e; cam.eye = E.from.eye + (E.to.eye - E.from.eye) * e; cam.fy += (0 - cam.fy) * Math.min(1, dt * 6);
    cam.yaw = E.from.yaw + angDiff(E.to.yaw, E.from.yaw) * e; cam.pitch = E.from.pitch + (0 - E.from.pitch) * e;
    if (!E.flashed && E.t > E.dur - 0.32) { E.flashed = true; G.onFlash && G.onFlash(); }
    if (u >= 1) { entering = null; if (!E.built) E.built = buildInner(w); inner = E.built; G.onInside && G.onInside(w); } }
  G.canEnter = w => !!(w && w.img && w.depthImg);
  G.stepInside = w => { if (!G.canEnter(w) || inner || entering) return; if (insp) { insp = null; G.onInspect && G.onInspect(null); } glide = null;
    const asp = G.aspect || 1.6, fy = cam.fov * (asp < 1 ? 1.2 : 1), ty = Math.tan(fy / 2), dc = Math.max(0.6, (w.h / 2) / ty * fitK(w.w / w.h, asp) * 0.98);
    entering = { w, t: 0, dur: 2.1, from: { x: cam.x, z: cam.z, eye: cam.eye + cam.fy, yaw: cam.yaw, pitch: cam.pitch }, to: { x: w.x + w.nn[0] * dc, z: w.z + w.nn[2] * dc, eye: w.cy, yaw: Math.atan2(-w.nn[0], w.nn[2]) } };
    cam.eye = cam.eye + cam.fy; cam.fy = 0; setTimeout(() => { if (entering && entering.w === w && !entering.built) entering.built = buildInner(w); }, 30); };
  G.leaveInside = (instant) => { if (!inner) return; const I = inner, w = I.w;
    const done = () => { inner = null; freeInner(I); cam.x = w.view.x; cam.z = w.view.z; cam.eye = 1.65; cam.fy = 0; cam.yaw = tyaw = w.view.yaw; cam.pitch = tpitch = w.view.pitch; vx = vz = 0; G.onInside && G.onInside(null); };
    if (instant) return done(); G.onFlash && G.onFlash(); setTimeout(done, 300); };
  G.enterInsideNow = w => { if (inner) { freeInner(inner); inner = null; } if (!G.canEnter(w)) return null; inner = buildInner(w); return inner.cam; };
  G.innerInfo = () => inner && (inner.MT ? { D: inner.MT.reach * 2.6, Wp: inner.MT.xh * 9, Hp: 1.2, p0: inner.p0, cam: inner.cam, metric: inner.MT } : { D: IN.D, Wp: inner.Wp, Hp: inner.Hp, p0: 0, cam: inner.cam });
  G.isInside = () => !!inner;

  /* ---------- picking ---------- */
  function pick(px, py) { const nx = (px / canvas.clientWidth) * 2 - 1, ny = 1 - (py / canvas.clientHeight) * 2, t = Math.tan(G.fovNow / 2), o = [cam.x, cam.eye + cam.fy, cam.z];
    const d = [0, 1, 2].map(i => V.f[i] + V.r[i] * nx * t * G.aspect + V.u[i] * ny * t); let best = null, bt = 1e9;
    WORKS.forEach(w => { const q = w.quad; if (!q || (G.era && w.room === 'carre')) return; const den = d[0] * q.n[0] + d[2] * q.n[2]; if (den >= -1e-4) return; const tt = ((q.c[0] - o[0]) * q.n[0] + (q.c[2] - o[2]) * q.n[2]) / den; if (tt <= 0 || tt > bt) return;
      const hx = o[0] + d[0] * tt - q.c[0], hy = o[1] + d[1] * tt - q.c[1], hz = o[2] + d[2] * tt - q.c[2], a = hx * q.r[0] + hz * q.r[2]; if (Math.abs(a) <= q.hw + 0.3 && Math.abs(hy) <= q.hh + 0.3) { best = w; bt = tt; } });
    if (best) return { work: best }; if (d[1] < -0.02) { let tt = (cam.fy - o[1]) / d[1]; for (let k = 0; k < 4; k++) { const fx = o[0] + d[0] * tt, fz = o[2] + d[2] * tt; tt = (floorAt(fx, fz) - o[1]) / d[1]; } return { floor: [o[0] + d[0] * tt, o[2] + d[2] * tt] }; } return null; }
  function nearWork() { if (inner || entering) return null; if (insp) return insp.w; let best = null, bd = 1e9; WORKS.forEach(w => { if (!w.view || (G.era && w.room === 'carre')) return; const d = Math.hypot(cam.x - w.view.x, cam.z - w.view.z), facing = Math.sin(cam.yaw) * -w.n[0] + -Math.cos(cam.yaw) * -w.n[1];
      if (d < Math.max(1.6, w.view.dist * 0.5) && facing > 0.5 && d < bd) { bd = d; best = w; } }); return best; }

  /* ---------- input ---------- */
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (G.film) return; canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false }; });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
    if (drag.moved && inner) { inner.tyaw -= dx * 0.0022; inner.tpitch = Math.max(inner.p0 - 0.15, Math.min(inner.p0 + 0.15, inner.tpitch + dy * 0.0022)); inner.idle = 0; return; }
    if (drag.moved && insp) { const s = insp.w.view.dist * 0.004; insp.ta -= dx * s; insp.tb += dy * 0.004; insp.idle = 0; return; }
    if (drag.moved && !glide) { tyaw -= dx * 0.0034; tpitch = Math.max(-0.9, Math.min(1.1, tpitch + dy * 0.0034)); } });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || d.moved || glide || G.film || insp || inner || entering) return; const r = canvas.getBoundingClientRect(), hit = pick(e.clientX - r.left, e.clientY - r.top); if (!hit) return;
    if (hit.work) G.visit(hit.work, nearWork() === hit.work); else if (canWalk(hit.floor[0], hit.floor[1]) && Math.hypot(hit.floor[0] - cam.x, hit.floor[1] - cam.z) < 40) glideTo(hit.floor[0], hit.floor[1]); });
  addEventListener('keydown', e => { if (G.paused || G.film) return; keys[e.code] = true; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (inner && e.code === 'Escape') { G.leaveInside(); return; }
    if (glide && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown'].includes(e.code)) glide = null; if (!inner && (e.code === 'Enter' || e.code === 'Space')) { const w = nearWork(); if (w && !glide) G.onOpen && G.onOpen(w); } });
  addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  /* ---------- public ---------- */
  G.visit = (w, open) => { if (inner || entering) return; if (insp) G.inspect(null); if (open) { G.onOpen && G.onOpen(w); return; } glideTo(w.view.x, w.view.z, w.view.yaw, w.view.pitch); };
  G.cam = cam; G.roomAt = roomAt; G.nearWork = nearWork; G.isGliding = () => !!glide; G.step = step; G.draw = draw;
  G.syncLook = () => { tyaw = cam.yaw; tpitch = cam.pitch; vx = vz = 0; glide = null; };
  G.start = () => { build(); G.ready = true; let last = performance.now();
    (function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (G.paused) return; G.onTick && G.onTick(dt); step(dt); draw(dt); G.onFrame && G.onFrame(); })(last); };
})();
