/* ماك سنتر — «دفء له شكل»
   السلة باردة.. وعند «إضافة للسلة» تطلع شعلة وتطير للسلة وتدفّيها.
   يُلصق في: تصميم المتجر ← (...) ← تخصيص النسخة ← تخصيص الثيم ← JS  */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastBtn = null;
  var FLAME = '<svg viewBox="0 0 26 34" width="100%" height="100%"><defs><linearGradient id="mcf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C8662E"/><stop offset=".55" stop-color="#E8B86A"/><stop offset="1" stop-color="#FFE7B8"/></linearGradient></defs><path d="M13 1C15 9 23 12 23 22a10 10 0 0 1-20 0c0-6 4-8 5-13 2 3 2 6 4 7 1-5 0-10 1-15z" fill="url(#mcf)"/><path d="M13 17c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-5 1 1 1 2 2 2 0-2-1-3 0-5z" fill="#FFF3D6"/></svg>';

  function cartEl() {
    return document.querySelector('salla-cart-summary') || document.querySelector('[class*="cart-summary"]');
  }
  function center(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function make(cls, x, y) {
    var d = document.createElement('div');
    d.className = cls;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    document.body.appendChild(d);
    return d;
  }

  // شرارات صغيرة تطلع من الزر
  function sparks(x, y) {
    for (var i = 0; i < 12; i++) {
      var s = make('mc-spark', x, y);
      var a = Math.PI * (1 + Math.random());          // للأعلى
      var d = 30 + Math.random() * 50;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.animationDelay = (Math.random() * 120) + 'ms';
      setTimeout(s.remove.bind(s), 1100);
    }
  }

  // شعلة تطلع من الزر وتطير للسلة
  function flameToCart(btn) {
    var cart = cartEl();
    var from = btn ? center(btn) : { x: innerWidth / 2, y: innerHeight * 0.6 };
    if (reduce) { warmCart(); return; }
    sparks(from.x, from.y);
    var f = make('mc-flight', from.x, from.y);
    f.innerHTML = FLAME;
    if (!cart) { setTimeout(f.remove.bind(f), 900); return; }
    var to = center(cart);
    f.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
      { transform: 'translate(-50%,-120%) scale(1.25)', opacity: 1, offset: .25 },
      { transform: 'translate(calc(-50% + ' + (to.x - from.x) + 'px), calc(-50% + ' + (to.y - from.y) + 'px)) scale(.45)', opacity: .95 }
    ], { duration: 1100, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () {
      f.remove();
      warmCart(true);
    };
  }

  // السلة تدفى
  function warmCart(pulse) {
    document.documentElement.classList.add('mc-cart-warm');
    var c = cartEl();
    if (c && pulse) {
      c.classList.remove('mc-ignite');
      void c.offsetWidth;
      c.classList.add('mc-ignite');
    }
  }
  function setWarmth(count) {
    document.documentElement.classList.toggle('mc-cart-warm', Number(count) > 0);
  }

  // نحفظ آخر زر إضافة انضغط عشان تطلع الشعلة منه
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('salla-add-product-button, [class*="add-to-cart"], [class*="addToCart"]');
    if (b) {
      lastBtn = b.querySelector('button') || b;
      lastBtn.classList.add('mc-thaw');
      setTimeout(function () { lastBtn && lastBtn.classList.remove('mc-thaw'); }, 1400);
    }
  }, true);

  function hook() {
    var s = window.salla;
    if (!s || !s.cart || !s.cart.event) return false;
    s.cart.event.onItemAdded(function () { flameToCart(lastBtn); lastBtn = null; });
    if (s.cart.event.onUpdated) {
      s.cart.event.onUpdated(function (res) {
        var cart = (res && (res.cart || (res.data && res.data.cart))) || res || {};
        var n = cart.count != null ? cart.count : (cart.items ? cart.items.length : null);
        if (n != null) setWarmth(n);
      });
    }
    return true;
  }
  function boot() {
    if (window.salla && salla.onReady) { salla.onReady(function () { hook(); }); }
    else { var t = setInterval(function () { if (hook()) clearInterval(t); }, 300); setTimeout(function () { clearInterval(t); }, 15000); }
    // حالة السلة عند فتح الصفحة
    var cnt = document.querySelector('salla-cart-summary .s-cart-summary-count');
    if (cnt) setWarmth(parseInt(cnt.textContent, 10) || 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.mcHeatTest = flameToCart; // للتجربة من الكونسول
})();
