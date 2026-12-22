// «مشوارك علينا»: خدمات ماك سنتر على خط واحد تسوقه العربة مع التمرير،
// و«من المدينة.. لكل المملكة»: خريطة التوصيل بخط واحد تنطلق خطوطها من المدينة المنورة
import { esc } from '../http.js';
import { CART, AR_NUM } from './layout.js';
import { waLink } from '../modules/catalog.js';
import { KSA } from './ksa-map.js';

// أيقونات خطية رفيعة بوزن واحد، مرسومة لهذه الخدمات تحديدًا
const ICONS = {
  styling: '<path d="M16 6.5a2.6 2.6 0 1 1 2.6 2.6c-1.4 0-2.6.9-2.6 2.2V13"/><path d="M16 13 3.5 22.5h25Z"/><path d="M7 3.5v4M5 5.5h4"/><path d="M11 26.5h10"/>',
  home: '<path d="M4 14.5 16 5l12 9.5"/><path d="M7 12.2V27h18V12.2"/><path d="M14 16.5h4l-.9 2.2 3.4 6.3h-9l3.4-6.3Z"/>',
  room: '<path d="M3.5 5h25"/><path d="M7 5v21.5c2.2-1.2 4.3-1.2 6.5 0V5"/><path d="M25 5v21.5c-2.2-1.2-4.3-1.2-6.5 0V5"/><path d="M16 9v4.5"/><circle cx="16" cy="15.3" r="1.6"/>',
  pickup: '<path d="M6.5 11h19L24 27.5H8Z"/><path d="M12 11V9.2a4 4 0 0 1 8 0V11"/><path d="m12.4 19.4 2.6 2.6 5-5"/>',
  truck: '<path d="M2.5 10.5h5M1.5 14.5h5"/><path d="M9 7.5h12.5v14H9Z"/><path d="M21.5 12h4.2l3 4.2v5.3h-7.2"/><circle cx="13" cy="23.5" r="2.2"/><circle cx="25" cy="23.5" r="2.2"/>',
  split: '<rect x="3.5" y="8" width="25" height="16.5" rx="1.5"/><path d="M3.5 12.5h25"/><path d="M8 19h3.5M14.3 19h3.5M20.5 19h3.5"/>',
};
const ico = (k) => `<svg class="xp-ico" viewBox="0 0 32 32" aria-hidden="true">${ICONS[k]}</svg>`;

export function experienceSection(branches) {
  // واتساب ماك سنتر نفسه للتجربة المنزلية والاستشارة (المدينة المنورة)
  const mac = branches.find((b) => /ماك/.test(b.brand || '') || /ماك/.test(b.name || '')) || branches[0];
  const wa = (t) => (mac?.whatsapp ? esc(waLink(mac.whatsapp, t)) : '/reserve');
  const stations = [
    {
      k: 'styling', t: 'استشارة ستايل', tag: 'فريقنا ينسّق لك',
      d: 'محتار وش تلبس؟ قل لنا المناسبة والميزانية، ونطلّع لك لوك كامل.',
      cta: 'وش مناسبتك؟', href: '/occasion',
    },
    {
      k: 'home', t: 'جرّبها في بيتك', tag: 'داخل المدينة المنورة',
      d: 'اختر كم إطلالة، نجيبها لبيتك، جرّب براحتك وخذ اللي يعجبك.',
      cta: 'جيبوها لي', href: wa('السلام عليكم، جايكم من موقع ماك سنتر. أبغى أجرب الإطلالات في البيت (داخل المدينة).'), ext: true,
    },
    {
      k: 'room', t: 'احجز إطلالتك', tag: 'غرف قياس مخصصة',
      d: 'احجزها قبل لا توصل، وتلقاها جاهزة في غرفة القياس.',
      cta: 'احجز الآن', href: '/reserve?kind=reserve',
    },
    {
      k: 'pickup', t: 'اطلب واستلم', tag: 'بلا انتظار',
      d: 'نجهّز طلبك، يوصلك رمز الاستلام، تمر وتاخذه على طول.',
      cta: 'جهّز طلبي', href: '/reserve?kind=collect',
    },
    {
      k: 'truck', t: 'توصيل لكل المناطق', tag: 'خلال ٤٨–٧٢ ساعة',
      d: 'وين ما كنت في المملكة، طلبك عندك خلال ٤٨ إلى ٧٢ ساعة.',
      cta: 'شوف وين نوصل', href: '#delivery',
    },
    {
      k: 'split', t: 'قسّمها على راحتك', tag: 'تابي وتمارا',
      d: 'قسّمها مع تابي وتمارا لين ٢٤ دفعة، حسب شروط مقدّم الخدمة.',
      cta: 'اسأل الفرع', href: wa('السلام عليكم، جايكم من موقع ماك سنتر. أبغى أعرف عن التقسيط مع تابي وتمارا.'), ext: true,
    },
  ];

  return `
<section class="xp" id="services" aria-labelledby="xp-title" data-xp>
  <svg class="curve curve-t" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100V10Q50 -10 0 10Z"/></svg>
  <div class="aur" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="xp-grain" aria-hidden="true"></div>
  <header class="xp-head">
    <p class="xp-kicker"><span>خدماتنا</span><span>٠٦ محطات</span><span>المدينة المنورة · كل المملكة</span></p>
    <h2 id="xp-title" class="xp-title reveal-lines">مشوارك <em>عليـــنا</em></h2>
    <p class="xp-sub">من الفكرة لين الشنطة في يدك. ست خدمات، والعربة تسوق.</p>
  </header>
  <div class="xp-track" data-xp-track>
    <svg class="xp-line" aria-hidden="true" data-xp-svg><path class="xp-path-bg" data-xp-bg/><path class="xp-path" data-xp-path/></svg>
    <span class="xp-rider" aria-hidden="true" data-xp-rider>${CART('xp-cart')}</span>
    <ol class="xp-list">
      ${stations.map((s, i) => `
      <li class="xp-st" data-xp-st style="--i:${i}">
        <span class="xp-node" data-xp-node aria-hidden="true"><i></i></span>
        <article class="xp-card">
          <span class="xp-sel" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <div class="xp-card-top">${ico(s.k)}<span class="xp-n">${AR_NUM(i + 1)}</span></div>
          <h3>${s.t}</h3>
          <p class="xp-tag">${s.tag}</p>
          <p class="xp-d">${s.d}</p>
          <a class="link-arrow xp-cta" href="${s.href}"${s.ext ? ' target="_blank" rel="noopener" data-track="whatsapp_click"' : ''}><span>${s.cta}</span><i aria-hidden="true"></i></a>
        </article>
      </li>`).join('')}
    </ol>
  </div>
  <svg class="curve curve-b" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 20 100 0V10H0Z"/></svg>
</section>`;
}

