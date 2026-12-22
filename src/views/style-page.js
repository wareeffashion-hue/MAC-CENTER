// «كل جو وله ستايل»: صفحة هبوط الحملة، لقطة واحدة مربوطة بالتمرير (client/style.js)
import { layout, ASSET_V } from './layout.js';
import { KJ } from './kul-jaw-mark.js';

const MAPS = 'https://maps.app.goo.gl/TVqoDxtta5XBBLaZ8';
const BIG = 'x="-99999" y="-99999" width="199999" height="199999"';

// الشعار: «ستايل» مفرّغة داخل الشريط، فاللي ورا الصفحة يبين من خلال الحروف
const padded = () => { const [x, y, w, h] = KJ.viewBox.split(' ').map(Number); return `${x - 700} ${y - 1100} ${w + 1400} ${h + 2300}`; };
const introMark = () => `
<svg class="st-intro-svg" viewBox="${padded()}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <mask id="kj-holes" maskUnits="userSpaceOnUse" ${BIG}><rect ${BIG} fill="#fff"/><path d="${KJ.letters}" fill="#000"/></mask>
    <clipPath id="kj-above"><path d="M -99999 -99999 H 99999 V ${KJ.band.y} H -99999 Z"/></clipPath>
  </defs>
  <rect ${BIG} fill="#F7F4EC" mask="url(#kj-holes)"/>
  <rect x="${KJ.band.x}" y="${KJ.band.y}" width="${KJ.band.w}" height="${KJ.band.h}" fill="#006442" mask="url(#kj-holes)"/>
  <path d="${KJ.letters}" fill="#006442" clip-path="url(#kj-above)"/>
  <path d="${KJ.phrase}" fill="#006442"/>
  <rect x="${KJ.gold.x}" y="${KJ.gold.y}" width="${KJ.gold.w}" height="${KJ.gold.h}" fill="#FFBA1D"/>
  <circle data-st-dot cx="${KJ.dot[0]}" cy="${KJ.dot[1]}" r="1" fill="none"/>
</svg>`;

// الشعار كامل (بدون فتحات) للنهاية: ينتهي عند منتصف الخط الذهبي، فيلتقي مع خط الملعب
const endMark = () => {
  const [x0, y0, w] = KJ.viewBox.split(' ').map(Number);
  const h = KJ.gold.y + KJ.gold.h / 2 - y0;
  return `
<svg class="st-end-mark" viewBox="${x0} ${y0} ${w} ${h}" aria-label="كل جو وله ستايل" role="img">
  <defs>
    <mask id="kj-holes2" maskUnits="userSpaceOnUse" ${BIG}><rect ${BIG} fill="#fff"/><path d="${KJ.letters}" fill="#000"/></mask>
    <clipPath id="kj-above2"><path d="M -99999 -99999 H 99999 V ${KJ.band.y} H -99999 Z"/></clipPath>
  </defs>
  <rect x="${KJ.band.x}" y="${KJ.band.y}" width="${KJ.band.w}" height="${KJ.band.h}" fill="#006442" mask="url(#kj-holes2)"/>
  <path d="${KJ.letters}" fill="#006442" clip-path="url(#kj-above2)"/>
  <path d="${KJ.phrase}" fill="#006442"/>
</svg>`;
};

export function stylePage({ site, branches }) {
  const body = `
<div class="st-bar">
  <a class="st-logo" href="/" aria-label="ماك سنتر، الرئيسية"><img src="/img/logo-horizontal.svg" alt="ماك سنتر" width="150" height="40"></a>
  <a class="btn btn-gold st-visit-btn" href="#visit"><span>خطّط لزيارتك</span></a>
</div>
<section class="kjs" data-style aria-label="كل جو وله ستايل">
  <div class="st-stage">
    <canvas class="st-canvas" data-style-canvas aria-hidden="true"></canvas>
    <div class="st-intro" data-st-intro>
      ${introMark()}
      <div class="st-intro-foot">
        <a class="link-arrow st-plan" href="#visit">خطّط لزيارتك</a>
        <span class="st-hint" aria-hidden="true">مرّر وادخل من الحرف</span>
      </div>
    </div>
    <p class="st-cap" data-st-cap=".13,.27"><small>جو الشتا</small>له ستايل</p>
    <p class="st-cap" data-st-cap=".33,.47"><small>جو المناسبات</small>له ستايل</p>
    <p class="st-cap" data-st-cap=".58,.76"><small>جو الرياضة</small>له ستايل</p>
    <div class="st-end" data-st-end>
      <div class="st-end-top">${endMark()}</div>
      <div class="st-card" id="visit">
        <p class="st-card-k">زيارتك لماك سنتر</p>
        <h2 class="st-card-t">المدينة المنورة</h2>
        <dl class="st-hours">
          <div><dt>السبت – الخميس</dt><dd>٩:٠٠ص – ١٢:٣٠ص</dd></div>
          <div><dt>الجمعة</dt><dd>٤:٠٠م – ١٢:٣٠ص</dd></div>
        </dl>
        <div class="st-card-acts">
          <a class="btn btn-gold" href="${MAPS}" target="_blank" rel="noopener"><span>افتح الموقع على الخريطة</span><i aria-hidden="true"></i></a>
          <a class="link-arrow" href="tel:0509191040">اتصل بنا</a>
        </div>
      </div>
    </div>
  </div>
</section>
<script type="module" src="/js/style.js?v=${ASSET_V.style}"></script>`;
  return layout({ title: 'كل جو وله ستايل', description: 'كل جو وله ستايل في ماك سنتر: الشتاء، المناسبات، والرياضة تحت سقف واحد في المدينة المنورة. خطّط لزيارتك.', path: '/style', site, branches, body, bodyClass: 'page-style' });
}
