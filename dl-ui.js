/* DentLeen interface polish: theme, splash, motion, contact button, buy box, wishlist.
   Presentation only. Orders, auth, points, alerts and tracking stay in store.js. */
(function () {
  'use strict';
  var html = document.documentElement;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var THEME_KEY = 'dl_theme';
  var WISH_KEY = 'dl_wish';
  var FACEBOOK = 'https://www.facebook.com/profile.php?id=61563008606045';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mobile() { return window.matchMedia('(max-width: 767px)').matches; }

  html.dataset.motion = reduce.matches ? 'off' : 'on';
  if (reduce.addEventListener) reduce.addEventListener('change', function (e) { html.dataset.motion = e.matches ? 'off' : 'on'; });

  /* ================= theme ================= */
  function theme() { return html.dataset.theme === 'light' ? 'light' : 'dark'; }
  function paintThemeBtns() {
    $$('.dl-theme').forEach(function (b) {
      var toLight = theme() === 'dark';
      b.setAttribute('aria-label', toLight ? 'الوضع الفاتح' : 'الوضع الداكن');
      b.setAttribute('title', toLight ? 'الوضع الفاتح' : 'الوضع الداكن');
      b.setAttribute('aria-pressed', String(theme() === 'light'));
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme() === 'light' ? '#f7fbff' : '#0a2842');
  }
  function setTheme(next, origin) {
    var r = origin ? origin.getBoundingClientRect() : null;
    var apply = function () {
      html.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      paintThemeBtns();
    };
    if (r && document.startViewTransition && !reduce.matches) {
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var far = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      html.style.setProperty('--dl-tx', cx + 'px');
      html.style.setProperty('--dl-ty', cy + 'px');
      html.style.setProperty('--dl-r', far + 'px');
      try { document.startViewTransition(apply); return; } catch (e) {}
    }
    html.classList.add('dl-theme-anim');
    apply();
    setTimeout(function () { html.classList.remove('dl-theme-anim'); }, 620);
  }
  function iconBtn(cls, html_, label, handler) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dl-hbtn ' + cls;
    b.innerHTML = html_;
    b.setAttribute('aria-label', label);
    b.setAttribute('title', label);
    if (handler) b.addEventListener('click', function (e) { handler(e, b); });
    return b;
  }
  function mountHeaderBtns() {
    var mob = $('.dl-mob');
    var nav = $('header nav');
    /* theme */
    function tbtn(extra) {
      var b = iconBtn('dl-theme ' + extra, '<i class="fas fa-sun" aria-hidden="true"></i><i class="fas fa-moon" aria-hidden="true"></i>', 'الوضع الفاتح', function () { setTheme(theme() === 'light' ? 'dark' : 'light', b); });
      return b;
    }
    if (mob && !$('.dl-mob .dl-theme-mob')) mob.insertBefore(tbtn('dl-theme-mob'), mob.firstChild);
    if (nav && !$('nav .dl-theme-desk')) nav.appendChild(tbtn('dl-theme-desk'));
    paintThemeBtns();
    paintWish();
  }

  function reorderHeader() {
    var mob = $('.dl-mob');
    if (!mob) return;
    /* capbulk order, logo side -> far: theme, language, account, cart, burger */
    var order = ['.dl-theme-mob', '.dl-lang', '#dl-mob-acc', '#dl-mob-cart', '#dl-burger'];
    order.forEach(function (sel) { var el = mob.querySelector(sel); if (el) mob.appendChild(el); });
  }
  window.dlReorderHeader = reorderHeader;

  /* ================= progress bar ================= */
  function progress() {
    var bar = document.createElement('div');
    bar.id = 'dl-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var queued = false;
    function paint() {
      queued = false;
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? Math.min(1, h.scrollTop / max) : 0;
      bar.style.transform = 'scaleX(' + p + ')';
      bar.classList.toggle('on', p > 0.01 && p < 0.999);
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  }

  /* ================= splash ================= */
  function splash() {
    var sp = document.getElementById('dl-splash');
    if (!sp) return;
    var done = false;
    var hide = function () {
      if (done) return; done = true;
      sp.classList.add('out');
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 800);
    };
    setTimeout(hide, reduce.matches ? 200 : 1150);
    window.addEventListener('load', function () { setTimeout(hide, 200); }, { once: true });
  }

  /* ================= fast logo loader on opens ================= */
  function dlFlash(action) {
    if (reduce.matches) { if (action) action(); return; }
    var el = document.getElementById('dl-load');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dl-load'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="dl-load-in"><img class="dl-load-d" src="images/logo-white.png" alt=""><img class="dl-load-l" src="logo.jpg" alt=""><i></i></div>';
      document.body.appendChild(el);
    }
    /* capbulk timing: wipe fades in .2s, content renders under it, hold .22s, wipe out .3s */
    el.classList.add('dl-flash');
    el.classList.remove('out', 'in');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add('in'); });
    });
    setTimeout(function () {
      if (action) { try { action(); } catch (e) {} }
      setTimeout(function () {
        el.classList.remove('in');
        el.classList.add('out');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 380);
      }, 220);
    }, 260);
  }
  window.dlFlash = dlFlash;

  var DL_BEST = ['p1', 'p3', 'p9', 'p11'];

  /* ================= reveal motion ================= */
  var prepared = false;
  function prepReveals() {
    if (prepared) return;
    prepared = true;
    function mark(el, i) {
      if (!el || el.classList.contains('dl-reveal')) return;
      el.classList.add('dl-reveal');
      el.style.setProperty('--rd', Math.min(i || 0, 6) * 0.06 + 's');
    }
    $$('#products > div.flex').forEach(function (e) { mark(e, 0); });
    $$('#feedback-section .text-center').forEach(function (e) { mark(e, 0); });
    $$('#feedback-section .grid > *').forEach(function (e, i) { mark(e, i); });
    $$('#contact-us a').forEach(function (e, i) { mark(e, i); });
    $$('#dl-offers > *').forEach(function (e, i) { mark(e, i); });
    $$('#products-grid > .product-card').forEach(function (e, i) { e.style.setProperty('--rd', (i % 4) * 0.08 + 's'); });
  }
  function showAll() { $$('.reveal-on-scroll, .dl-reveal').forEach(function (e) { e.classList.add('is-visible'); }); }
  function reveals() {
    prepReveals();
    var SEL = '.reveal-on-scroll:not(.is-visible), .dl-reveal:not(.is-visible)';
    var ticking = false;
    function check() {
      ticking = false;
      var vh = window.innerHeight || 800;
      $$(SEL).forEach(function (e) {
        var r = e.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh * 0.96) {
          e.classList.add('is-visible');
          /* one-time only: once revealed to the user, re-renders appear instantly */
          if (e.closest('#products-grid')) gridSeen = true;
          if (e.closest('#dl-offers')) offersSeen = true;
        }
      });
    }
    function queue() { if (ticking) return; ticking = true; requestAnimationFrame(check); }
    var gridSeen = false, offersSeen = false;
    /* primary trigger, same as the classic build: IntersectionObserver threshold 0.1 */
    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var e = en.target;
          io.unobserve(e);
          if (e.classList.contains('is-visible')) return;
          e.classList.add('is-visible');
          if (e.closest('#products-grid')) { gridSeen = true; setTimeout(function () { e.style.setProperty('--rd', '0s'); }, 900); }
          if (e.closest('#dl-offers')) offersSeen = true;
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    function observeAll() { if (!io) return; $$(SEL).forEach(function (e) { io.observe(e); }); }
    function paintBest() {
      $$('#products-grid > .product-card').forEach(function (c) {
        var m = (c.getAttribute('onclick') || '').match(/openProductPage\('([^']+)'/);
        var pid = m && m[1];
        if (!pid || DL_BEST.indexOf(pid) < 0) return;
        var w = c.querySelector('.product-img-wrap');
        if (!w || w.querySelector('.dl-best')) return;
        var b = document.createElement('span');
        b.className = 'dl-best';
        b.textContent = 'الأكثر طلبًا';
        w.appendChild(b);
      });
      var pb = document.getElementById('fp-badge');
      if (pb && window.__curPid && DL_BEST.indexOf(window.__curPid) >= 0 && !document.getElementById('dl-best-fp')) {
        var b2 = document.createElement('span');
        b2.id = 'dl-best-fp';
        b2.className = 'dl-best static';
        b2.textContent = 'الأكثر طلبًا';
        pb.parentNode.insertBefore(b2, pb.nextSibling);
      }
    }
    function hidePkgCard() {
      $$('#products-grid > .product-card').forEach(function (c) {
        if ((c.getAttribute('onclick') || '').indexOf("openProductPage('p15'") >= 0) c.style.display = 'none';
      });
    }
    if (!io) {
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue, { passive: true });
    }
    window.addEventListener('load', function () { observeAll(); queue(); setTimeout(queue, 250); setTimeout(queue, 900); });
    /* nodes present at boot are "known": only freshly rendered nodes may be
       revealed instantly when the grid/offers were already seen */
    $$('#products-grid > .product-card').forEach(function (e) { e.__dlKn = 1; });
    $$('#dl-offers > *').forEach(function (e) { e.__dlKnO = 1; });
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        prepReveals();
        var cs = $$('#products-grid > .product-card');
        cs.forEach(function (e, i) {
          e.style.setProperty('--rd', (i % 4) * 0.08 + 's');
          if (e.__dlKn) return;
          e.__dlKn = 1;
          if (gridSeen) e.classList.add('is-visible');
        });
        $$('#dl-offers > *').forEach(function (e) {
          if (e.__dlKnO) return;
          e.__dlKnO = 1;
          if (offersSeen) e.classList.add('is-visible');
        });
        hidePkgCard();
        paintBest();
        try { applyProductDiscounts(); } catch (err) {}
        observeAll();
        queue();
        if (spotQ) spotQ();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    /* safety net: nothing may stay hidden because an observer missed it */
    [120, 400, 1000, 2200].forEach(function (t) { setTimeout(check, t); });
    hidePkgCard(); paintBest(); setTimeout(function(){hidePkgCard();paintBest();}, 800); setTimeout(function(){hidePkgCard();paintBest();}, 2000);
    observeAll();
    check();
    /* the strip itself is the reveal: cards inside the spotlight carousel are
       always shown (center focused, sides dimmed) instead of animating in one by one */
    $$('#products-grid > .product-card').forEach(function (c) { c.classList.add('is-visible'); c.style.setProperty('--rd', '0s'); });
    gridSeen = true;
    spotInit();
  }