// خطوط التوصيل: منحنى من المدينة إلى كل مدينة، يرتفع بقدر المسافة
const ROUTES = ['riyadh', 'jeddah', 'makkah', 'dammam', 'tabuk', 'hail', 'qassim', 'abha', 'jazan', 'najran', 'jouf', 'arar', 'baha', 'ahsa'];
const LABELED = new Set(['riyadh', 'jeddah', 'dammam', 'tabuk', 'abha', 'jazan', 'hail', 'jouf']);

export function deliverySection() {
  const C = KSA.cities;
  const [mx, my] = C.madinah;
  const arcs = ROUTES.map((k, i) => {
    const [x, y] = C[k];
    const dx = x - mx, dy = y - my, len = Math.hypot(dx, dy);
    // نقطة التحكم عمودية على الخط، فيرتفع القوس كأنه مسار طيران
    const lift = Math.min(110, len * 0.2);
    // عمودي ثابت الاتجاه على الخط: شرقًا يرتفع شمالًا، وجنوبًا ينحني شرقًا
    const cx = (mx + x) / 2 + (dy / len) * lift;
    const cy = (my + y) / 2 - (dx / len) * lift;
    const d = `M${mx} ${my} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`;
    return { k, x, y, d, i, label: C[k][2] };
  });
  const cities = arcs.map((a) => `<g class="dm-city${LABELED.has(a.k) ? ' lb' : ''}" style="--i:${a.i}"><circle cx="${a.x}" cy="${a.y}" r="4"/>${LABELED.has(a.k) ? `<text x="${a.x}" y="${a.y - 12}">${a.label}</text>` : ''}</g>`).join('');

  return `
<section class="dm" id="delivery" aria-labelledby="dm-title" data-dm>
  <div class="dm-grid">
    <div class="dm-copy">
      <p class="label">التوصيل</p>
      <h2 id="dm-title" class="dm-title reveal-lines">من المدينة..<br><span>لكل المملكـــة</span></h2>
      <p class="dm-num" aria-label="من ٤٨ إلى ٧٢ ساعة"><b>٤٨</b><i aria-hidden="true"></i><b>٧٢</b><small>ساعة</small></p>
      <p class="dm-lead">نجهّز طلبك من المدينة، ويوصلك لأي منطقة خلال ٤٨ إلى ٧٢ ساعة. وإذا أنت في المدينة؟ نجيب لك الإطلالات تجربها في بيتك.</p>
      <ul class="dm-facts">
        <li><b>١٣</b><span>منطقة إدارية</span></li>
        <li><b>واتساب</b><span>اطلب واسأل على طول</span></li>
        <li><b>المدينة</b><span>تجربة في البيت</span></li>
      </ul>
    </div>
    <figure class="dm-map" aria-label="خريطة المملكة وخطوط التوصيل من المدينة المنورة إلى المناطق">
      <svg viewBox="-30 -30 ${KSA.w + 60} ${KSA.h + 60}" role="img" aria-hidden="true">
        <defs>
          <pattern id="dm-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1"/></pattern>
          <clipPath id="dm-clip"><path d="${KSA.path}"/></clipPath>
        </defs>
        <rect class="dm-dots" x="0" y="0" width="${KSA.w}" height="${KSA.h}" clip-path="url(#dm-clip)" fill="url(#dm-dots)"/>
        <path class="dm-land" d="${KSA.path}" pathLength="1"/>
        <g class="dm-arcs">${arcs.map((a) => `<path id="dm-a-${a.k}" class="dm-arc" d="${a.d}" pathLength="1" style="--i:${a.i}"/>`).join('')}</g>
        <g class="dm-runners">${arcs.map((a) => `<circle class="dm-run" r="3.4" style="--i:${a.i}"><animateMotion dur="${(2.6 + (a.i % 4) * 0.45).toFixed(2)}s" begin="${(1.6 + a.i * 0.22).toFixed(2)}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".5 0 .3 1"><mpath href="#dm-a-${a.k}"/></animateMotion></circle>`).join('')}</g>
        ${cities}
        <g class="dm-home" transform="translate(${mx} ${my})"><circle class="dm-pulse" r="10"/><circle class="dm-pulse p2" r="10"/><circle class="dm-core" r="7"/><text y="-22">المدينة المنورة</text></g>
      </svg>
    </figure>
  </div>
</section>`;
}
