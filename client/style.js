// «كل جو وله ستايل»: صفحة هبوط بلقطة واحدة مربوطة بالتمرير.
// ندخل من نقطة التاء في «ستايل» → نسيج معطف يمر أمام العدسة → فستان تحت ضوء واحد → طرف القماش تلحقه كرة
// → الكرة تتدحرج على خط ذهبي يصير خط ملعب → الكاميرا ترتفع والخط يرجع تحت الشعار. يبنى بـ npm run build:client
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const root = document.querySelector('[data-style]');
const canvas = root?.querySelector('[data-style-canvas]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const manual = window.__STYLE_MANUAL;

if (root && canvas) {
  try { start(); } catch (e) { root.classList.add('st-nogl'); console.warn(e); }
}

function start() {
  const portrait = () => innerHeight > innerWidth;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, portrait() ? 1.6 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  const bgA = new THREE.Color(0x1b130c), bgB = new THREE.Color(0x050807), bgC = new THREE.Color(0x0a2a1c);
  scene.background = bgA.clone();
  scene.fog = new THREE.Fog(0x1b130c, 6, 22);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 120);
  scene.add(camera);

  const GOLD = new THREE.Color(0xffba1d), WHITE = new THREE.Color(0xf4f1e8);

  // ——— خامات مرسومة بالكود ———
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const tex = (c, rep = 1, srgb = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // صوف هيرنقبون للمعطف
  const tweedCv = cv(512, 512, (g, w, h) => {
    g.fillStyle = '#7a5f42'; g.fillRect(0, 0, w, h);
    const col = 16;
    for (let x = 0; x < w; x += col) for (let y = -col; y < h + col; y += 4) {
      const dir = (x / col) % 2 ? 1 : -1;
      const l = 110 + rnd() * 50;
      g.strokeStyle = `rgba(${l + 40},${l + 10},${l - 40},${.35 + rnd() * .4})`;
      g.lineWidth = 1.4 + rnd();
      g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + col - 2, y + dir * col * .5); g.stroke();
      g.strokeStyle = `rgba(40,26,14,${.25 + rnd() * .3})`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x + 2, y + 3); g.lineTo(x + col - 2, y + 3 + dir * col * .5); g.stroke();
    }
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '230,200,150' : '30,20,10'},${rnd() * .25})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); }
  });
  const tweed = tex(tweedCv, 3), tweedBump = tex(tweedCv, 3, false);

  // صورة المعطف (قناع): كتوف، أكمام، ياقة V، أزرار
  const coatMask = cv(512, 640, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(206, 40); g.quadraticCurveTo(256, 62, 306, 40); // الياقة
    g.lineTo(400, 70); g.quadraticCurveTo(452, 90, 462, 150); // كتف يمين
    g.lineTo(500, 520); g.lineTo(440, 530); g.lineTo(410, 260); // كم يمين
    g.lineTo(418, 620); g.lineTo(94, 620); g.lineTo(102, 260); // الجسم
    g.lineTo(72, 530); g.lineTo(12, 520); g.lineTo(50, 150);
    g.quadraticCurveTo(60, 90, 112, 70); g.closePath(); g.fill();
  });
  const coatDetail = cv(512, 640, (g, w, h) => {
    for (let x = 0; x < 512; x += 256) for (let y = 0; y < 640; y += 256) g.drawImage(tweedCv, x, y, 256, 256);
    g.strokeStyle = 'rgba(30,18,8,.55)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(206, 40); g.lineTo(256, 300); g.lineTo(306, 40); g.stroke(); // ياقة
    g.beginPath(); g.moveTo(256, 300); g.lineTo(256, 620); g.stroke();
    g.fillStyle = '#2a1a0c'; [340, 420, 500].forEach((y) => { g.beginPath(); g.arc(282, y, 9, 0, 7); g.fill(); });
    g.strokeStyle = 'rgba(30,18,8,.4)'; g.lineWidth = 3; g.strokeRect(130, 420, 80, 4); g.strokeRect(302, 420, 80, 4);
  });

  // ——— المرحلة A: الشتاء ———
  const A = new THREE.Group(); scene.add(A);
  const coatGeo = new THREE.PlaneGeometry(2.4, 3, 90, 110);
  const coatBase = coatGeo.attributes.position.array.slice();
  const coatMat = new THREE.MeshStandardMaterial({ map: tex(coatDetail), bumpMap: tex(coatDetail, 1, false), bumpScale: 2.2, roughness: .92, alphaMap: tex(coatMask), alphaTest: .5, side: THREE.DoubleSide, color: 0xd8b98e });
  coatMat.map.wrapS = coatMat.map.wrapT = THREE.ClampToEdgeWrapping; coatMat.map.repeat.set(1, 1);
  coatMat.bumpMap.repeat.set(1, 1); coatMat.alphaMap.repeat.set(1, 1);
  const coat = new THREE.Mesh(coatGeo, coatMat); coat.castShadow = true;
  const coatPivot = new THREE.Group(); coatPivot.position.set(0, 1.55, 0); coat.position.y = -1.5; coatPivot.add(coat); A.add(coatPivot);
  // شماعة ذهبية
  const hanger = new THREE.Mesh(new THREE.TorusGeometry(.5, .018, 8, 40, Math.PI), new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .25 }));
  hanger.rotation.z = 0; hanger.scale.y = .35; hanger.position.y = -.02; coatPivot.add(hanger);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(.07, .014, 8, 20, Math.PI * 1.4), hanger.material); hook.position.y = .2; coatPivot.add(hook);
  const keyA = new THREE.SpotLight(0xffd9a0, 60, 14, .55, .6, 1.5); keyA.position.set(2.5, 4, 4); keyA.target = coat; A.add(keyA);
  const fillA = new THREE.PointLight(0x5a7a5f, 6, 10); fillA.position.set(-3, 1, 2); A.add(fillA);
  // بوكيه المجمع خلف المعطف
  const dot = cv(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const dotTex = new THREE.CanvasTexture(dot);
  const bokeh = [];
  for (let i = 0; i < 46; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: new THREE.Color().setHSL(.1 + rnd() * .05, .8, .55 + rnd() * .2), transparent: true, opacity: .25 + rnd() * .4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.position.set((rnd() - .5) * 18, rnd() * 6 - 1, -6 - rnd() * 8); const k = .3 + rnd() * 1.1; s.scale.set(k, k, 1);
    s.userData = { b: s.position.clone(), sp: .2 + rnd() * .5, ph: rnd() * 6 }; A.add(s); bokeh.push(s);
  }
  const floorA = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x2a1d12, roughness: .6 }));
  floorA.rotation.x = -Math.PI / 2; floorA.position.y = -1.6; A.add(floorA);

  // ——— المرحلة B: المناسبات ———
  const BX = 40;
  const B = new THREE.Group(); B.position.x = BX; scene.add(B);
  const floorB = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: 0x0b0f0d, roughness: .28, metalness: .2 }));
  floorB.rotation.x = -Math.PI / 2; floorB.receiveShadow = true; B.add(floorB);
  // فستان: جسم مخروطي ناعم بخصر ضيق وذيل يتموج
  const prof = [];
  const P = [[0, 0], [.62, 0], [.6, .05], [.5, .35], [.38, .65], [.27, .9], [.2, 1.04], [.15, 1.16], [.165, 1.28], [.2, 1.4], [.19, 1.47], [.12, 1.5], [.0, 1.5]];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6; prof.push(new THREE.Vector2(P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t)); }
  prof.push(new THREE.Vector2(0, 1.64));
  const dressGeo = new THREE.LatheGeometry(prof, 180);
  const dressBase = dressGeo.attributes.position.array.slice();
  const dressMat = new THREE.MeshPhysicalMaterial({ color: 0xb98d4f, roughness: .3, metalness: .15, sheen: 1, sheenColor: new THREE.Color(0xfff0c8), sheenRoughness: .3, clearcoat: .3 });
  const dress = new THREE.Mesh(dressGeo, dressMat); dress.castShadow = true; dress.scale.set(1.15, 1.25, 1.15); B.add(dress);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .5, 12), new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .25 })); neck.position.y = 2.05; neck.scale.y = .6; B.add(neck);
  const spot = new THREE.SpotLight(0xfff1d6, 70, 16, .3, .5, 1.2); spot.position.set(0, 7, .5); spot.target = dress; spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0004; B.add(spot);
  // شعاع الضوء
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { a: { value: .16 } },
    vertexShader: 'varying float vy; varying vec3 vn, vv; void main(){ vy = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); vn = normalize(normalMatrix*normal); vv = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform float a; varying float vy; varying vec3 vn, vv; void main(){ float f = pow(abs(dot(vn,vv)),1.6); gl_FragColor = vec4(vec3(1.,.93,.78)*a*f*(.25+vy*.9),1.); }' });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.05, 2.3, 7, 48, 1, true), beamMat); beam.position.y = 3.5; B.add(beam);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.MeshBasicMaterial({ map: dotTex, color: 0x6a5a40, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = .005; B.add(pool);
  B.add(new THREE.AmbientLight(0x1a2a22, .4));

  // ——— الخط الذهبي: من تحت الفستان إلى الملعب، ويتحول لونه ———
  const CX = BX + 32; // مركز الملعب
  const lineLen = 52;
  const lineGeo = new THREE.PlaneGeometry(lineLen, .07, 400, 1);
  const lineMat = new THREE.ShaderMaterial({
    uniforms: { reveal: { value: 0 }, toWhite: { value: 0 }, back: { value: 0 }, x0: { value: BX + 1 } },
    vertexShader: 'varying float wx; void main(){ vec4 w = modelMatrix*vec4(position,1.); wx = w.x; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float reveal, toWhite, back, x0; varying float wx;
      void main(){ if (wx > x0 + reveal) discard;
        vec3 gold = vec3(1.,.73,.11)*1.6, white = vec3(.96,.95,.9)*1.1;
        float w = smoothstep(${(CX - 12).toFixed(1)}, ${(CX - 7).toFixed(1)}, wx)*toWhite*(1.-back);
        gl_FragColor = vec4(mix(gold, white, w),1.); }`,
  });
  const line = new THREE.Mesh(lineGeo, lineMat); line.rotation.x = -Math.PI / 2; line.position.set(BX + 1 + lineLen / 2, .012, .9); scene.add(line);

  // ——— المرحلة C: الرياضة ———
  const turfCv = cv(1024, 512, (g, w, h) => {
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#1d6b3e' : '#227a47'; g.fillRect(i * w / 12, 0, w / 12 + 1, h); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '120,200,120' : '0,30,10'},${rnd() * .18})`; g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 3); }
    g.strokeStyle = 'rgba(244,241,232,.92)'; g.lineWidth = 5;
    g.strokeRect(20, 20, w - 40, h - 40);
    g.beginPath(); g.arc(w / 2, h / 2, 70, 0, 7); g.stroke();
    g.strokeRect(20, h / 2 - 110, 120, 220); g.strokeRect(w - 140, h / 2 - 110, 120, 220);
    g.fillStyle = 'rgba(244,241,232,.92)'; g.beginPath(); g.arc(w / 2, h / 2, 7, 0, 7); g.fill();
  });
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(34, 17), new THREE.MeshStandardMaterial({ map: tex(turfCv, 1), roughness: .95 }));
  turf.material.map.wrapS = turf.material.map.wrapT = THREE.ClampToEdgeWrapping;
  turf.rotation.x = -Math.PI / 2; turf.rotation.z = Math.PI / 2 * 0; turf.position.set(CX, .006, .9); turf.receiveShadow = true; scene.add(turf);
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.2); sun.position.set(CX - 6, 14, 8); sun.target.position.set(CX, 0, 0); scene.add(sun, sun.target);
  const skyL = new THREE.HemisphereLight(0xcfe8d6, 0x0a2a1c, .0); scene.add(skyL);

  // الكرة: بيضاء بلوحات خضراء ودرزة ذهبية
  const ballCv = cv(1024, 512, (g, w, h) => {
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 3; k++) {
      g.fillStyle = '#0a6a45'; g.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = h / 2 + Math.sin(x / w * 6.283 * 2 + k * 2.1) * h * .28 + (k - 1) * 40; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
      for (let x = w; x >= 0; x -= 8) { const y = h / 2 + Math.sin(x / w * 6.283 * 2 + k * 2.1) * h * .28 + (k - 1) * 40 + 26; g.lineTo(x, y); }
      g.fill();
    }
    g.strokeStyle = '#ffba1d'; g.lineWidth = 7; g.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = h / 2 + Math.cos(x / w * 6.283 * 3) * h * .22; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  });
  const R = .22;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), new THREE.MeshPhysicalMaterial({ map: tex(ballCv, 1), roughness: .35, clearcoat: .8, clearcoatRoughness: .2 }));
  ball.material.map.wrapS = THREE.RepeatWrapping; ball.material.map.repeat.set(1, 1);
  ball.castShadow = true; scene.add(ball);

  // ——— طبقات تمر أمام العدسة (مربوطة بالكاميرا) ———
  const edgeMask = (wavy) => cv(512, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath();
    g.moveTo(w * .08, 0);
    for (let y = 0; y <= h; y += 4) g.lineTo(w * .08 + Math.sin(y / h * 6.28 * wavy) * w * .04, y);
    for (let y = h; y >= 0; y -= 4) g.lineTo(w * .92 + Math.sin(y / h * 6.28 * wavy + 1) * w * .04, y);
    g.fill();
  });
  const wipeGeo = () => new THREE.PlaneGeometry(1, 1, 60, 30);
  const wipeA = new THREE.Mesh(wipeGeo(), new THREE.MeshStandardMaterial({ map: tweed.clone(), bumpMap: tweedBump, bumpScale: 3, roughness: .9, color: 0xd8b98e, alphaMap: new THREE.CanvasTexture(edgeMask(1.5)), alphaTest: .5, side: THREE.DoubleSide, fog: false }));
  wipeA.material.map.repeat.set(4, 2); wipeA.material.map.needsUpdate = true;
  const satinB = new THREE.Mesh(wipeGeo(), new THREE.MeshPhysicalMaterial({ color: 0xe7cf9c, roughness: .3, sheen: 1, sheenColor: new THREE.Color(0xfff0c8), metalness: .15, alphaMap: new THREE.CanvasTexture(edgeMask(2.5)), alphaTest: .5, side: THREE.DoubleSide, fog: false }));
  const lensLight = new THREE.PointLight(0xffe2b0, 3, 3); lensLight.position.set(.4, .5, .2);
  camera.add(wipeA, satinB, lensLight);
  wipeA.visible = satinB.visible = false;

  // ——— مسار الكاميرا ———
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerpV = (a, b, t) => a.clone().lerp(b, t);
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();

  function layout() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = portrait() ? 58 : 38; camera.updateProjectionMatrix();
  }
  layout();
  addEventListener('resize', layout);

  // يشكل طبقة قماش تغطي العدسة؛ k من 0 (يمين برا) إلى 1 (يسار برا)
  function sweep(mesh, k, base, t, dir = 1, tilt = 0) {
    const d = .5, hh = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), ww = hh * camera.aspect;
    mesh.visible = k > 0 && k < 1;
    if (!mesh.visible) return;
    const W = ww * 1.9, H = hh * 1.6;
    mesh.scale.set(W, H, 1);
    mesh.position.set(dir * (ww / 2 + W / 2) * (1 - 2 * k), 0, -d);
    mesh.rotation.z = tilt;
    const pos = mesh.geometry.attributes.position; const arr = pos.array;
    for (let i = 0; i < arr.length; i += 3) {
      const gx = base[i], gy = base[i + 1];
      arr[i + 2] = Math.sin(gx * 9 + t * 1.8) * .035 + Math.sin(gy * 5 + gx * 3 + t) * .02;
    }
    pos.needsUpdate = true; mesh.geometry.computeVertexNormals();
  }
  const wipeBase = wipeA.geometry.attributes.position.array.slice();
  const satinBase = satinB.geometry.attributes.position.array.slice();

  // ——— الحالة حسب التمرير ———
  const ui = {
    intro: root.querySelector('[data-st-intro]'),
    end: root.querySelector('[data-st-end]'),
    caps: [...root.querySelectorAll('[data-st-cap]')],
    svg: root.querySelector('.st-intro-svg'), foot: root.querySelector('.st-intro-foot'),
    vb: (root.querySelector('.st-intro-svg')?.getAttribute('viewBox') || '0 0 1 1').split(' ').map(Number),
    dot: [+(root.querySelector('[data-st-dot]')?.getAttribute('cx') || 0), +(root.querySelector('[data-st-dot]')?.getAttribute('cy') || 0)],
  };
  // على الجوال نكبّر الشعار ليملأ العرض
  if (ui.svg && portrait()) { ui.vb = [ui.vb[0] + 560, ui.vb[1] + 600, ui.vb[2] - 1120, ui.vb[3] - 1200]; ui.svg.setAttribute('viewBox', ui.vb.join(' ')); }
  let target = 0, prog = 0, t = 0;
  const readScroll = () => {
    const r = root.getBoundingClientRect(); const total = r.height - innerHeight;
    target = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  };
  addEventListener('scroll', readScroll, { passive: true }); readScroll();

  function update(p, dt) {
    t += dt;
    const port = portrait();
    // المقدمة: الكاميرا تعبر نقطة التاء
    const zi = ss(0, .1, p);
    if (ui.intro) {
      const s = 1 + Math.pow(zi, 2.6) * 140;
      if (ui.svg) { const [x0, y0, w0, h0] = ui.vb, [dx, dy] = ui.dot; ui.svg.setAttribute('viewBox', `${dx - (dx - x0) / s} ${dy - (dy - y0) / s} ${w0 / s} ${h0 / s}`); }
      if (ui.foot) ui.foot.style.opacity = String(1 - ss(0, .02, p));
      ui.intro.style.opacity = String(1 - ss(.085, .105, p));
      ui.intro.style.visibility = p > .106 ? 'hidden' : 'visible';
    }
    // تأرجح المعطف ونسيجه
    {
      const arr = coatGeo.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = coatBase[i], y = coatBase[i + 1];
        arr[i + 2] = Math.sin(x * 4.2) * .06 + Math.sin(x * 9 + y * 1.5 + t * .9) * .03 * (1.5 - y / 3);
      }
      coatGeo.attributes.position.needsUpdate = true; coatGeo.computeVertexNormals();
      const swing = ss(.2, .29, p);
      coatPivot.rotation.z = Math.sin(t * .6) * .03 - swing * .5;
      coatPivot.rotation.y = Math.sin(t * .4) * .08 + swing * .9;
      coatPivot.position.set(-swing * 1.2, 1.55, swing * 2.6);
      bokeh.forEach((s) => { const u = s.userData; s.position.x = u.b.x + Math.sin(t * u.sp + u.ph) * .4; s.position.y = u.b.y + Math.cos(t * u.sp * .7 + u.ph) * .2; });
    }
    // الفستان: الذيل يتموج
    {
      const arr = dressGeo.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = dressBase[i], y = dressBase[i + 1], z = dressBase[i + 2];
        const a = Math.atan2(z, x), r = Math.hypot(x, z);
        const k = Math.max(0, 1 - y / 1.05);
        const rr = r * (1 + k * (Math.sin(a * 26) * .025 + Math.sin(a * 5 + t * 1.1) * .035 * k + Math.sin(a * 3 - t * .7) * .02));
        arr[i] = Math.cos(a) * rr; arr[i + 2] = Math.sin(a) * rr;
      }
      dressGeo.attributes.position.needsUpdate = true; dressGeo.computeVertexNormals();
      dress.rotation.y = t * .12;
    }

    const stageB = p >= .28;
    // الكاميرا
    if (!stageB) {
      // A: نبدأ ملاصقين لنسيج المعطف ثم نبتعد قليلًا
      const k = ss(.1, .22, p);
      camPos.copy(lerpV(V(.2, .2, port ? .7 : .55), V(.7, .4, port ? 4.6 : 3.6), k));
      if (p < .1) camPos.copy(V(.5, .4, port ? 6 : 4.6)).lerp(V(.2, .2, port ? .7 : .55), zi);
      camTgt.copy(lerpV(V(.1, .1, 0), V(0, .2, 0), k));
      camPos.x += Math.sin(t * .3) * .05;
    } else if (p < .5) {
      // B: الفستان تحت ضوء واحد، دوران بطيء
      const k = ss(.3, .5, p);
      const ang = -.5 + k * .55;
      const dist = (port ? 5.6 : 4.0) - k * .8;
      camPos.set(BX + Math.sin(ang) * dist, 1.2 + (1 - k) * .4, Math.cos(ang) * dist);
      camTgt.set(BX, .95 - k * .2, 0);
    } else if (p < .76) {
      // تتبع الكرة على الخط
      const k = ss(.5, .76, p);
      const bx = ballX(p);
      camPos.set(bx - 1.6 + k * .2, .55 + k * .2, .9 + (port ? 2.4 : 1.6));
      camTgt.set(bx + .8, .15, .9);
    } else {
      // ارتفاع إلى منظر علوي فوق نقطة المنتصف
      const k = ss(.76, .9, p);
      const bx = ballX(p);
      const low = V(bx - 1.4, .75, .9 + (port ? 2.4 : 1.6));
      const high = V(CX, port ? 30 : 17, .9 + .001);
      camPos.copy(lerpV(low, high, k));
      camTgt.copy(lerpV(V(bx + .8, .15, .9), V(CX, 0, .9), k));
    }
    camera.position.copy(camPos);
    camera.up.set(0, 1, 0);
    if (p > .8) camera.up.lerp(V(0, 0, -1), ss(.8, .9, p)).normalize();
    camera.lookAt(camTgt);

    // الإضاءة والخلفية حسب المرحلة
    const toC = ss(.6, .72, p);
    scene.background.copy(stageB ? bgB.clone().lerp(bgC, toC) : bgA);
    scene.fog.color.copy(scene.background);
    scene.fog.near = stageB ? 8 + toC * 20 : 6; scene.fog.far = stageB ? 24 + toC * 40 : 22;
    sun.intensity = 2.4 * toC; skyL.intensity = 1.2 * toC; spot.intensity = 70 * (1 - toC * .6);
    beamMat.uniforms.a.value = .16 * (1 - toC);
    scene.environmentIntensity = .35 + toC * .4;

    // الطبقات أمام العدسة
    sweep(wipeA, ss(.24, .32, p), wipeBase, t, 1, .08);
    sweep(satinB, ss(.44, .54, p), satinBase, t, -1, -.18);

    // الخط والكرة
    lineMat.uniforms.reveal.value = Math.max(0, ballX(p) - BX - 1 + .05) + (p > .76 ? lineLen : 0) * ss(.76, .86, p);
    lineMat.uniforms.toWhite.value = ss(.6, .68, p);
    lineMat.uniforms.back.value = ss(.84, .92, p);
    const bx = ballX(p);
    ball.visible = p > .47;
    ball.position.set(bx, R, .9);
    ball.rotation.z = -(bx - BX) / R;
    ball.rotation.x = Math.sin(t) * .02;

    // النهاية
    if (ui.end) { const e = ss(.88, .96, p); ui.end.style.opacity = String(e); ui.end.style.pointerEvents = e > .5 ? 'auto' : 'none'; }
    ui.caps.forEach((c) => { const [a, b] = c.dataset.stCap.split(',').map(Number); const o = ss(a, a + .03, p) * (1 - ss(b - .03, b, p)); c.style.opacity = String(o); c.style.transform = `translateY(${(1 - o) * 14}px)`; });
  }
  // الكرة تدخل من اليسار مع طرف القماش، وتتباطأ عند نقطة المنتصف
  function ballX(p) {
    const k1 = ss(.47, .76, p), k2 = ss(.76, .86, p);
    const enter = BX - 3, mid = CX - 5;
    return enter + (mid - enter) * k1 + (CX - mid) * (1 - Math.pow(1 - k2, 2));
  }

  root.classList.add('st-on');
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    prog += (target - prog) * (reduce ? 1 : 1 - Math.pow(.0008, dt));
    update(prog, dt);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  if (manual) window.__st = { go: (p, dt = 1 / 30) => { prog = target = p; update(p, dt); renderer.render(scene, camera); } };
  else requestAnimationFrame(frame);
}
