// «عربة الذهب»: عربة الشعار نفسها مجسمة بالذهب فوق قبة خضراء مضلعة، وخطوط سرعتها تجري خلفها،
// والأقسام الست تدور حولها في مدار يمكن الضغط عليه. يبنى بـ npm run build:client إلى public/js/hero3d.js
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const hero = document.querySelector('[data-hero3d]');
const canvas = hero?.querySelector('[data-h3-canvas]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection?.saveData;

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

if (hero && canvas && webgl() && !saveData) start().catch(() => hero.classList.remove('h3-on'));

async function start() {
  const svgText = await (await fetch('/img/mark.svg')).text();
  const mobile = () => innerWidth < 900;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.6 : 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.Fog(0x042a1d, 14, 30);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.6, 11);

  // ——— الإضاءة: مفتاح دافئ، وحافة ذهبية من الخلف، وتعبئة خضراء ———
  scene.add(new THREE.HemisphereLight(0xfff4d6, 0x063a28, 0.35));
  const key = new THREE.DirectionalLight(0xfff1cf, 1.9); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight(0xffba1d, 60, 18, 2); rim.position.set(-3.5, 1.5, -3); scene.add(rim);
  const fill = new THREE.PointLight(0x2fa36b, 30, 16, 2); fill.position.set(3, -1, 4); scene.add(fill);

  // ——— العربة: مسارات mark.svg نفسها مبثوقة ———
  const data = new SVGLoader().parse(svgText);
  const shapes = [];
  data.paths.forEach((p) => {
    const fillColor = p.userData?.style?.fill || '';
    if (/006442/i.test(fillColor)) return; // مربع الخلفية الأخضر
    p.toShapes(true).forEach((s) => shapes.push(s));
  });
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 38, bevelEnabled: true, bevelThickness: 7, bevelSize: 4.5, bevelSegments: 6, curveSegments: 28 });
  geo.computeBoundingBox();
  const bb = geo.boundingBox, size = new THREE.Vector3(); bb.getSize(size);
  geo.translate(-(bb.min.x + size.x / 2), -(bb.min.y + size.y / 2), -(bb.min.z + size.z / 2));
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xffa60f, metalness: 1, roughness: 0.27, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 0.62 });
  const cartMesh = new THREE.Mesh(geo, gold);
  const s = (mobile() ? 1.9 : 2.9) / size.x;
  cartMesh.scale.set(s, -s, s); // SVG محوره Y للأسفل
  const cart = new THREE.Group(); cart.add(cartMesh); scene.add(cart);

  // هالة ضوء خلف العربة: ذهب في القلب وأخضر زمردي على الأطراف
  const haloTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,205,90,.55)'); r.addColorStop(0.35, 'rgba(255,170,20,.18)'); r.addColorStop(0.7, 'rgba(30,180,120,.10)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(g.canvas);
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(7, 7, 1); scene.add(halo);

  // ظل ناعم تحت العربة
  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,20,12,.75)'); r.addColorStop(1, 'rgba(0,20,12,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  // ——— القبة: كرة خضراء لامعة بأضلاع طولية ———
  const R = 7;
  const dg = new THREE.SphereGeometry(R, mobile() ? 180 : 320, 96, 0, Math.PI * 2, 0, Math.PI * 0.6);
  const pos = dg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const a = Math.atan2(v.z, v.x);
    const rib = Math.pow(Math.abs(Math.sin(a * 70)), 0.6) * 0.07;
    v.multiplyScalar((R + rib) / R); pos.setXYZ(i, v.x, v.y, v.z);
  }
  dg.computeVertexNormals();
  const dome = new THREE.Mesh(dg, new THREE.MeshPhysicalMaterial({ color: 0x06513a, metalness: 0.1, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.25, sheenColor: new THREE.Color(0x46c48c), envMapIntensity: 0.4 }));
  scene.add(dome);

  // ——— خطوط السرعة: شرائط ذهبية وعاجية تجري خلف العربة ———
  const streaks = [];
  const sGeo = new THREE.BoxGeometry(1, 0.07, 0.07);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(sGeo, new THREE.MeshBasicMaterial({ color: i % 3 === 1 ? 0xf7f4ec : 0xffba1d, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.userData = { y: (Math.random() - 0.5) * 1.6, z: (Math.random() - 0.5) * 1.2, len: 0.6 + Math.random() * 1.8, sp: 0.6 + Math.random() * 1.1, t: Math.random() };
    streaks.push(m); scene.add(m);
  }

  // ——— غبار ذهبي عائم ———
  const N = mobile() ? 140 : 260;
  const pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3), seeds = new Float32Array(N);
  for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 16; pp[i * 3 + 1] = Math.random() * 7 - 1.5; pp[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1; seeds[i] = Math.random() * 10; }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd36b, size: 0.035, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // ——— شرارات الضغط ———
  const BN = 90, bg = new THREE.BufferGeometry(), bp = new Float32Array(BN * 3), bv = new Float32Array(BN * 3);
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const burst = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xffc72e, size: 0.08, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(burst);
  let burstT = 9;

  // ——— الأقسام في مدار حول العربة ———
  const items = [...hero.querySelectorAll('[data-h3-item]')];

  // ——— التخطيط بحسب الشاشة ———
  let base = new THREE.Vector3();
  const layout = () => {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 900 ? 40 : 30;
    camera.updateProjectionMatrix();
    // العربة يسار النص في الشاشات العريضة، وأعلى الوسط في الجوال
    base = w < 900 ? new THREE.Vector3(0, 2.35, 0) : new THREE.Vector3(-2.6 * Math.min(1.3, camera.aspect / 1.6), 0.25, 0);
    dome.position.set(base.x, base.y - 0.98 - R, -0.6);
    rim.position.set(base.x - 3.5, base.y + 1.5, -3);
  };
  layout();
  addEventListener('resize', layout);

  // ——— التفاعل ———
  const ptr = new THREE.Vector2(), ptrS = new THREE.Vector2();
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); });
  hero.addEventListener('pointerleave', () => ptr.set(0, 0));
  let boost = 0;
  // السحب يلف العربة بقصور ذاتي، والنقر دون سحب يطلقها
  let spin = 0, spinV = 0, dragX = null, dragMoved = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (e) => { dragX = e.clientX; dragMoved = 0; });
  addEventListener('pointermove', (e) => {
    if (dragX == null) return;
    const dx = e.clientX - dragX; dragX = e.clientX; dragMoved += Math.abs(dx);
    spinV = dx * 0.012; spin += spinV;
  }, { passive: true });
  addEventListener('pointerup', () => { dragX = null; });
  addEventListener('pointercancel', () => { dragX = null; });
  const ray = new THREE.Raycaster();
  const fire = () => {
    boost = 1; burstT = 0;
    const c = cart.position;
    for (let i = 0; i < BN; i++) {
      bp.set([c.x, c.y, c.z], i * 3);
      const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, sp = 2 + Math.random() * 3.5;
      bv.set([Math.cos(a) * Math.sqrt(1 - u * u) * sp, Math.abs(u) * sp + 1, Math.sin(a) * Math.sqrt(1 - u * u) * sp], i * 3);
    }
    bg.attributes.position.needsUpdate = true;
  };
  canvas.addEventListener('click', (e) => {
    if (dragMoved > 8) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)), camera);
    if (ray.intersectObject(cartMesh).length) fire();
  });
  hero.querySelector('[data-h3-boost]')?.addEventListener('click', fire);

  // ——— الحلقة ———
  let visible = true, t0 = performance.now(), last = t0, scrollK = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(hero);
  const onScroll = () => { scrollK = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.9))); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const proj = new THREE.Vector3();
  const ease = (x) => 1 - Math.pow(1 - x, 4);

  function frame(now) {
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    ptrS.lerp(ptr, 0.06);
    boost *= 0.94;
    if (dragX == null) { spinV *= 0.95; spin += spinV; spin *= 0.985; }
    const intro = reduce ? 1 : ease(Math.min(1, t / 1.8));
    // دخول من اليسار بخطوط سرعة، ثم خروج يمينًا مع التمرير
    const drive = (1 - intro) * -9 + scrollK * scrollK * 10 + boost * 0.9;
    cart.position.set(base.x + drive, base.y + Math.sin(t * 1.4) * 0.07 + boost * 0.15, 0);
    cart.rotation.set(-0.02 + ptrS.y * -0.09 + Math.sin(t * 0.9) * 0.02, ptrS.x * 0.26 + Math.sin(t * 0.6) * 0.05 - (1 - intro) * 0.6 + spin, ptrS.x * -0.06 - boost * 0.12);
    // لمعات ذهب: الضوء الرئيسي يدور حول العربة فتجري اللمعة على حوافها
    key.position.set(base.x + Math.cos(t * 0.45) * 6, 5 + Math.sin(t * 0.3) * 1.5, Math.sin(t * 0.45) * 4 + 5);
    rim.intensity = 50 + Math.sin(t * 1.7) * 12 + boost * 80;
    halo.position.set(cart.position.x, cart.position.y + 0.1, -1.2);
    const hs = 6.6 + Math.sin(t * 1.2) * 0.25 + boost * 2.2; halo.scale.set(hs, hs, 1);
    halo.material.opacity = intro * (0.85 - scrollK * 0.6);
    shadow.position.set(cart.position.x + 0.1, base.y - 0.95, 0.1);
    shadow.material.opacity = 0.8 - Math.abs(drive) * 0.06;
    dome.rotation.y = t * 0.03 + scrollK * 0.8;
    camera.position.x = ptrS.x * 0.35; camera.position.y = 0.6 + ptrS.y * 0.25 - scrollK * 0.8;
    camera.lookAt(base.x * 0.35, base.y * 0.5, 0);

    // الخطوط: أطول وأسرع مع الدخول والضغط والتمرير
    const speed = 1 + (1 - intro) * 5 + boost * 6 + scrollK * 4;
    const tail = cart.position.x - 1.9;
    streaks.forEach((m) => {
      const u = m.userData; u.t = (u.t + dt * u.sp * speed * 0.35) % 1;
      const len = u.len * (0.6 + speed * 0.35);
      m.scale.x = len;
      m.position.set(tail - u.t * 6 - len / 2, cart.position.y + u.y * 0.9 - 0.1, u.z);
      m.material.opacity = Math.sin(u.t * Math.PI) * (0.25 + Math.min(0.6, speed * 0.08));
    });

    const p = pg.attributes.position;
    for (let i = 0; i < N; i++) { p.array[i * 3 + 1] += Math.sin(t * 0.5 + seeds[i]) * 0.0016; p.array[i * 3] -= dt * 0.08 * (1 + boost * 4); if (p.array[i * 3] < -8) p.array[i * 3] = 8; }
    p.needsUpdate = true;

    if (burstT < 1.6) {
      burstT += dt;
      for (let i = 0; i < BN; i++) { bv[i * 3 + 1] -= 6 * dt; bp[i * 3] += bv[i * 3] * dt; bp[i * 3 + 1] += bv[i * 3 + 1] * dt; bp[i * 3 + 2] += bv[i * 3 + 2] * dt; }
      bg.attributes.position.needsUpdate = true;
      burst.material.opacity = Math.max(0, 1 - burstT / 1.6);
    }

    // مدار الأقسام: بيضاوي مائل حول العربة، والأقرب أكبر وأوضح
    items.forEach((el, i) => {
      const a = t * 0.22 + (i / items.length) * Math.PI * 2;
      const rx = mobile() ? 1.55 : 2.25;
      proj.set(base.x + Math.cos(a) * rx, base.y + 0.15 + Math.sin(a) * 0.5, Math.sin(a) * 1.7).project(camera);
      const depth = (Math.sin(a) + 1) / 2;
      const x = (proj.x * 0.5 + 0.5) * hero.clientWidth, y = (-proj.y * 0.5 + 0.5) * hero.clientHeight;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${0.72 + depth * 0.38})`;
      el.style.opacity = String(intro * (0.35 + depth * 0.65) * (1 - scrollK));
      el.style.zIndex = depth > 0.5 ? 3 : 1;
    });

    renderer.render(scene, camera);
  }
  function loop(now) { if (!visible) return; frame(now); if (!reduce) requestAnimationFrame(loop); }

  hero.classList.add('h3-on');
  // ننتظر انتهاء افتتاحية الشعار، فتدخل العربة المجسمة بعدها مباشرة
  const begin = () => { t0 = last = performance.now(); requestAnimationFrame(loop); };
  if (document.body.classList.contains('has-intro')) { frame(performance.now()); document.addEventListener('intro:done', begin, { once: true }); } else begin();
  if (reduce) { const keep = () => frame(performance.now() + 2000); addEventListener('resize', keep); setTimeout(keep, 50); }
}