/* ================= products spotlight carousel ================= */
  var spotQ = null;
  function spotInit() {
    var g = document.getElementById('products-grid');
    if (!g || g.__spot) return;
    g.__spot = 1;
    var tick = false;
    function upd() {
      tick = false;
      var gc = g.getBoundingClientRect(), cx = gc.left + gc.width / 2;
      var best = null, bd = 1e18;
      $$('#products-grid > .product-card').forEach(function (c) {
        if (getComputedStyle(c).display === 'none') return;
        var r = c.getBoundingClientRect();
        var d = Math.abs(r.left + r.width / 2 - cx);
        if (d < bd) { bd = d; best = c; }
      });
      $$('#products-grid > .product-card.spot').forEach(function (c) { if (c !== best) c.classList.remove('spot'); });
      if (best && !best.classList.contains('spot')) best.classList.add('spot');
    }
    spotQ = function () { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    g.addEventListener('scroll', spotQ, { passive: true });
    window.addEventListener('resize', spotQ, { passive: true });
    /* mouse drag to scroll (touch scrolls natively); suppress the card click after a real drag */
    var drag = null;
    g.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, sl: g.scrollLeft, moved: false }; });
    g.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) drag.moved = true;
      if (drag.moved) g.scrollLeft = drag.sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (drag && drag.moved) g.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
      drag = null;
    });
    /* center the first visible card, then mark the spot */
    var first = $$('#products-grid > .product-card').filter(function (c) { return getComputedStyle(c).display !== 'none'; })[0];
    if (first) {
      var gc0 = g.getBoundingClientRect(), r0 = first.getBoundingClientRect();
      g.scrollLeft += (r0.left + r0.width / 2) - (gc0.left + gc0.width / 2);
    }
    upd();
  }

