import { esc } from '../http.js';
// رسومات خطية ذهبية رفيعة لكل قسم، ترسم نفسها داخل ورقة القسم.
// تبقى بديلًا أنيقًا حتى ترفع الإدارة الصور الحقيقية من اللوحة.

export const LINES = {
  fashion: [
    'M100 38c0-9 10-13 15-7s0 12-6 13c-6 2-9 6-9 12',
    'M100 56L52 81q-5 4 1 5h94q6-1 1-5z',
    'M80 86L56 96 46 126l16 5 6-17v52h64v-52l6 17 16-5-10-30-24-10q-20 14-40 0z',
    'M100 98v62',
    'M110 114h12v10h-12z',
  ],
  dress: [
    'M86 42l4 28M114 42l-4 28',
    'M90 70q10 7 20 0l4 30q-14 7-28 0z',
    'M86 100q-26 48-36 68 50 13 100 0-10-20-36-68',
    'M93 104q-12 34-20 68M100 106v70M107 104q12 34 20 68',
  ],
  bags: [
    'M70 92V82q0-20 20-20t20 20v10',
    'M50 92h80l8 70H42z',
    'M50 92l40 26 40-26',
    'M86 114h8v8h-8z',
    'M118 176h50q2-12-10-15-14-4-20-18h-6q-4 20-14 33z',
    'M163 162l-2 16',
  ],
  home: [
    'M44 126V82q56-44 112 0v44',
    'M40 150q0-22 20-24h80q20 2 20 24',
    'M54 126q-2-20 16-20h22q12 0 10 20M98 126q-2-20 16-20h22q12 0 10 20',
    'M36 150h128v16H36z',
    'M42 166v10M158 166v10',
    'M62 138h76',
  ],
  toys: [
    'M50 130h36v36H50zM86 130h36v36H86zM68 94h36v36H68z',
    'M60 158l8-18 8 18M63 152h10',
    'M96 148a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
    'M86 103l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    'M132 150a18 18 0 1 0 36 0 18 18 0 1 0-36 0',
    'M132 150q18-14 36 0',
  ],
  stationery: [
    'M54 58h66v108H54z',
    'M64 58v108',
    'M76 84h34M76 98h34M76 112h26',
    'M140 48l14 5-36 109-12 12-2-17z',
    'M104 157l14 5M137 57l14 5',
  ],
  mall: [
    'M40 170V92q0-42 60-42t60 42v78',
    'M60 170v-70q0-30 40-30t40 30v70',
    'M24 170h152',
    'M100 70v100',
    'M84 132h-6M122 132h-6',
  ],
};

// ورقة القسم: رزمة أوراق بتدرج من الأوف وايت إلى أخضر ماك (مستوحاة من مطبوعات الهوية)، يرسم القسم نفسه في أسفلها
export function arch(kind, { image, label = '', cls = '', draw = false } = {}) {
  const inner = image
    ? `<img src="${image}" alt="${label}" loading="lazy" decoding="async">`
    : `<svg class="lineart ${draw ? 'draw' : ''}" viewBox="0 0 200 200" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${(LINES[kind] || LINES.mall).map((d, i) => `<path pathLength="1" style="--d:${i}" d="${d}"/>`).join('')}</svg>`;
  return `<span class="arch ${cls}"><span class="arch-in">${inner}</span></span>`;
}

// متوافق مع الاستخدام السابق
export function art(kind, label = '') { return arch(kind, { label }); }
export const SPRITE = '';

// «محرك العربة»: عربة الشعار مرسومة بخط واحد بإحداثيات الشعار الأصلي، تخرج منها الأقسام وتتفاعل مع المؤشر والتمرير
export const CART_LINE = 'M428 913H475.4C497 913 516 927 521.5 948.5L544.8 1037.2C550.3 1058.2 569.3 1072.8 590.9 1072.8H728C745.2 1072.8 762 1065.3 772.8 1051.7C784.2 1037.5 787.9 1019.1 783.1 1001.6L764.4 933.5C761 921.4 750 913 737.5 913C726 913 716 919.5 711.3 930L693 980C689.5 990 679.5 990 676 980L659 930C655 919.5 644.5 913 632.5 913C620 913 609 921 605.4 933.6L581.7 1011.6';
export function engine(sections = []) {
  const items = sections.slice(0, 6).map((s, i) => `<button type="button" class="ei" style="--i:${i}" data-open-section="${esc(s.slug)}" data-ei aria-label="${esc(s.name)}">
      <svg class="ei-art" viewBox="0 0 200 200" aria-hidden="true">${(LINES[s.art] || LINES.mall).map((d) => `<path d="${d}"/>`).join('')}</svg>
      <span class="ei-t">${esc(s.name.length > 16 ? s.name.split(' ')[0] : s.name)}</span></button>`).join('');
  return `<div class="engine" data-engine>
    <canvas class="engine-trail" aria-hidden="true" data-trail></canvas>
    <div class="engine-items">${items}</div>
    <button type="button" class="engine-cart" data-cart aria-label="العربة: اضغط لتخرج الأقسام من جديد">
      <svg class="ec" viewBox="380 870 450 300" aria-hidden="true">
        <g class="ec-sps"><rect class="ec-sp" x="405.9" y="954.6" width="72" height="25.7"/><rect class="ec-sp ec-sp-y" x="428" y="1009.2" width="71.9" height="25.7"/><rect class="ec-sp" x="414" y="1063.8" width="76" height="25.7"/></g>
        <path class="ec-shadow" d="${CART_LINE}" transform="translate(9 16)" pathLength="1"/>
        <path class="ec-body" d="${CART_LINE}" pathLength="1"/>
        <circle class="ec-wh" cx="633.8" cy="1125.7" r="22.2"/><circle class="ec-wh" cx="704.5" cy="1125.7" r="22.2"/>
      </svg>
    </button>
    <p class="engine-hint" aria-hidden="true"><span>حرّك المؤشر · اضغط العربة</span></p>
  </div>`;
}
