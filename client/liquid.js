// «ذهب سايل»: واجهة الموقع سائل حقيقي يُحسب على كرت الشاشة (Navier–Stokes).
// العنوان وعربة الشعار مصبوبين من الذهب: تلمسهم فيذوبون ويسيحون، ثم يرجعون يتشكلون من نفس السائل.
// بدون WebGL2/half-float يبقى العنوان HTML العادي ومحرك العربة الخطي. يبنى بـ npm run build:client
const hero = document.querySelector('[data-liquid]');
const canvas = hero?.querySelector('[data-liq-canvas]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection?.saveData;

if (hero && canvas && !saveData) {
  try { start(); } catch (e) { hero.classList.remove('liq-on'); }
}

function start() {
  const gl = canvas.getContext('webgl2', { alpha: false, depth: false, stencil: false, antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return;
  const cbf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  if (!cbf) return;
  gl.getExtension('OES_texture_float_linear');

  const mobile = () => innerWidth < 900;
  const DPR = Math.min(devicePixelRatio || 1, 2);

  // ——— الشيدرات ———
  const VS = `#version 300 es
  precision highp float;
  in vec2 aPos; uniform vec2 tx;
  out vec2 vUv, vL, vR, vT, vB;
  void main(){ vUv = aPos*.5+.5; vL = vUv-vec2(tx.x,0.); vR = vUv+vec2(tx.x,0.); vT = vUv+vec2(0.,tx.y); vB = vUv-vec2(0.,tx.y); gl_Position = vec4(aPos,0.,1.); }`;
  const H = `#version 300 es
  precision highp float; precision highp sampler2D;
  in vec2 vUv, vL, vR, vT, vB; out vec4 o;\n`;

  const FS = {
    splat: H + `uniform sampler2D uT; uniform float aspect, radius; uniform vec3 color; uniform vec2 point;
      void main(){ vec2 p = vUv-point; p.x *= aspect; vec3 s = exp(-dot(p,p)/radius)*color; o = vec4(texture(uT,vUv).xyz+s,1.); }`,
    // دفقة حلقية للخارج عند الضغط: السائل ينفجر من نقطة اللمس
    burst: H + `uniform sampler2D uT; uniform float aspect, radius, force; uniform vec2 point;
      void main(){ vec2 p = vUv-point; p.x *= aspect; float d = length(p)+1e-4; float w = exp(-d*d/radius);
        vec2 v = p/d*w*force; v.x /= aspect; o = vec4(texture(uT,vUv).xy+v,0.,1.); }`,
    advect: H + `uniform sampler2D uVel, uSrc; uniform vec2 tx; uniform float dt, diss;
      void main(){ vec2 c = vUv - dt*texture(uVel,vUv).xy*tx; o = texture(uSrc,c)/(1.+diss*dt); }`,
    // يرجّع الذهب لشكل الحروف: داخل القناع يتعبّى، وبرّاه يذوب ببطء فيبقى أثر سائل
    restore: H + `uniform sampler2D uSrc, uMask; uniform float dt, kIn, kOut, amt;
      void main(){ vec4 d = texture(uSrc,vUv); float m = texture(uMask,vUv).r;
        float k = mix(kOut,kIn,m)*amt; d.r += (m-d.r)*(1.-exp(-k*dt));
        d.g *= exp(-.55*dt); o = vec4(max(d.r,0.),max(d.g,0.),0.,1.); }`,
    curl: H + `uniform sampler2D uVel;
      void main(){ float L=texture(uVel,vL).y, R=texture(uVel,vR).y, T=texture(uVel,vT).x, B=texture(uVel,vB).x; o = vec4(.5*(R-L-T+B),0.,0.,1.); }`,
    vort: H + `uniform sampler2D uVel, uCurl; uniform float curl, dt, t;
      vec2 hash(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453)*2.-1.; }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f);
        return mix(mix(dot(hash(i),f),dot(hash(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(hash(i+vec2(0,1)),f-vec2(0,1)),dot(hash(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
      void main(){ float L=texture(uCurl,vL).x, R=texture(uCurl,vR).x, T=texture(uCurl,vT).x, B=texture(uCurl,vB).x, C=texture(uCurl,vUv).x;
        vec2 f = .5*vec2(abs(T)-abs(B), abs(R)-abs(L)); f /= length(f)+1e-4; f *= curl*C; f.y *= -1.;
        // تيار هادي دايم: الذهب يتنفس حتى بدون لمس
        vec2 q = vUv*vec2(3.,2.)+vec2(t*.04,-t*.03); float e = .01;
        float n0 = noise(q), nx = noise(q+vec2(e,0.)), ny = noise(q+vec2(0.,e));
        vec2 amb = vec2(ny-n0, -(nx-n0))/e*.18;
        vec2 v = texture(uVel,vUv).xy + (f+amb)*dt; o = vec4(clamp(v,-1000.,1000.),0.,1.); }`,
    div: H + `uniform sampler2D uVel;
      void main(){ float L=texture(uVel,vL).x, R=texture(uVel,vR).x, T=texture(uVel,vT).y, B=texture(uVel,vB).y; vec2 C=texture(uVel,vUv).xy;
        if(vL.x<0.) L=-C.x; if(vR.x>1.) R=-C.x; if(vT.y>1.) T=-C.y; if(vB.y<0.) B=-C.y; o = vec4(.5*(R-L+T-B),0.,0.,1.); }`,
    mul: H + `uniform sampler2D uT; uniform float v; void main(){ o = v*texture(uT,vUv); }`,
    pres: H + `uniform sampler2D uP, uDiv;
      void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x, d=texture(uDiv,vUv).x; o = vec4((L+R+B+T-d)*.25,0.,0.,1.); }`,
    grad: H + `uniform sampler2D uP, uVel;
      void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x; vec2 v = texture(uVel,vUv).xy - vec2(R-L,T-B); o = vec4(v,0.,1.); }`,
    // ——— الإظهار: الكثافة ارتفاع، ومنه سطح معدن سائل يعكس بيئة ذهبية ———
    show: H + `uniform sampler2D uDye; uniform vec2 dtx, res, light; uniform float t, aspect, glow;
      vec3 env(vec3 r){ // استوديو وهمي: سقف مضيء، أرض داكنة، وأشرطة ضوء تعطي لمعة المعدن
        float y = r.y*.5+.5; float band = smoothstep(.55,.62,y)*(1.-smoothstep(.70,.80,y)) + .55*smoothstep(.88,.97,y);
        float side = pow(max(0.,r.x*.6+.4),3.)*.5;
        return mix(vec3(.18,.09,.0), vec3(1.,.86,.52), clamp(y*.75+band+side,0.,1.4)); }
      void main(){
        vec2 uv = vUv; vec4 d = texture(uDye,uv);
        float s = 3.2;
        float hL = texture(uDye,uv-vec2(dtx.x*s,0.)).r, hR = texture(uDye,uv+vec2(dtx.x*s,0.)).r;
        float hB = texture(uDye,uv-vec2(0.,dtx.y*s)).r, hT = texture(uDye,uv+vec2(0.,dtx.y*s)).r;
        float h = smoothstep(.30,.50,d.r);
        vec3 n = normalize(vec3((hL-hR)*3.6, (hB-hT)*3.6, .42));
        // الخلفية: زمرد عميق بتدرج، وحبر أخضر فاتح يلمع وين ما مر الإصبع
        vec2 c = (uv-vec2(.5,.55))*vec2(aspect,1.);
        vec3 bg = mix(vec3(.047,.33,.22), vec3(.012,.10,.067), smoothstep(0.,1.05,length(c)));
        float gL = texture(uDye,uv-vec2(dtx.x*2.,0.)).g, gR = texture(uDye,uv+vec2(dtx.x*2.,0.)).g;
        float gB = texture(uDye,uv-vec2(0.,dtx.y*2.)).g, gT = texture(uDye,uv+vec2(0.,dtx.y*2.)).g;
        vec3 gn = normalize(vec3((gL-gR)*3., (gB-gT)*3., 1.));
        vec3 ld = normalize(vec3(light-uv*vec2(1.,1.), .9));
        float gs = pow(max(dot(reflect(-ld,gn),vec3(0,0,1)),0.),24.)*clamp(d.g*2.,0.,1.);
        bg += vec3(.06,.42,.27)*clamp(d.g,0.,.8)*.5 + vec3(.55,1.,.75)*gs*.35;
        // الذهب
        vec3 v = vec3(0,0,1); vec3 r = reflect(-v,n);
        vec3 gold = vec3(1.,.66,.08);
        vec3 col = gold*env(r)*1.08;
        float diff = max(dot(n,ld),0.);
        col *= .55+.6*diff;
        float spec = pow(max(dot(reflect(-ld,n),v),0.),60.);
        col += vec3(1.,.95,.8)*spec*1.25;
        float fres = pow(1.-max(n.z,0.),2.);
        col = mix(col, vec3(.45,.24,.02), fres*.55);
        // حافة داكنة رفيعة تفصل الذهب عن الأخضر وتعطيه سماكة
        float edge = smoothstep(.0,.25,d.r)*(1.-h);
        vec3 outc = mix(bg*(1.-edge*.55), col, h);
        // توهج دافي حول الذهب
        outc += vec3(1.,.62,.1)*smoothstep(.0,.5,d.r)*(1.-h)*.22*glow;
        // حبيبات خفيفة تقتل التدرّج المسطح
        float gr = fract(sin(dot(uv*res+t,vec2(12.9898,78.233)))*43758.5453);
        outc += (gr-.5)*.022;
        o = vec4(outc,1.);
      }`,
  };

  function compile(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const vs = compile(gl.VERTEX_SHADER, VS);
  const P = {};
  for (const k in FS) {
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, FS[k]));
    gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    P[k] = { p, u };
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const HF = gl.HALF_FLOAT;
  function fbo(w, h, ifmt, fmt) {
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, HF, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo');
    return { tex, fb, w, h, tx: [1 / w, 1 / h] };
  }
  const dbl = (w, h, i, f) => { let a = fbo(w, h, i, f), b = fbo(w, h, i, f); return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; } }; };

  let vel, dye, pres, divT, curlT, maskTex, W = 0, Hh = 0;
  const maskCv = document.createElement('canvas'); const mctx = maskCv.getContext('2d');

  function bind(prog, unit, name, tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.u[name], unit); }
  function draw(target) {
    if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb); gl.viewport(0, 0, target.w, target.h); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const use = (k, tx) => { const p = P[k]; gl.useProgram(p.p); if (p.u.tx) gl.uniform2fv(p.u.tx, tx); return p; };

  // ——— قناع الحروف والعربة: نرسم العنوان بنفس خطه ومكانه، والعربة من mark.svg ———
  let markImg = null;
  fetch('/img/mark.svg').then((r) => r.text()).then((t) => {
    const svg = t.replace(/<rect[^>]*006442[^>]*\/>/i, '').replace(/#FFBA1D/gi, '#fff');
    const img = new Image();
    img.onload = () => { markImg = img; buildMask(); };
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  });

  function buildMask() {
    if (!dye) return;
    const dw = dye.r.w, dh = dye.r.h, sx = dw / W, sy = dh / Hh;
    maskCv.width = dw; maskCv.height = dh;
    mctx.clearRect(0, 0, dw, dh);
    mctx.fillStyle = '#fff';
    const hr = hero.getBoundingClientRect();
    hero.querySelectorAll('[data-liq-text]').forEach((el) => {
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      const fs = parseFloat(cs.fontSize);
      // وزن أثقل من HTML: الخط الرفيع ما يصمد قدام السائل
      mctx.font = `400 ${fs * sy}px ${cs.fontFamily}`; mctx.strokeStyle = '#fff'; mctx.lineJoin = 'round'; mctx.lineWidth = fs * sy * .045;
      mctx.direction = 'rtl'; mctx.textAlign = 'right'; mctx.textBaseline = 'alphabetic';
      const txt = el.textContent.trim(); const mt = mctx.measureText(txt);
      const cy = (r.top - hr.top + r.height * .5) * sy;
      const tx0 = (r.right - hr.left) * sx, ty0 = cy + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2;
      mctx.fillText(txt, tx0, ty0); mctx.strokeText(txt, tx0, ty0);
    });
    if (markImg) {
      const m = mobile();
      const size = m ? Math.min(W * .62, Hh * .3) : Math.min(W * .3, Hh * .52);
      const cx = m ? W * .5 : W * .27, cy = m ? Hh * .4 : Hh * .5;
      mctx.drawImage(markImg, (cx - size / 2) * sx, (cy - size / 2) * sy, size * sx, size * sy);
    }
    if (!maskTex) maskTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCv);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  function resize() {
    const r = hero.getBoundingClientRect();
    const w = Math.max(2, Math.round(r.width)), h = Math.max(2, Math.round(r.height));
    if (w === W && h === Hh) return;
    W = w; Hh = h;
    const pr = Math.min(DPR, mobile() ? 2 : 1.5);
    canvas.width = Math.round(w * pr); canvas.height = Math.round(h * pr);
    const sim = mobile() ? 112 : 144;
    const sw = w > h ? Math.round(sim * w / h) : sim, sh = w > h ? sim : Math.round(sim * h / w);
    // دقة الصبغة كافية لحدة الحروف: ~1.5 بكسل لكل بكسل CSS على الجوال
    const k = Math.min((mobile() ? 1.5 : 1.1), 1800 / Math.max(w, h));
    const dw = Math.round(w * k), dh = Math.round(h * k);
    vel = dbl(sw, sh, gl.RG16F, gl.RG); pres = dbl(sw, sh, gl.R16F, gl.RED);
    divT = fbo(sw, sh, gl.R16F, gl.RED); curlT = fbo(sw, sh, gl.R16F, gl.RED);
    dye = dbl(dw, dh, gl.RGBA16F, gl.RGBA);
    buildMask();
  }

  // ——— اللمس والماوس ———
  const ptr = { x: .5, y: .5, dx: 0, dy: 0, moved: false, down: false, seen: false };
  let lightX = .7, lightY = .8;
  function toUv(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; }
  hero.addEventListener('pointermove', (e) => {
    const [x, y] = toUv(e);
    if (ptr.seen) { ptr.dx += (x - ptr.x); ptr.dy += (y - ptr.y); ptr.moved = true; }
    ptr.x = x; ptr.y = y; ptr.seen = true;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { ptr.seen = false; });
  const bursts = [];
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a,button')) return;
    const [x, y] = toUv(e); ptr.x = x; ptr.y = y; ptr.seen = true;
    bursts.push([x, y, 1]);
  });
  hero.querySelector('[data-liq-boost]')?.addEventListener('click', () => {
    bursts.push([.5 + (Math.random() - .5) * .3, .45 + (Math.random() - .5) * .2, 1.6]);
  });

  function splat(target, x, y, c, radius) {
    const p = use('splat', target.r.tx);
    bind(p, 0, 'uT', target.r.tex);
    gl.uniform1f(p.u.aspect, W / Hh); gl.uniform2f(p.u.point, x, y);
    gl.uniform3f(p.u.color, c[0], c[1], c[2]); gl.uniform1f(p.u.radius, radius / 100);
    draw(target.w); target.swap();
  }
  function burst(x, y, f) {
    const p = use('burst', vel.r.tx);
    bind(p, 0, 'uT', vel.r.tex);
    gl.uniform1f(p.u.aspect, W / Hh); gl.uniform2f(p.u.point, x, y);
    gl.uniform1f(p.u.radius, .012 * f); gl.uniform1f(p.u.force, 900 * f);
    draw(vel.w); vel.swap();
    splat(dye, x, y, [.0, .9, 0], .35 * f);
  }

  // ——— حلقة المحاكاة ———
  let t = 0, intro = 0, started = false, visible = true;
  const autoDrops = [];
  function step(dt) {
    t += dt;
    if (started) intro = Math.min(1, intro + dt / 2.4);
    // المقدمة: صبّات ذهب عشوائية تتجمع وتتشكل حروفًا
    if (started && intro < .55 && Math.random() < .5) {
      const x = Math.random(), y = .25 + Math.random() * .6;
      splat(dye, x, y, [.7, .2, 0], .25);
      const a = Math.random() * 6.28; splat(vel, x, y, [Math.cos(a) * 260, Math.sin(a) * 260, 0], .5);
    }
    // بدون لمس: قطرة لطيفة كل كم ثانية تحرك السطح
    if (started && !ptr.seen && Math.random() < dt * .35) {
      const x = .15 + Math.random() * .7, y = .3 + Math.random() * .5, a = Math.random() * 6.28;
      splat(vel, x, y, [Math.cos(a) * 340, Math.sin(a) * 340, 0], .35);
    }
    if (ptr.moved) {
      const f = 5200;
      splat(vel, ptr.x, ptr.y, [ptr.dx * f, ptr.dy * f, 0], mobile() ? .55 : .4);
      const sp = Math.min(1, Math.hypot(ptr.dx, ptr.dy) * 30);
      splat(dye, ptr.x, ptr.y, [.05 * sp, .55 * sp, 0], .22);
      ptr.dx = ptr.dy = 0; ptr.moved = false;
    }
    while (bursts.length) { const b = bursts.shift(); burst(b[0], b[1], b[2]); }

    let p = use('curl', vel.r.tx); bind(p, 0, 'uVel', vel.r.tex); draw(curlT);
    p = use('vort', vel.r.tx); bind(p, 0, 'uVel', vel.r.tex); bind(p, 1, 'uCurl', curlT.tex);
    gl.uniform1f(p.u.curl, 9); gl.uniform1f(p.u.dt, dt); gl.uniform1f(p.u.t, t); draw(vel.w); vel.swap();
    p = use('div', vel.r.tx); bind(p, 0, 'uVel', vel.r.tex); draw(divT);
    p = use('mul', pres.r.tx); bind(p, 0, 'uT', pres.r.tex); gl.uniform1f(p.u.v, .8); draw(pres.w); pres.swap();
    p = use('pres', pres.r.tx); bind(p, 1, 'uDiv', divT.tex);
    for (let i = 0; i < (mobile() ? 14 : 20); i++) { bind(p, 0, 'uP', pres.r.tex); draw(pres.w); pres.swap(); }
    p = use('grad', vel.r.tx); bind(p, 0, 'uP', pres.r.tex); bind(p, 1, 'uVel', vel.r.tex); draw(vel.w); vel.swap();
    p = use('advect', vel.r.tx); bind(p, 0, 'uVel', vel.r.tex); bind(p, 1, 'uSrc', vel.r.tex);
    gl.uniform2fv(p.u.tx, vel.r.tx); gl.uniform1f(p.u.dt, dt); gl.uniform1f(p.u.diss, .9); draw(vel.w); vel.swap();
    p = use('advect', dye.r.tx); bind(p, 0, 'uVel', vel.r.tex); bind(p, 1, 'uSrc', dye.r.tex);
    gl.uniform2fv(p.u.tx, vel.r.tx); gl.uniform1f(p.u.dt, dt); gl.uniform1f(p.u.diss, .05); draw(dye.w); dye.swap();
    if (maskTex) {
      p = use('restore', dye.r.tx); bind(p, 0, 'uSrc', dye.r.tex); bind(p, 1, 'uMask', maskTex);
      gl.uniform1f(p.u.dt, dt); gl.uniform1f(p.u.kIn, 7.5); gl.uniform1f(p.u.kOut, 1.6);
      gl.uniform1f(p.u.amt, intro * intro); draw(dye.w); dye.swap();
    }
  }
  function render() {
    lightX += ((ptr.seen ? ptr.x : .7 + Math.sin(t * .3) * .2) - lightX) * .06;
    lightY += ((ptr.seen ? ptr.y + .25 : .85) - lightY) * .06;
    const p = use('show', dye.r.tx); bind(p, 0, 'uDye', dye.r.tex);
    gl.uniform2fv(p.u.dtx, dye.r.tx); gl.uniform2f(p.u.res, canvas.width, canvas.height);
    gl.uniform2f(p.u.light, lightX, lightY); gl.uniform1f(p.u.t, t % 100); gl.uniform1f(p.u.aspect, W / Hh);
    gl.uniform1f(p.u.glow, intro); draw(null);
  }

  resize();
  hero.classList.add('liq-on');
  let last = performance.now(), raf = 0;
  const manual = window.__LIQ_MANUAL;
  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    step(dt); render();
    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible && !manual) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; kick(); });
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { resize(); }, 150); });
  document.fonts?.ready.then(() => buildMask());

  const begin = () => { started = true; if (reduce) { intro = 1; for (let i = 0; i < 90; i++) step(1 / 30); render(); } else kick(); };
  if (manual) window.__liq = { step: (dt) => { step(dt); render(); }, begin: () => { started = true; }, move: (x, y) => { const r = canvas.getBoundingClientRect(); hero.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + x * r.width, clientY: r.top + y * r.height })); }, tap: (x, y) => bursts.push([x, 1 - y, 1]) };
  else if (document.body.classList.contains('has-intro')) document.addEventListener('intro:done', begin, { once: true });
  else begin();
}