/* ================= stat counters ================= */
  function counters() {
    var nodes = $$('.dl-stats b');
    if (!nodes.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, txt = el.textContent || '';
        var digits = txt.replace(/[^0-9\u0660-\u0669]/g, '');
        if (!digits) return;
        var to = parseInt(digits.replace(/[\u0660-\u0669]/g, function (d) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)); }), 10);
        if (!to || to > 100000) return;
        if (reduce.matches) { return; }
        var prefix = txt.indexOf('+') === 0 ? '+' : '';
        var suffix = txt.slice(txt.lastIndexOf(digits) + digits.length);
        var arabic = /[\u0660-\u0669]/.test(txt);
        /* wait until the splash is gone so the count is actually seen */
        if (document.getElementById('dl-splash')) { setTimeout(function () { io.observe(el); }, 150); return; }
        var t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / 900);
          var v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          el.textContent = prefix + (arabic ? v.toLocaleString('ar-EG') : String(v)) + suffix;
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ================= contact button (bottom-left, expands) ================= */
  function contact() {
    if (document.getElementById('dl-contact')) return;
    var wrap = document.createElement('div');
    wrap.id = 'dl-contact';
    var items = document.createElement('div');
    items.className = 'dl-contact-items';
    items.id = 'dl-contact-items';

    var acc = document.createElement('button');
    acc.type = 'button';
    acc.id = 'dl-float-acc';
    acc.className = 'dl-ci dl-ci-acc';
    acc.setAttribute('aria-label', 'تسجيل الدخول أو حساب جديد');
    acc.innerHTML = '<i class="fas fa-user" aria-hidden="true"></i><span>دخول</span>';
    acc.addEventListener('click', function () {
      closeContact();
      if (window.DLStore && window.DLStore.showAccount) window.DLStore.showAccount();
    });

    var fb = document.createElement('a');
    fb.className = 'dl-ci dl-ci-fb';
    fb.href = FACEBOOK; fb.target = '_blank'; fb.rel = 'noopener';
    fb.setAttribute('aria-label', 'صفحة DentLeen على فيسبوك');
    fb.innerHTML = '<i class="fab fa-facebook-f" aria-hidden="true"></i>';

    var wa = document.querySelector('a[aria-label="تواصل عبر واتساب"]');
    items.appendChild(acc);
    items.appendChild(fb);
    if (wa) {
      wa.classList.remove('fixed', 'bottom-6', 'left-6', 'z-40', 'w-14', 'h-14', 'rounded-2xl', 'hover:scale-110');
      wa.classList.add('dl-ci', 'dl-ci-wa');
      items.appendChild(wa);
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'dl-contact-btn';
    btn.className = 'dl-contact-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'اتصل بنا');
    btn.innerHTML = '<i class="fas fa-comment-dots" aria-hidden="true"></i><i class="fas fa-xmark" aria-hidden="true"></i><span>اتصل بنا</span>';

    wrap.appendChild(items);
    wrap.appendChild(btn);
    document.body.appendChild(wrap);

    btn.addEventListener('click', function () {
      var open = wrap.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      if (open) { var f = items.querySelector('.dl-ci'); if (f) f.focus({ preventScroll: true }); }
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) closeContact();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeContact(); });
    function closeContact() { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }

    /* login entry only while logged out */
    var label = document.getElementById('dl-mob-acc-t');
    function syncAcc() {
      var loggedOut = !label || label.textContent.trim() === 'دخول';
      acc.classList.toggle('hide', !loggedOut);
      acc.setAttribute('aria-hidden', loggedOut ? 'false' : 'true');
    }
    syncAcc();
    if (label && window.MutationObserver) new MutationObserver(syncAcc).observe(label, { childList: true, characterData: true, subtree: true });
    setTimeout(syncAcc, 1500); setTimeout(syncAcc, 4000);
  }

  /* ================= wishlist ================= */
  function wishList() {
    try { var v = JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; }
  }
  function wishSave(list) { try { localStorage.setItem(WISH_KEY, JSON.stringify(list)); } catch (e) {} paintWish(); }
  function paintWish() {
    var n = wishList().length;
    $$('.dl-hbtn-n').forEach(function (b) { b.textContent = n ? String(n) : ''; b.classList.toggle('on', n > 0); });
    var btn = document.getElementById('dl-wish');
    if (btn) {
      var pid = window.__curPid;
      var on = pid && wishList().indexOf(pid) >= 0;
      btn.classList.toggle('on', !!on);
      btn.innerHTML = (on ? '<i class="fas fa-heart"></i> في المفضلة' : '<i class="far fa-heart"></i> أضف للمفضلة');
      btn.setAttribute('aria-pressed', String(!!on));
    }
  }
  function openWish() {
    var ov = document.getElementById('dl-wish-ov');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'dl-wish-ov';
      ov.className = 'dl-ov';
      ov.innerHTML = '<div class="dl-panel" role="dialog" aria-modal="true" aria-label="المفضلة"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="font-size:20px;font-weight:900">المفضلة</h3><button class="dl-q" data-wclose style="width:34px;height:34px">×</button></div><div id="dl-wish-body"></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-wclose]')) ov.classList.remove('open'); });
    }
    var list = wishList();
    var body = $('#dl-wish-body', ov);
    var data = (typeof PRODUCTS_DATA !== 'undefined' && PRODUCTS_DATA) ? PRODUCTS_DATA : [];
    var rows = list.map(function (id) {
      var p = data.filter(function (x) { return x.id === id; })[0];
      if (!p) return '';
      return '<div class="dl-row"><img src="' + esc(p.img) + '" alt="" style="width:46px;height:46px;object-fit:contain;border-radius:10px;background:#fff">' +
        '<div style="flex:1"><div style="font-weight:800;font-size:13px">' + esc(p.name) + '</div><div class="dl-lbl">' + Number(p.price).toLocaleString('ar-EG') + ' ج.م</div></div>' +
        '<button class="dl-q" data-wadd="' + esc(p.id) + '" aria-label="أضف للسلة"><i class="fas fa-cart-plus"></i></button>' +
        '<button class="dl-q" data-wrm="' + esc(p.id) + '" aria-label="إزالة" style="background:#5b1f2a">×</button></div>';
    }).join('');
    body.innerHTML = rows || '<p class="dl-lbl" style="padding:18px 0;text-align:center">مفيش منتجات في المفضلة لسه.</p>';
    body.querySelectorAll('[data-wadd]').forEach(function (b) {
      b.onclick = function () { if (window.DLStore) window.DLStore.addToCart(b.dataset.wadd, 1); };
    });
    body.querySelectorAll('[data-wrm]').forEach(function (b) {
      b.onclick = function () { wishSave(wishList().filter(function (x) { return x !== b.dataset.wrm; })); openWish(); };
    });
    ov.classList.add('open');
  }

  /* ================= buy box on the product page ================= */
  function buyBox() {
    var price = document.getElementById('fp-price');
    if (!price || document.getElementById('dl-buy')) return;
    var box = document.createElement('div');
    box.id = 'dl-buy';
    box.className = 'dl-buy';
    box.innerHTML =
      '<div class="dl-buy-lbl">الكمية</div>' +
      '<div class="dl-qty"><button type="button" data-q="-1" aria-label="أقل">−</button><span id="dl-qv" aria-live="polite">1</span><button type="button" data-q="1" aria-label="أكثر">+</button></div>' +
      '<div class="dl-buy-row">' +
      '<button type="button" class="dl-buy-add" id="dl-addcart"><i class="fas fa-cart-plus" aria-hidden="true"></i> أضف للسلة</button>' +
      '<button type="button" class="dl-buy-now" id="dl-buynow">اشتري الآن</button>' +
      '</div>' +
      '<button type="button" class="dl-wish" id="dl-wish" aria-pressed="false"><i class="far fa-heart" aria-hidden="true"></i> أضف للمفضلة</button>';
    price.parentNode.insertBefore(box, price.nextSibling);

    var qty = 1;
    function paintQty() { var v = document.getElementById('dl-qv'); if (v) v.textContent = String(qty); }
    box.querySelectorAll('[data-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        qty = Math.max(1, Math.min(100, qty + Number(b.dataset.q)));
        paintQty();
      });
    });
    document.getElementById('dl-addcart').addEventListener('click', function (e) {
      var pid = window.__curPid;
      if (pid && window.DLStore) window.DLStore.addToCart(pid, qty, e.currentTarget);
    });
    document.getElementById('dl-buynow').addEventListener('click', function () {
      var pid = window.__curPid;
      if (!pid || !window.DLStore) return;
      window.DLStore.addToCart(pid, qty);
      setTimeout(function () { if (window.DLStore.showCart) window.DLStore.showCart(); }, 60);
    });
    document.getElementById('dl-wish').addEventListener('click', function () {
      var pid = window.__curPid;
      if (!pid) return;
      var list = wishList(), i = list.indexOf(pid);
      if (i >= 0) list.splice(i, 1); else list.push(pid);
      wishSave(list);
    });
    /* reset the selector each time a product opens */
    var open = window.openProductPage;
    if (open && !window.__dlBuyHooked) {
      window.__dlBuyHooked = true;
      window.openProductPage = function (id) {
        qty = 1; paintQty();
        var self = this, args = arguments, r;
        dlFlash(function () {
          r = open.apply(self, args);
          function late() {
            paintWish();
            try { applyProductDiscounts(); } catch (e) {}
            try { productOrder(); } catch (e) {}
            try { paintBest(); } catch (e) {}
            try { sdfTick(); } catch (e) {}
          }
          setTimeout(late, 90);
          setTimeout(late, 450);
          setTimeout(late, 1100);
        });
        return r;
      };
    }
  }

  /* ================= product page order on mobile ================= */
  function productOrder() {
    var stars = document.getElementById('dl-prod-stars');
    if (stars && /لا تقييمات/.test(stars.textContent || '')) stars.style.display = 'none';
    else if (stars) stars.style.display = '';
    if (!mobile()) return;
    var view = document.getElementById('product-full-view');
    if (!view) return;
    var grid = view.querySelector('.container > .grid');
    if (!grid || grid.children.length < 2) return;
    var media = grid.children[0], panel = grid.children[1];
    if (!media || !panel || media.className.indexOf('space-y-6') < 0) return;
    media.style.order = '1'; panel.style.order = '2';
    var box = media.querySelector('.dl-pmob');
    if (!box) {
      box = document.createElement('div');
      box.className = 'dl-pmob';
      var imgPanel = media.querySelector('.glass-panel');
      if (imgPanel && imgPanel.nextSibling) media.insertBefore(box, imgPanel.nextSibling);
      else media.appendChild(box);
    }
    var badges = panel.querySelectorAll(':scope > span');
    Array.prototype.slice.call(badges).forEach(function (n) { box.appendChild(n); });
    [document.getElementById('fp-badge'), document.getElementById('fp-title'), document.getElementById('fp-price'),
     stars, document.getElementById('fp-desc'), document.getElementById('dl-buy')].forEach(function (n) {
      if (n) box.appendChild(n);
    });
    [document.getElementById('fp-reviews-container'), document.getElementById('dl-prod-rev'),
     document.getElementById('fp-video-container')].forEach(function (n) {
      if (n) media.appendChild(n);
    });
  }

  /* ================= offers rail (same cards as the reference site) ================= */
  function money(n) { return Number(n || 0).toLocaleString('ar-EG'); }
  function offersRail() {
    if (document.getElementById('dl-offers-x') || offersRail.busy) return;
    offersRail.busy = true;
    var url = window.SUPABASE_URL, key = window.SUPABASE_ANON_KEY;
    if (!url || !key || !window.fetch) { buildOffers([], []); return; }
    function finish(bundles, discs) { buildOffers(bundles || [], discs || []); }
    fetch(url + '/rest/v1/rpc/dl_offers', {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: '{}'
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      finish(d && d.bundles, d && d.discounts);
    }).catch(function () { finish([], []); });
    if (!url || !key) finish([], []);
  }
  function buildOffers(bundles, discs) {
    offersRail.busy = false;
    if (document.getElementById('dl-offers-x')) return;
    var data = (typeof PRODUCTS_DATA !== 'undefined' && PRODUCTS_DATA) ? PRODUCTS_DATA : (window.PRODUCTS_DATA || []);
    var pkgCard = null;
    var pkg = data.filter(function (x) { return x.id === 'p15'; })[0];
    if (pkg) pkgCard = { kind: 'package', id: 'p15', title: pkg.name, sub: pkg.desc, img: pkg.img, old: null, price: pkg.price, pct: 0, ends: null };
    function prod(id) { for (var i = 0; i < data.length; i++) if (data[i].id === id) return data[i]; return null; }
    var cards = [];
    var now = Date.now();
    bundles.forEach(function (o) {
      if (o.ends_at && new Date(o.ends_at).getTime() <= now) return;
      if (o.starts_at && new Date(o.starts_at).getTime() > now) return;
      var items = o.items || [], imgs = [], old = 0, names = [], ends = o.ends_at || null;
      items.forEach(function (it) {
        var p = prod(it.id); if (!p) return;
        imgs.push(p.img); old += Number(p.price) * Number(it.qty || 1); names.push(p.name + ' × ' + (it.qty || 1));
        if (!ends) discs.forEach(function (d) { if (d.product_id === p.id && d.ends_at && (!ends || new Date(d.ends_at) < new Date(ends))) ends = d.ends_at; });
      });
      var price = Number(o.price) || 0;
      var pct = old > price ? Math.round((1 - price / old) * 100) : 0;
      cards.push({
        kind: 'bundle', id: o.id, title: o.title || 'عرض DentLeen', sub: o.description || names.join('، '),
        img: imgs[0] || 'logo.jpg', old: old, price: price, pct: pct, ends: ends
      });
    });
    window.__dlDisc = {};
    discs.forEach(function (d) {
      var p = prod(d.product_id); if (!p) return;
      if (d.ends_at && new Date(d.ends_at).getTime() <= now) return;
      if (d.starts_at && new Date(d.starts_at).getTime() > now) return;
      var old = Number(p.price) || 0;
      var off = d.kind === 'percent' ? old * Number(d.value) / 100 : Number(d.value);
      var price = Math.max(0, old - off);
      var pct = Math.round((1 - price / old) * 100);
      window.__dlDisc[p.id] = { old: old, price: price, pct: pct, ends: d.ends_at || null };
      cards.push({
        kind: 'product', id: p.id, title: p.name, sub: 'خصم على ' + p.name,
        img: p.img, old: old, price: price, pct: pct, ends: d.ends_at || null
      });
    });
    if (pkgCard) cards.unshift(pkgCard);
    if (!cards.length) return;

    var sec = document.createElement('section');
    sec.id = 'dl-offers-x';
    sec.className = 'dl-offers-sec';
    sec.innerHTML = '<div class="dl-offers-head"><h2>عروض</h2><a class="dl-offers-all" href="javascript:void(0)">كل العروض ←</a></div><div class="dl-orail"></div>';
    var rail = sec.querySelector('.dl-orail');
    cards.forEach(function (c) {
      var el = document.createElement('article');
      el.className = 'dl-ocard';
      el.innerHTML =
        '<div class="dl-ocard-img"><img src="' + esc(c.img) + '" alt="" loading="lazy" decoding="async">' +
        (c.pct > 0 ? '<span class="dl-ocard-badge">-' + c.pct + '%</span>' : '') + '</div>' +
        '<div class="dl-ocard-body"><h3>' + esc(c.title) + '</h3><p class="dl-ocard-sub">' + esc(c.sub) + '</p>' +
        '<div class="dl-ocard-prices"><b>' + money(c.price) + ' ج.م</b>' + (c.old > c.price ? '<s>' + money(c.old) + ' ج.م</s>' : '') + '</div>' +
        (c.ends ? '<div class="dl-ocard-timer" data-ends="' + esc(c.ends) + '"><span>ينتهي خلال</span><span class="dl-tbox"><b>0</b><i>يوم</i></span><span class="dl-tbox"><b>0</b><i>ساعة</i></span><span class="dl-tbox"><b>0</b><i>دقيقة</i></span><span class="dl-tbox"><b>0</b><i>ثانية</i></span></div>' : '') +
        '<button type="button" class="dl-ocard-buy">اشتري الآن</button></div>';
      function openCard() {
        if (c.kind === 'bundle') {
          var src = document.querySelector('#dl-offers [data-bundle="' + c.id + '"]');
          if (src) src.click();
          else if (window.DLStore && window.DLStore.showCart) window.DLStore.showCart();
        } else if (window.openProductPage) window.openProductPage(c.id);
      }
      function buyCard() {
        if (c.kind === 'bundle') {
          var src = document.querySelector('#dl-offers [data-bundle="' + c.id + '"]');
          if (src) src.click();
          else if (window.DLStore && window.DLStore.showCart) window.DLStore.showCart();
        } else if (window.DLStore && window.DLStore.addToCart) {
          window.DLStore.addToCart(c.id, 1);
          setTimeout(function () { if (window.DLStore.showCart) window.DLStore.showCart(); }, 60);
        } else openCard();
      }
      el.querySelector('.dl-ocard-buy').addEventListener('click', function (e) { e.stopPropagation(); buyCard(); });
      el.addEventListener('click', openCard);
      rail.appendChild(el);
    });
    var anchorEl = document.getElementById('dl-offers') || document.getElementById('products-grid');
    if (anchorEl && anchorEl.parentNode) anchorEl.parentNode.insertBefore(sec, anchorEl);
    else document.body.appendChild(sec);
    var old = document.getElementById('dl-offers');
    if (old) old.style.display = 'none';
    var all = sec.querySelector('.dl-offers-all');
    if (all) all.addEventListener('click', function () { rail.scrollBy({ left: rail.clientWidth * 0.9, behavior: 'smooth' }); });
    tickOffers();
    applyProductDiscounts();
    if (!window.__dlTick) { window.__dlTick = setInterval(tickOffers, 1000); }
  }
  function money2(n) { return Number(n || 0).toLocaleString('ar-EG'); }
  function applyProductDiscounts() {
    var disc = window.__dlDisc;
    if (!disc) return;
    $$('#products-grid > .product-card').forEach(function (card) {
      var m = (card.getAttribute('onclick') || '').match(/openProductPage\('([^']+)'/);
      var pid = m && m[1], d = pid && disc[pid];
      if (!d) return;
      var wrap = card.querySelector('.product-img-wrap');
      if (wrap && !wrap.querySelector('.dl-pdisc-badge')) {
        var badge = document.createElement('span');
        badge.className = 'dl-pdisc-badge';
        badge.textContent = '-' + d.pct + '%';
        wrap.appendChild(badge);
      }
      var holder = card.querySelector('.dl-card-price') || card.querySelector('.text-teal-300.font-black');
      if (holder && !holder.dataset.done) {
        holder.dataset.done = '1';
        holder.classList.add('dl-card-price');
        holder.innerHTML = '<s class="dl-old">' + money2(d.old) + '</s> ' + money2(d.price) +
          ' <span class="text-[8px] md:text-xs font-normal text-slate-400">ج.م</span>';
      }
    });
    var fp = document.getElementById('fp-price');
    var pid2 = window.__curPid, d2 = pid2 && disc[pid2];
    if (!fp) return;
    var existing = document.getElementById('dl-fp-disc');
    var ip = document.querySelector('#product-full-view .space-y-6 > .glass-panel');
    var cb = ip ? ip.querySelector('.dl-fp-corbadge') : null;
    if (!d2) { if (existing) existing.remove(); if (cb) cb.remove(); if (fp.dataset.orig) { fp.textContent = fp.dataset.orig; delete fp.dataset.orig; } return; }
    if (!fp.dataset.orig) fp.dataset.orig = fp.textContent;
    var want = money2(d2.price) + ' ج.م <s class="dl-old">' + money2(d2.old) + ' ج.م</s>';
    if (fp.innerHTML !== want) fp.innerHTML = want;
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'dl-fp-disc';
      existing.className = 'dl-fp-disc';
      existing.innerHTML = '<span class="dl-pdisc-badge inline">-' + d2.pct + '%</span>' +
        (d2.ends ? ' <span class="dl-fp-timer" data-ends="' + esc(d2.ends) + '"></span>' : '');
      fp.parentNode.insertBefore(existing, fp.nextSibling);
    }
    if (ip && !cb) {
      cb = document.createElement('span');
      cb.className = 'dl-fp-corbadge';
      ip.appendChild(cb);
    }
    if (cb) cb.textContent = '-' + d2.pct + '%';
  }
  function tickOffers() {
    var store = document.getElementById('dl-offers');
    if (store && document.getElementById('dl-offers-x')) store.style.display = 'none';
    var boxes = $$('#dl-offers-x [data-ends]');
    if (!boxes.length) return;
    var now = Date.now();
    boxes.forEach(function (box) {
      var end = new Date(box.getAttribute('data-ends')).getTime();
      var left = Math.max(0, end - now);
      var s = Math.floor(left / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
      var vals = [d, h, m, s % 60];
      var cells = box.querySelectorAll('.dl-tbox b');
      for (var i = 0; i < cells.length && i < 4; i++) cells[i].textContent = String(vals[i]).padStart(2, '0');
      if (left <= 0) box.style.display = 'none';
    });
    var fpT = document.querySelector('.dl-fp-timer[data-ends]');
    if (fpT) {
      var end2 = new Date(fpT.getAttribute('data-ends')).getTime(), left2 = Math.max(0, end2 - now), s2 = Math.floor(left2 / 1000);
      fpT.textContent = left2 <= 0 ? '' : 'ينتهي خلال ' + Math.floor(s2 / 86400) + ' يوم ' + Math.floor(s2 % 86400 / 3600) + ' ساعة ' + Math.floor(s2 % 3600 / 60) + ' دقيقة';
    }
  }


  /* ================= card qty steppers ================= */
  function cardSteppers() {
    $$('#products-grid .dl-add, #dl-offers-x .dl-add').forEach(function (btn) {
      if (btn.parentElement.querySelector('.dl-cq')) return;
      var q = document.createElement('span');
      q.className = 'dl-cq';
      q.innerHTML = '<button type="button" data-d="-1" aria-label="أقل">−</button><b>1</b><button type="button" data-d="1" aria-label="أكثر">+</button>';
      q.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var n = q.querySelector('b');
          n.textContent = Math.max(1, Math.min(20, (parseInt(n.textContent) || 1) + Number(b.dataset.d)));
        });
      });
      q.addEventListener('click', function (e) { e.stopPropagation(); });
      btn.parentElement.insertBefore(q, btn);
    });
    if (window.DLStore && window.DLStore.addToCart && !window.__dlQtyWrapped) {
      window.__dlQtyWrapped = true;
      var rawAdd = window.DLStore.addToCart;
      window.DLStore.addToCart = function (id, q, btn) {
        var n = 1, w = btn && btn.parentElement ? btn.parentElement.querySelector('.dl-cq b') : null;
        if (w) { n = parseInt(w.textContent) || 1; w.textContent = '1'; }
        rawAdd(id, n, btn);
      };
    }
  }


  /* ================= product video fullscreen ================= */
  function videoFS() {
    var c = document.getElementById('fp-video-container');
    var v = document.getElementById('fp-video');
    if (!c || !v || c.querySelector('.dl-vfs')) return;
    c.style.position = 'relative';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dl-vfs'; b.setAttribute('aria-label', 'ملء الشاشة');
    b.innerHTML = '<i class="fas fa-expand"></i>';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      try {
        if (v.requestFullscreen) v.requestFullscreen();
        else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
        else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
        else {
          var ov = document.createElement('div');
          ov.className = 'dl-vlb';
          ov.innerHTML = '<button type="button" class="dl-vlb-x" aria-label="إغلاق">×</button>';
          var clone = v.cloneNode(true); clone.controls = true; clone.autoplay = true;
          ov.appendChild(clone);
          ov.addEventListener('click', function (ev) { if (ev.target === ov || ev.target.className === 'dl-vlb-x') ov.remove(); });
          document.body.appendChild(ov);
          clone.play && clone.play().catch(function () {});
        }
      } catch (err) { try { v.webkitEnterFullscreen && v.webkitEnterFullscreen(); } catch (e2) {} }
    });
    c.appendChild(b);
  }


  /* ================= animated top-left menu ================= */
  function menu() {
    if (document.getElementById('dl-burger')) return;
    var host = document.querySelector('.dl-mob');
    if (!host) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'dl-burger'; b.setAttribute('aria-label', 'القائمة');
    b.innerHTML = '<i></i><i></i><i></i>';
    host.insertBefore(b, host.firstChild);
    var panel = document.createElement('nav');
    panel.id = 'dl-menu'; panel.setAttribute('aria-label', 'القائمة الرئيسية');
    panel.innerHTML =
      '<a href="javascript:void(0)" data-act="home"><i class="fas fa-house"></i> الرئيسية</a>' +
      '<a href="javascript:void(0)" data-act="products"><i class="fas fa-cubes"></i> المنتجات</a>' +
      '<a href="javascript:void(0)" data-act="offers"><i class="fas fa-tags"></i> العروض</a>' +
      '<a href="javascript:void(0)" data-act="reviews"><i class="fas fa-comment-dots"></i> آراء الأطباء</a>' +
      '<a href="contact.html"><i class="fas fa-headset"></i> تواصل معنا</a>';
    document.body.appendChild(panel);
    var open = false;
    function set(v) {
      open = v;
      b.classList.toggle('open', v); panel.classList.toggle('open', v);
    }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!open); });
    document.addEventListener('click', function (e) { if (open && !panel.contains(e.target)) set(false); });
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        set(false);
        var act = a.dataset.act;
        if (act === 'home') { if (window.showMainView) window.showMainView(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        else if (act === 'products' || act === 'reviews') {
          if (window.showMainView) window.showMainView();
          var t = document.getElementById(act === 'products' ? 'products' : 'feedback-section');
          if (t) setTimeout(function () { t.scrollIntoView({ behavior: 'smooth' }); }, 60);
        } else if (act === 'offers') {
          if (window.showMainView) window.showMainView();
          var t2 = document.getElementById('dl-offers-x') || document.getElementById('products');
          if (t2) setTimeout(function () { t2.scrollIntoView({ behavior: 'smooth' }); }, 60);
        }
      });
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 768 && open) set(false); }, { passive: true });
  }


  /* ================= marquee strip ================= */
  function marquee() {
    var words = ['حشو عصب', 'حشو تجميلي', 'كواشف تسوس', 'وقف نزيف', 'تبييض الأسنان', 'مستلزمات عيادات', 'توصيل لكل المحافظات'];
    var half = words.map(function (w) { return '<span>' + w + '</span><i>✦</i>'; }).join('');
    function band(after, before) {
      var el = document.createElement('div');
      el.className = 'dl-marquee'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="dl-mq-track">' + half + half + half + half + '</div>';
      if (before) before.parentNode.insertBefore(el, before);
      else if (after && after.parentNode) after.parentNode.insertBefore(el, after.nextSibling);
    }
    if (!document.querySelector('.dl-marquee')) band(document.querySelector('.dl-hero'), null);
  }


  /* ================= SDF size variant (merged p1/p2) ================= */
  function mountSdfPicker() {
    var box = document.getElementById('dl-buy');
    if (!box || document.getElementById('dl-size')) return;
    var w = document.createElement('div');
    w.id = 'dl-size';
    w.innerHTML = '<div class="dl-buy-lbl">الحجم</div><div class="dl-size-row"><button type="button" data-s="1" class="on">1 مل</button><button type="button" data-s="4">4 مل</button></div>';
    box.insertBefore(w, box.firstChild);
    w.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.classList.contains('on')) return;
        if (b.dataset.s === '4') showSdfConfirm(function () { applySdf('4'); });
        else applySdf('1');
      });
    });
  }
  function applySdf(size) {
    var data = (typeof PRODUCTS_DATA !== 'undefined' && PRODUCTS_DATA) ? PRODUCTS_DATA : [];
    var pid = size === '4' ? 'p2' : 'p1';
    var p = null;
    for (var i = 0; i < data.length; i++) if (data[i].id === pid) p = data[i];
    if (!p) return;
    window.__curPid = pid;
    var t = document.getElementById('fp-title'); if (t) t.textContent = p.name;
    var pr = document.getElementById('fp-price');
    if (pr) { delete pr.dataset.orig; var x = document.getElementById('dl-fp-disc'); if (x) x.remove(); pr.textContent = Number(p.price).toLocaleString('ar-EG') + ' ج.م'; }
    var im = document.getElementById('fp-image');
    if (im) { im.removeAttribute('srcset'); im.src = p.img; im.alt = p.name; }
    var vc = document.getElementById('fp-video-container'); if (vc) vc.classList.toggle('hidden', size === '4');
    var w = document.getElementById('dl-size');
    if (w) w.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === size); });
    try { applyProductDiscounts(); } catch (e) {}
    try { productOrder(); } catch (e) {}
  }
  function showSdfConfirm(yes) { window.dlConfirm('متأكد إنك عايز حجم الـ 4 مل؟', yes); }
  window.dlConfirm = function (msg, yes) {
    var ov = document.createElement('div');
    ov.className = 'dl-sdfc';
    var box = document.createElement('div'); box.className = 'dl-sdfc-box';
    var p = document.createElement('p'); p.textContent = msg;
    var btns = document.createElement('div'); btns.className = 'dl-sdfc-btns';
    var y = document.createElement('button'); y.type = 'button'; y.className = 'y'; y.textContent = 'نعم';
    var n = document.createElement('button'); n.type = 'button'; n.className = 'n'; n.textContent = 'لا';
    btns.appendChild(y); btns.appendChild(n); box.appendChild(p); box.appendChild(btns); ov.appendChild(box);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    y.addEventListener('click', function () { ov.remove(); yes(); });
    n.addEventListener('click', function () { ov.remove(); });
    document.body.appendChild(ov);
  };
  window.dlSdfGrid = function (size) {
    if (size === '4') {
      showSdfConfirm(function () { window.__dlSdfPre = '4'; if (window.openProductPage) window.openProductPage('p1'); });
    } else {
      window.__dlSdfPre = '1';
      if (window.openProductPage) window.openProductPage('p1');
    }
  };
  function sdfTick() {
    if (!document.getElementById('product-full-view') || !document.getElementById('product-full-view').classList.contains('active')) return;
    var cur = window.__curPid;
    if (cur === 'p1' || cur === 'p2' || window.__dlSdfPre) {
      mountSdfPicker();
      if (window.__dlSdfPre) { var pre = window.__dlSdfPre; window.__dlSdfPre = null; applySdf(pre === '1' ? '1' : '4'); }
      else if (cur === 'p1') {
        var w = document.getElementById('dl-size');
        if (w && !w.querySelector('button[data-s="1"]').classList.contains('on')) applySdf('1');
      }
    } else {
      var w2 = document.getElementById('dl-size'); if (w2) w2.remove();
    }
  }

  /* ================= boot ================= */
  var scrollT=null;
  function scrollState() {
    window.addEventListener('scroll', function () {
      var h=document.documentElement;
      if(!h.classList.contains('dl-scrolling'))h.classList.add('dl-scrolling');
      if(scrollT)clearTimeout(scrollT);
      scrollT=setTimeout(function(){h.classList.remove('dl-scrolling')},140);
    }, { passive: true });
  }
  function boot() {
    try { mountHeaderBtns(); } catch (e) {}
    try { menu(); } catch (e) {}
    try { marquee(); } catch (e) {}
    try { progress(); } catch (e) {}
    try { splash(); } catch (e) {}
    try { prepReveals(); } catch (e) {}
    try { reveals(); } catch (e) { showAll(); }
    try { counters(); } catch (e) {}
    try { contact(); } catch (e) {}
    try { buyBox(); } catch (e) {}
    try { productOrder(); } catch (e) {}
    try { offersRail(); } catch (e) {}
    try { cardSteppers(); } catch (e) {}
    try { videoFS(); } catch (e) {}
    try { scrollState(); } catch (e) {}
    setTimeout(function () { try { videoFS(); } catch (e) {} }, 1500);
    setTimeout(reorderHeader, 60);
    setTimeout(reorderHeader, 1300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* store.js builds the cart button and account state after this file loads */
  setTimeout(function () { try { contact(); } catch (e) {} try { buyBox(); } catch (e) {} try { paintWish(); } catch (e) {} try { offersRail(); } catch (e) {} try { cardSteppers(); } catch (e) {} }, 1200);
  window.addEventListener('resize', function () { try { productOrder(); } catch (e) {} }, { passive: true });
})();
