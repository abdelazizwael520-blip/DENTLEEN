/* DentLeen store: سلة، طلبات، حساب عميل، اسعار وآراء من Supabase */
(function () {
  'use strict';
  var CFG = { SUPABASE_URL: window.SUPABASE_URL, SUPABASE_ANON_KEY: window.SUPABASE_ANON_KEY };
  var configured = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  var sb = null, user = null;
  var bundleSelection=[],quoteTimer=null,quoteSeq=0,promoQuote=null;
  try{bundleSelection=JSON.parse(localStorage.getItem('dl_bundles')||'[]');if(!Array.isArray(bundleSelection))bundleSelection=[]}catch(e){}
  var orderWa = '201550300081';
  var welcomePts = 25, justJoined = false, per100 = 20, pval = 1, balance = 0, balLoaded = false;
  function earnFor(total) { return Math.floor(total / 100) * per100; }
  async function fetchBalance() { balance = 0; balLoaded = true; if (!sb || !user) return; var r = await sb.rpc('my_points'); if (r && !r.error && typeof r.data === 'number') balance = r.data; paintHomePoints(); }
  var dbReviews = [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { return Number(n).toLocaleString('ar-EG'); };
  var STATUS = { 'new': 'جديد', confirmed: 'تم التأكيد', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' };



  document.addEventListener('visibilitychange',function(){if(!document.hidden && user && sb)fetchBalance();});
  async function refreshAdminEntry(){
    document.querySelectorAll('a[href="admin.html"],a[href="/admin.html"]').forEach(function(a){a.hidden=true;a.style.display='none';});
    var entry=$('#dl-admin-entry');if(entry)entry.innerHTML='';
    if(!user || !sb)return;var r=await sb.rpc('is_admin');if(r.error || r.data!==true)return;
    document.querySelectorAll('a[href="admin.html"],a[href="/admin.html"]').forEach(function(a){a.hidden=false;a.style.display='';});
    if(entry)entry.innerHTML='<a class="dl-btn alt" href="admin.html" style="margin:8px 0">لوحة التحكم</a>';
  }

  /* ---------- سلة ---------- */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem('dl_cart') || '[]'); } catch (e) { cart = []; }
  function saveCart() {try{localStorage.setItem('dl_bundles',JSON.stringify(bundleSelection))}catch(e){} try { localStorage.setItem('dl_cart', JSON.stringify(cart)); } catch (e) {} renderBadge(); queueCartSync(); }
  var cartSyncTimer=null;
  function queueCartSync(){if(!sb)return;clearTimeout(cartSyncTimer);cartSyncTimer=setTimeout(syncAlertCart,900);}
  async function syncAlertCart(){
    if(!sb)return;try{var id=localStorage.getItem('dl_alert_cart_id');if(!id){if(!cart.length)return;id=crypto.randomUUID();localStorage.setItem('dl_alert_cart_id',id);}await sb.rpc('sync_alert_cart',{p_cart:id,p_items:cart.map(function(x){return {id:x.id,qty:x.qty};}),p_governorate:($('#o-gov')||{}).value||localStorage.getItem('dl_cart_gov')||'',p_points:$('#o-pts')?ptsVal():Number(localStorage.getItem('dl_cart_points')||0)});}catch(e){}
  }
  /* ---------- التقاط تليفون الضيف لتنبيهات السلة المتروكة ---------- */
  var followTimer=null,lastFollowKey='';
  function queueGuestFollowup(){if(!sb)return;clearTimeout(followTimer);followTimer=setTimeout(syncGuestFollowup,1200);}
  async function syncGuestFollowup(){
    if(!sb)return;try{
      var phEl=$('#o-phone');if(!phEl)return;
      var ph=phEl.value.trim();if(!/^[0-9+\s-]{8,20}$/.test(ph))return;
      if(!cart.length)return;
      var id=localStorage.getItem('dl_alert_cart_id');if(!id){id=crypto.randomUUID();localStorage.setItem('dl_alert_cart_id',id);}
      var nm=(($('#o-name')||{}).value||'').trim();
      var key=id+'|'+ph+'|'+nm;if(key===lastFollowKey)return;lastFollowKey=key;
      await syncAlertCart();
      await sb.rpc('set_cart_followup',{p_cart:id,p_consent:true,p_phone:ph,p_name:nm});
    }catch(e){}
  }
  document.addEventListener('input',function(e){var t=e.target;if(t&&(t.id==='o-phone'||t.id==='o-name'))queueGuestFollowup();});
  document.addEventListener('blur',function(e){var t=e&&e.target;if(t&&t.id==='o-phone')queueGuestFollowup();},true);

  function prod(id) { return PRODUCTS_DATA.find(function (p) { return p.id === id; }); }
  function cleanCart() { cart = cart.filter(function (c) { return prod(c.id) && c.qty > 0; }); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function flyTarget() {
    var view = document.getElementById('product-full-view'), open = view && view.classList.contains('active');
    var n = document.getElementById('dl-nav-cart'); if (!n || !n.getBoundingClientRect().width) n = document.getElementById('dl-mob-cart');
    if (n && !open) { var r = n.getBoundingClientRect(); if (r.width && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth) return { el: n, r: r }; }
    var f = document.getElementById('dl-fab'); return { el: f, r: f.getBoundingClientRect() };
  }
  function flyFrom(img) {
    var sr = img.getBoundingClientRect(); if (!sr.width) return null;
    var t = flyTarget(), size = Math.min(110, Math.max(60, sr.width * .5));
    var sx = sr.left + sr.width / 2 - size / 2, sy = sr.top + sr.height / 2 - size / 2;
    var tx = t.r.left + t.r.width / 2 - size / 2, ty = t.r.top + t.r.height / 2 - size / 2;
    var c = document.createElement('img'); c.src = img.currentSrc || img.src; c.className = 'dl-fly';
    c.style.cssText = 'left:0;top:0;width:' + size + 'px;height:' + size + 'px';
    document.body.appendChild(c);
    var mx = (sx + tx) / 2, my = Math.min(sy, ty) - 110;
    var a = c.animate([
      { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1)', opacity: 1, offset: 0 },
      { transform: 'translate(' + mx + 'px,' + my + 'px) scale(.75) rotate(-8deg)', opacity: 1, offset: .5 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.18)', opacity: .5, offset: 1 }
    ], { duration: 760, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' });
    return { anim: a, el: c, target: t.el };
  }
  function addToCart(id, q, btn) {
    var sp = prod(id); if (sp && sp.stock === 0) { toast('المنتج ده نفد حاليًا'); return; }
    var c = cart.find(function (x) { return x.id === id; });
    if (c) c.qty = Math.min(100, c.qty + (q || 1)); else cart.push({ id: id, qty: q || 1 });
    var cc = cart.find(function (x) { return x.id === id; }); if (sp && sp.stock != null && cc.qty > sp.stock) { cc.qty = sp.stock; toast('المتاح ' + sp.stock + ' بس'); }
    var view = document.getElementById('product-full-view'), open = view && view.classList.contains('active');
    var src = null;
    if (btn && btn.closest && btn.closest('.product-card')) src = btn.closest('.product-card').querySelector('img');
    else if (open && id === window.__curPid) src = document.getElementById('fp-image');
    var fly = (!reduce && src && src.animate) ? flyFrom(src) : null;
    if (fly) holdBadge = true;
    saveCart();
    if (fly) {
      var landed = false;
      var land = function () {
        if (landed) return; landed = true;
        fly.el.remove(); holdBadge = false; renderBadge();
        [fly.target, document.getElementById('dl-fab')].forEach(function (e) { if (e) { e.classList.remove('dl-bump'); void e.offsetWidth; e.classList.add('dl-bump'); } });
        var bd = document.getElementById('dl-badge'); if (bd) { bd.classList.remove('tick'); void bd.offsetWidth; bd.classList.add('tick'); }
      };
      fly.anim.onfinish = land; setTimeout(land, 1000);
    } else { var f = document.getElementById('dl-fab'); if (f) { f.classList.remove('bump'); void f.offsetWidth; f.classList.add('bump'); } }
    toast('تمت الإضافة للسلة');
    if (btn && btn.classList && btn.classList.contains('dl-add')) { var o = btn.innerHTML; btn.classList.add('done'); btn.innerHTML = '<i class="fas fa-check"></i> تمت الإضافة'; setTimeout(function () { btn.classList.remove('done'); btn.innerHTML = o; }, 1100); }
  }
  function cartCount() { return cart.reduce(function (a, c) { return a + c.qty; }, 0); }
  function cartTotal() { return cart.reduce(function (a, c) { var p = prod(c.id); return a + (p ? p.price * c.qty : 0); }, 0); }

  /* ---------- واجهة ---------- */
  var css = document.createElement('style');
  css.textContent = '.dl-ov{position:fixed;inset:0;background:rgba(3,15,28,.75);z-index:5000;display:flex;align-items:center;justify-content:center;padding:12px;opacity:0;visibility:hidden;transition:opacity .2s ease,visibility 0s linear .2s}.dl-ov.open{opacity:1;visibility:visible;transition:opacity .2s ease}.dl-panel{transform:translateY(24px) scale(.97);transition:transform .28s cubic-bezier(.2,.8,.2,1);will-change:transform}.dl-ov.open .dl-panel{transform:none}.dl-btn,.dl-q,#dl-fab,.dl-add{-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .12s ease,filter .15s ease}.dl-btn:active,.dl-q:active,#dl-fab:active,.dl-add:active{transform:scale(.94)}@media (hover:hover) and (pointer:fine){.dl-btn:hover{filter:brightness(1.07)}}@keyframes dlBump{0%{transform:scale(1)}40%{transform:scale(1.22)}100%{transform:scale(1)}}#dl-fab.bump{animation:dlBump .35s ease}@keyframes dlPop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}@keyframes dlDraw{to{stroke-dashoffset:0}}.dl-ok{width:84px;height:84px;margin:6px auto 12px;display:block;animation:dlPop .5s cubic-bezier(.2,.8,.2,1)}.dl-ok path{stroke-dasharray:40;stroke-dashoffset:40;animation:dlDraw .45s .25s ease forwards}@keyframes dlIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}.dl-row{animation:dlIn .25s ease both}@media (prefers-reduced-motion:reduce){.dl-ov,.dl-panel,.dl-row{transition:none!important;animation:none!important}}.dl-add{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:8px;padding:9px 0;border-radius:12px;font-weight:900;font-size:13px;background:linear-gradient(90deg,#2dd4bf,#38bdf8);color:#04202e;border:0;cursor:pointer;font-family:inherit;box-shadow:0 6px 18px rgba(45,212,191,.25)}@media(min-width:768px){.dl-add{font-size:15px;padding:12px 0;border-radius:14px}}.dl-add.done{background:#10b981}' +
    '.dl-panel{width:100%;max-width:480px;max-height:92vh;overflow:auto;background:#0b2b47;border:1px solid rgba(150,200,240,.25);border-radius:22px;padding:20px;color:#e8f3fc;text-align:right}' +
    '.dl-in{width:100%;background:#071f35;border:1px solid rgba(150,200,240,.25);border-radius:12px;padding:10px 12px;color:#fff;margin-top:4px;margin-bottom:10px;font-family:inherit}' +
    '.dl-btn{display:block;width:100%;text-align:center;font-weight:800;padding:12px;border-radius:14px;background:linear-gradient(90deg,#2dd4bf,#38bdf8);color:#04202e;cursor:pointer;border:0;font-family:inherit}' +
    '.dl-btn.alt{background:#123f63;color:#cfe6fa;border:1px solid rgba(150,200,240,.3)}' +
    '.dl-lbl{font-size:12px;color:#9cc3e6}.dl-row{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(150,200,240,.15)}' +
    '.dl-q{width:28px;height:28px;border-radius:8px;background:#123f63;color:#fff;font-weight:900;border:0;cursor:pointer}' +
    '#dl-fab{position:fixed;left:24px;bottom:96px;z-index:2500;width:56px;height:56px;border-radius:18px;background:linear-gradient(135deg,#38bdf8,#2dd4bf);color:#04202e;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 10px 30px rgba(0,0,0,.4);cursor:pointer;border:0;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s ease,visibility 0s linear .25s}#dl-fab.has{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .2s ease}' +
    '#dl-badge{position:absolute;top:-6px;right:-6px;background:#f59e0b;color:#111;font-size:11px;font-weight:900;min-width:20px;height:20px;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:0 4px}' +
    '#dl-toast{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);background:#0d3b5f;color:#fff;padding:10px 18px;border-radius:12px;z-index:6000;border:1px solid #38bdf8;display:none;font-weight:700}';
  css.textContent += '.dl-panel{box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 0 1px rgba(125,211,252,.1) inset;background:linear-gradient(160deg,#0d3250,#0a2540);border-radius:26px}' +
    '.dl-in{transition:border-color .2s,box-shadow .25s,background .2s;outline:0}.dl-in:focus{border-color:#2dd4bf;box-shadow:0 0 0 3px rgba(45,212,191,.25),0 0 22px rgba(45,212,191,.22);background:#08263f}' +
    '.dl-btn{border-radius:999px;box-shadow:0 8px 22px rgba(45,212,191,.22)}.dl-btn.alt{box-shadow:none}' +
    '.dl-spring{animation:dlSpring .5s cubic-bezier(.34,1.56,.64,1) both}@keyframes dlSpring{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}' +
    '.dl-ov.open .dl-panel{transition:transform .45s cubic-bezier(.34,1.56,.64,1)}' +
    '#dl-badge.tick{animation:dlTick .4s cubic-bezier(.34,1.56,.64,1)}@keyframes dlTick{0%{transform:translateY(8px) scale(.5);opacity:.3}100%{transform:none;opacity:1}}' +
    '.dl-bump{animation:dlBump .4s cubic-bezier(.34,1.56,.64,1)}' +
    '.dl-fly{position:fixed;z-index:7000;pointer-events:none;border-radius:16px;object-fit:contain;background:#0f3a5a;box-shadow:0 10px 30px rgba(0,0,0,.4)}' +
    '.dl-pill{position:relative;overflow:hidden;height:54px;display:flex;align-items:center;justify-content:center;transition:background .35s,box-shadow .35s}' +
    '.dl-pill .lbl{transition:opacity .2s,transform .2s}.dl-pill .scene{position:absolute;inset:0;opacity:0;transition:opacity .2s;pointer-events:none}' +
    '.dl-pill[data-state=drive]{background:#0a1d30;box-shadow:0 8px 24px rgba(0,0,0,.4)}.dl-pill[data-state=drive] .lbl{opacity:0;transform:translateY(-8px)}.dl-pill[data-state=drive] .scene{opacity:1}' +
    '.dl-pill .road{position:absolute;left:0;right:0;bottom:11px;height:2px;background:repeating-linear-gradient(90deg,rgba(150,200,240,.5) 0 12px,transparent 12px 24px);animation:dlRoad .5s linear infinite}@keyframes dlRoad{to{background-position:-24px 0}}' +
    '.dl-pill .van{position:absolute;bottom:12px;left:-110px;width:92px;height:42px}.dl-pill[data-state=drive] .van{animation:dlDrive 2.3s cubic-bezier(.45,.05,.25,1) forwards}' +
    '@keyframes dlDrive{0%{left:-110px}38%{left:calc(50% - 46px)}58%{left:calc(50% - 46px)}100%{left:calc(100% + 30px)}}' +
    '.dl-pill .parcel{position:absolute;left:14px;top:3px;width:13px;height:11px;background:#d9a066;border-radius:2px;animation:dlDrop .5s .25s cubic-bezier(.34,1.56,.64,1) both}@keyframes dlDrop{from{transform:translateY(-26px);opacity:0}to{transform:none;opacity:1}}' +
    '.dl-pill .ok{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;opacity:0;transform:scale(.6);transition:opacity .25s,transform .45s cubic-bezier(.34,1.56,.64,1);font-weight:900;color:#fff}' +
    '.dl-pill[data-state=done]{background:#0f7a55;box-shadow:0 8px 26px rgba(16,185,129,.4)}.dl-pill[data-state=done] .lbl{opacity:0}.dl-pill[data-state=done] .ok{opacity:1;transform:none}' +
    '@media (prefers-reduced-motion:reduce){.dl-pill .van,.dl-pill .road,.dl-spring,#dl-badge.tick,.dl-bump{animation:none!important}}';
  css.textContent += '.dl-order-card{border:1px solid rgba(150,200,240,.25);border-radius:18px;padding:14px;margin:12px 0;background:rgba(2,17,31,.22)}.dl-order-item{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid rgba(150,200,240,.14);font-size:13px}.dl-order-item img{width:52px;height:52px;object-fit:contain;background:#fff;border-radius:10px}.dl-order-item strong{font-size:12px;white-space:nowrap}.dl-invoice{padding:12px 0;line-height:1.9}.dl-invoice>div{display:flex;justify-content:space-between;gap:12px;font-size:13px}.dl-invoice .dl-invoice-total{font-size:17px;color:#5eead4;border-top:1px solid rgba(150,200,240,.2);padding-top:8px;margin-top:6px}#dl-home-points{display:none;align-items:center;margin:10px 5px;padding:9px 15px;border-radius:999px;border:1px solid #5eead4;background:#123f63;color:#d9fff7;font:700 13px inherit;cursor:pointer}';
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.innerHTML =
    '<button id="dl-fab" aria-label="السلة"><i class="fas fa-cart-shopping"></i><span id="dl-badge" style="display:none">0</span></button>' +
    '<div class="dl-ov" id="dl-cart"><div class="dl-panel" id="dl-cart-body"></div></div>' +
    '<div class="dl-ov" id="dl-acc"><div class="dl-panel" id="dl-acc-body"></div></div>' +
    '<div id="dl-toast"></div>';
  document.body.appendChild(root);
  ['dl-cart', 'dl-acc'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function (e) { if (e.target.id === id) { if(!window.DLNav||!DLNav.back())closeOv(id); } });
  });
  function openOv(id) { document.getElementById(id).classList.add('open'); }
  function closeOv(id) { document.getElementById(id).classList.remove('open'); }
  var tt;
  function toast(m) { var t = $('#dl-toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(tt); tt = setTimeout(function () { t.style.display = 'none'; }, 1800); }
  var holdBadge = false;
  function renderBadge() { if (holdBadge) return; var b = $('#dl-badge'), n = cartCount(); b.textContent = n; b.style.display = n ? 'flex' : 'none'; var f = $('#dl-fab'); if (f) f.classList.toggle('has', n > 0); var h = $('#dl-nav-cart-n'); if (h) h.textContent = n ? '(' + n + ')' : ''; var mb = $('#dl-mob-n'); if (mb) { mb.textContent = n; mb.style.display = n ? 'flex' : 'none'; } }

  // روابط الهيدر
  var nav = $('header nav');
  if (nav) {
    var last = nav.lastElementChild, cls = last ? last.className : '';
    var a1 = document.createElement('a'); a1.href = 'javascript:void(0)'; a1.className = cls;
    a1.className = cls + ' dl-navx'; a1.id = 'dl-nav-cart'; a1.innerHTML = (window.DLIcons?window.DLIcons.cart(20):'<i class="fas fa-cart-shopping"></i>')+' السلة <span id="dl-nav-cart-n"></span>';
    a1.onclick = function () { showCart(); };
    var a2 = document.createElement('a'); a2.href = 'javascript:void(0)'; a2.className = cls + ' dl-navx';
    a2.innerHTML = '<i class="fas fa-user"></i> <span id="dl-nav-acc">حسابي</span>';
    a2.onclick = function () { showAccount(); };
    nav.appendChild(a1); nav.appendChild(a2);
  }
  $('#dl-fab').onclick = function () { showCart(); };
  var mc = $('#dl-mob-cart'), ma = $('#dl-mob-acc'); if (mc) mc.onclick = function () { showCart(); }; if (ma) ma.onclick = function () { showAccount(); }; var pa = $('#dl-pp-acc'); if (pa) pa.onclick = function () { showAccount(); };

  // زر اضف للسلة في صفحة المنتج
  var waBtn = document.getElementById('fp-whatsapp-btn');
  if (waBtn) {
    var cb = document.createElement('button');
    cb.id = 'fp-cart-btn'; cb.type = 'button';
    cb.className = 'flex items-center justify-center gap-3 w-full bg-gradient-to-r from-sky-400 to-teal-400 text-slate-950 font-black py-4 rounded-2xl shadow-xl transition transform hover:scale-[1.02]';
    cb.innerHTML = '<i class="fas fa-cart-plus text-2xl"></i> أضف إلى السلة';
    cb.onclick = function () { if (!window.__curPid) return; var qv = document.getElementById('dl-qv'); var q = qv ? (parseInt(qv.textContent, 10) || 1) : 1; addToCart(window.__curPid, q); };
    waBtn.parentNode.insertBefore(cb, waBtn);
  }

  /* ---------- السلة والطلب ---------- */
  function showCart(step) {
    if(step!=='checkout'&&window.DLNav)DLNav.enter('cart',function(){showCart();});
    cleanCart(); saveCart();
    var b = $('#dl-cart-body');
    if (!cart.length) {
      swapStep(b, 'cart', function () {
        b.innerHTML = head('السلة') + '<p style="padding:24px 0;text-align:center;color:#9cc3e6">السلة فاضية</p><button class="dl-btn alt" data-close>تصفح المنتجات</button>';
        bindCommon(b);
      });
      openOv('dl-cart'); return;
    }
    if (step === 'checkout') return showCheckout();
    var rows = cart.map(function (c) {
      var p = prod(c.id);
      return '<div class="dl-row"><img src="' + esc(p.img) + '" style="width:52px;height:52px;object-fit:contain;border-radius:10px;background:#0f3a5a"><div style="flex:1"><div style="font-weight:800;font-size:14px">' + esc(p.name) + '</div><div class="dl-lbl">' + fmt(p.price) + ' ج.م</div></div>' +
        '<button class="dl-q" data-d="' + esc(c.id) + '" data-n="-1">-</button><b>' + c.qty + '</b><button class="dl-q" data-d="' + esc(c.id) + '" data-n="1">+</button>' +
        '<button class="dl-q" data-rm="' + esc(c.id) + '" data-del style="background:#5b1f2a">×</button></div>';
    }).join('');
    swapStep(b, 'cart', function () {
      b.innerHTML = head('السلة') + rows +
        '<div id="dl-loy-cart"></div>' +
        '<div style="display:flex;justify-content:space-between;font-weight:900;font-size:18px;padding:14px 0"><span>الإجمالي</span><span style="color:#5eead4">' + fmt(cartTotal()) + ' ج.م</span></div>' +
        (sb && !user ? '<div style="border:1px dashed rgba(251,191,36,.6);border-radius:14px;padding:10px;margin-bottom:10px;color:#fde68a;font-weight:800;font-size:13px">🎁 سجّل بالإيميل وأكّد إيميلك وتابع طلباتك واجمع نقاط: هدية التسجيل الحالية ' + fmt(welcomePts) + ' نقطة هدية تخصمها من طلبك. <a href="javascript:void(0)" id="dl-cart-join" style="color:#5eead4;text-decoration:underline">سجّل دلوقتي</a></div>' : '') +
        '<div class="dl-lbl" style="margin-bottom:10px">الدفع عند الاستلام. الشحن ٧٠ ج.م للقاهرة والجيزة والدلتا والإسكندرية ومدن القناة، و١٠٠ ج.م للصعيد وباقي المحافظات — بيتحسب مع الخصم تلقائيًا في الخطوة الجاية.</div>' +
        '<button class="dl-btn" id="dl-go">'+(window.DLIcons?window.DLIcons.cart(26):'')+'<span>إتمام الطلب</span></button>';
      bindCommon(b);
      if(window.DLLoyalty&&user&&sb)DLLoyalty.mountCart(sb,user,b.querySelector('#dl-loy-cart'));
      b.querySelectorAll('[data-d]').forEach(function (x) { x.onclick = function () { bundleSelection=[];var c = cart.find(function (y) { return y.id === x.dataset.d; }); c.qty = Math.max(1, Math.min(100, c.qty + Number(x.dataset.n))); saveCart(); showCart(); }; });
      b.querySelectorAll('[data-rm]').forEach(function (x) { x.onclick = function () { bundleSelection=[];cart = cart.filter(function (y) { return y.id !== x.dataset.rm; }); saveCart(); showCart(); }; });
      $('#dl-go').onclick = function () { showCheckout(); };
      var cj = $('#dl-cart-join'); if (cj) cj.onclick = function () { closeOv('dl-cart'); showAccount('up'); };
    });
    openOv('dl-cart');
  }
  function head(t) { return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="font-size:20px;font-weight:900">' + t + '</h3><button data-close class="dl-q" style="width:34px;height:34px">×</button></div>'; }
  function bindCommon(b) { b.querySelectorAll('[data-close]').forEach(function (x) { x.onclick = function () { if(!window.DLNav||!DLNav.back())closeOv(b.parentNode.id); }; }); }
  function swapStep(b, step, render) {
    var prev = b.dataset.step; b.dataset.step = step;
    render();
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prev && prev !== step && !reduced) { b.classList.remove('dl-step-in'); void b.offsetWidth; b.classList.add('dl-step-in'); }
  }

  function waText(orderId, f, res) {
    var lines = ['طلب جديد من موقع DentLeen' + (orderId ? ' رقم #' + orderId : ''), ''];
    cart.forEach(function (c) { var p = prod(c.id); lines.push('• ' + p.name + ' × ' + c.qty + ' = ' + (p.price * c.qty) + ' ج.م'); });
    var disc = res ? Number(res.discount) : 0, tot = res ? Number(res.total) : cartTotal();
    if (disc > 0) { var label=({points:'خصم النقاط',coupon:'خصم الكوبون',product:'خصم المنتجات',bundle:'خصم البكج'})[res.discount_kind] || (Number(res.points_used)>0?'خصم النقاط':'خصم العرض');lines.push('', label + (Number(res.points_used)>0?' ('+res.points_used+' نقطة)':'') + ': -' + disc + ' ج.م'); }
    if (res && Number(res.shipping) > 0) lines.push('الشحن: ' + res.shipping + ' ج.م');
    lines.push('', 'الإجمالي: ' + tot + ' ج.م', '', 'الاسم: ' + f.name, 'التليفون: ' + f.phone, 'المحافظة: ' + (f.gov || '-'), 'العنوان: ' + f.address);
    if (f.notes) lines.push('ملاحظات: ' + f.notes);
    return 'https://wa.me/' + orderWa + '?text=' + encodeURIComponent(lines.join('\n'));
  }
  function showCheckout() {
    if(!cart.length)return showCart();
    if(window.DLNav)DLNav.enter('checkout',showCheckout);
    var saved = {}; try { saved = JSON.parse(localStorage.getItem('dl_cust') || '{}'); } catch (e) {}
    saved = Object.assign({}, prof || {}, user ? {} : {}, saved); if (user && prof) saved = Object.assign({}, saved, { name: saved.name || prof.name, phone: saved.phone || prof.phone });
    var b = $('#dl-cart-body');
    swapStep(b, 'checkout', function () {
    b.innerHTML = head('بيانات الطلب') +
      '<label class="dl-lbl">الاسم</label><input class="dl-in" id="o-name" value="' + esc(saved.name) + '">' +
      '<label class="dl-lbl">رقم التليفون</label><input class="dl-in" id="o-phone" inputmode="tel" value="' + esc(saved.phone) + '">' +
      '<label class="dl-lbl">المحافظة</label><select class="dl-in" id="o-gov"><option value="">اختار المحافظة</option>' + GOVS.map(function (g) { return '<option' + (g === saved.gov ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select>' +
      '<label class="dl-lbl">العنوان بالتفصيل</label><textarea class="dl-in" id="o-addr" rows="2">' + esc(saved.address) + '</textarea>' +
      '<label class="dl-lbl">ملاحظات (اختياري)</label><input class="dl-in" id="o-notes">' +
      '<label class="dl-lbl">كوبون خصم (اختياري)</label><input class="dl-in" id="o-coupon" maxlength="40" placeholder="كود الكوبون"><p class="dl-lbl">أكبر خصم واحد فقط، بدون جمع الخصومات. التوصيل خلال ٥ أيام.</p>'+
      pointsBox() +
      '<div id="o-sum" style="font-weight:900;margin:6px 0 12px"></div>' +
      '<div id="o-err" style="color:#fda4af;font-size:13px;margin-bottom:8px"></div>' +
      '<button class="dl-btn dl-pill" id="o-send" data-state="idle"><span class="lbl">تأكيد الطلب</span><span class="scene"><span class="road"></span><span class="van"><span class="parcel"></span><svg viewBox="0 0 92 42" width="92" height="42"><rect x="2" y="6" width="54" height="26" rx="3" fill="#f5efe6"/><rect x="2" y="20" width="54" height="4" fill="#f59e0b"/><path d="M56 12h18l10 11v9H56z" fill="#f5efe6"/><path d="M60 15h12l7 8H60z" fill="#7dd3fc"/><rect x="56" y="22" width="30" height="3" fill="#f59e0b"/><circle cx="20" cy="34" r="6" fill="#0a1d30" stroke="#cfe6fa" stroke-width="2.5"/><circle cx="70" cy="34" r="6" fill="#0a1d30" stroke="#cfe6fa" stroke-width="2.5"/><rect x="82" y="26" width="6" height="3" rx="1.5" fill="#fde68a"/></svg></span></span><span class="ok"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg> تم الطلب</span></button>' +
      '<button class="dl-btn alt" id="o-back" style="margin-top:8px">رجوع</button>' +
      (user ? '' : '<div class="dl-lbl" style="margin-top:10px;text-align:center">عندك حساب؟ <a href="javascript:void(0)" id="o-login" style="color:#5eead4">سجّل دخول</a> علشان تتابع طلباتك.</div>');
    bindCommon(b);
    $('#o-back').onclick = function () { if(!window.DLNav||!DLNav.back())showCart(); };
    var lg2 = $('#o-login2'); if (lg2) lg2.onclick = function () { closeOv('dl-cart'); showAccount('up'); };
    var lg = $('#o-login'); if (lg) lg.onclick = function () { closeOv('dl-cart'); showAccount(); };
      $('#o-coupon').oninput=updSum;$('#o-send').onclick = submitOrder; $('#o-gov').onchange = updSum; queueGuestFollowup();
    var pin = $('#o-pts');
    if (pin) {
      pin.oninput = updSum; $('#o-all').onclick = function () { var btn = $('#o-all'), on = btn.dataset.on !== '1'; btn.dataset.on = on ? '1' : '0'; pin.value = on ? maxPts() : 0; btn.classList.toggle('alt', !on); btn.style.background = on ? 'linear-gradient(90deg,#2dd4bf,#38bdf8)' : ''; btn.style.color = on ? '#04202e' : ''; btn.textContent = on ? tr('✓ تم استخدام نقاطك: خصم ', '✓ Points applied: ') + fmt(maxPts() * pval) + tr(' ج.م (اضغط للإلغاء)', ' EGP off (tap to cancel)') : tr('استخدم نقاطي = خصم ', 'Use my points = ') + fmt(maxPts() * pval) + tr(' ج.م', ' EGP off'); updSum(); };
    }
      updSum();
      if(sb)loadSettings().then(updSum);
    });
    openOv('dl-cart');
    if(sb)loadSettings().then(updSum);
    if (user && sb && !balLoaded) fetchBalance().then(function () { if ($('#o-name')) showCheckoutKeep(); });
  }
  function tr(ar, en) { return (window.DLLang && window.DLLang.lang && window.DLLang.lang() === 'en') ? en : ar; }
  function maxPts() { return Math.max(0, Math.min(balance, Math.floor(cartTotal() / pval))); }
  function pointsBox() {
    var rate = tr(per100 + ' نقطة لكل 100 ج.م', per100 + ' points per 100 EGP');
    if (!sb) return '';
    if (!user) return '<div style="border:1px dashed rgba(251,191,36,.6);border-radius:14px;padding:10px;margin:4px 0 10px;color:#fde68a;font-weight:800;font-size:13px;line-height:1.7">🎁 ' + tr('سجّل بالإيميل وأكّد إيميلك وتابع طلباتك واجمع نقاط: هدية التسجيل الحالية ', 'Sign up with your email, verify it, track your orders and collect points: current signup gift is ') + fmt(welcomePts) + tr(' نقطة هدية (= ', ' gift points (= ') + fmt(welcomePts * pval) + tr(' ج.م خصم)، وكمان ', ' EGP off), plus ') + rate + tr(' بعد تسليم الطلب. تقدر تكمل كزائر عادي. ', ' after delivery. You can continue as a guest. ') + '<a href="javascript:void(0)" id="o-login2" style="color:#5eead4;text-decoration:underline">' + tr('سجّل دلوقتي', 'Sign up now') + '</a></div>';
    var mx = maxPts();
    return '<div style="border:1px solid rgba(94,234,212,.45);border-radius:16px;padding:12px;margin:4px 0 10px;background:rgba(94,234,212,.07)"><div style="font-weight:900;color:#5eead4;font-size:15px">⭐ ' + tr('رصيد نقاطك: ', 'Your points balance: ') + fmt(balance) + tr(' نقطة ', ' points ') + '<span class="dl-lbl">' + tr('(كل نقطة = ', '(each point = ') + fmt(pval) + tr(' ج.م)', ' EGP)') + '</span></div>' +
      (balance > 0 && mx > 0 ? '<button type="button" id="o-all" class="dl-btn alt" data-on="0" style="margin-top:8px">' + tr('استخدم نقاطي = خصم ', 'Use my points = ') + fmt(mx * pval) + tr(' ج.م', ' EGP off') + '</button><input id="o-pts" type="number" min="0" max="' + mx + '" value="0" style="display:none">' : '<div class="dl-lbl" style="margin-top:4px">' + (balance > 0 ? tr('ضيف منتجات أكتر علشان تستخدم نقاطك.', 'Add more products to use your points.') : tr('اطلب واكسب ', 'Order and earn ') + rate + '.') + '</div>') + '</div>';
  }
  function ptsVal() { var el = $('#o-pts'); var n = el ? Math.floor(Number(el.value) || 0) : 0; return Math.max(0, Math.min(n, maxPts())); }
  var GOVS = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'البحر الأحمر', 'البحيرة', 'الفيوم', 'الغربية', 'الإسماعيلية', 'المنوفية', 'المنيا', 'القليوبية', 'الوادي الجديد', 'السويس', 'أسوان', 'الأقصر', 'أسيوط', 'بني سويف', 'بورسعيد', 'دمياط', 'الشرقية', 'جنوب سيناء', 'كفر الشيخ', 'مطروح', 'قنا', 'شمال سيناء', 'سوهاج'];
  var shipCfg = { def: 0, free: 0, fees: {} };
  function shipFor(gov, afterDisc) { if (shipCfg.free > 0 && afterDisc >= shipCfg.free) return 0; var f = shipCfg.fees[gov]; return (f != null && isFinite(f)) ? Number(f) : shipCfg.def; }
  function updSum() {
    var seq=++quoteSeq;clearTimeout(quoteTimer);var el=$('#o-sum');if(!el)return;el.textContent='جاري حساب أكبر خصم...';$('#o-send').disabled=true;
    quoteTimer=setTimeout(async function(){var r=await sb.rpc('dl_quote',{p_items:cart.map(function(c){return {id:c.id,qty:c.qty}}),p_points:ptsVal(),p_coupon:($('#o-coupon')||{}).value||'',p_bundles:bundleSelection});if(seq!==quoteSeq||!$('#o-sum'))return;if(r.error){$('#o-sum').textContent='الكوبون غير صالح أو العرض انتهى. راجع السلة أو امسح الكوبون.';return}promoQuote=r.data;var q=r.data,gv=($('#o-gov')||{}).value,ship=gv?shipFor(gv,q.after_discount):0;$('#o-sum').innerHTML='<div class="dl-lbl">مجموع الأصناف: '+fmt(q.subtotal)+' ج.م</div><div class="dl-lbl">أكبر خصم ('+esc(({none:'بدون',points:'نقاط',coupon:'كوبون',product:'منتجات',bundle:'بكج'})[q.discount_kind])+'): -'+fmt(q.discount)+' ج.م</div><div class="dl-lbl">الشحن: '+(gv?fmt(ship)+' ج.م':'اختار المحافظة')+'</div><b>الإجمالي: '+fmt(q.after_discount+ship)+' ج.م</b>';$('#o-send').disabled=false;},200);
  }
  function showCheckoutKeep() {
    var keep = { coupon: ($('#o-coupon')||{}).value||'', pts:ptsVal(), n: $('#o-name').value, p: $('#o-phone').value, g: $('#o-gov').value, a: $('#o-addr').value, o: $('#o-notes').value };
    showCheckout();
    $('#o-name').value = keep.n; $('#o-phone').value = keep.p; $('#o-gov').value = keep.g; $('#o-addr').value = keep.a; $('#o-notes').value = keep.o; if($('#o-coupon'))$('#o-coupon').value=keep.coupon;if($('#o-pts'))$('#o-pts').value=keep.pts;updSum();
  }
  async function submitOrder() {
    var f = { name: $('#o-name').value.trim(), phone: $('#o-phone').value.trim(), gov: $('#o-gov').value.trim(), address: $('#o-addr').value.trim(), notes: $('#o-notes').value.trim() };
    var err = $('#o-err');
    if (!f.name || !f.phone || !f.address) { err.textContent = 'اكتب الاسم والتليفون والعنوان.'; return; }
    if (!f.gov) { err.textContent = 'اختار المحافظة.'; return; }
    if (!/^[0-9+\s-]{8,20}$/.test(f.phone)) { err.textContent = 'رقم التليفون غير صحيح.'; return; }
    try { localStorage.setItem('dl_cust', JSON.stringify({ name: f.name, phone: f.phone, gov: f.gov, address: f.address })); } catch (e) {}
    var btn = $('#o-send'); btn.disabled = true; btn.dataset.state = 'drive'; var t0 = Date.now(); var minMs = reduce ? 0 : 2300;
    var orderId = null, saved = false, res = null;
    if (sb) {
      var r = await sb.rpc('place_order_promoted', { p_name: f.name, p_phone: f.phone, p_governorate: f.gov, p_address: f.address, p_notes: f.notes + (window.DLLoyalty ? DLLoyalty.notes() : ''), p_items: cart.map(function (c) { return { id: c.id, qty: c.qty }; }), p_points: ptsVal(),p_coupon:($('#o-coupon')||{}).value||'',p_bundles:bundleSelection });
      if (r.error) { var em = String(r.error.message || ''); err.textContent = /الكمية غير متاحة/.test(em) ? 'الكمية المطلوبة غير متاحة حاليًا لأحد المنتجات.' : /موقوف/.test(em) ? 'الحساب ده موقوف. تواصل معنا.' : 'حصلت مشكلة في تسجيل الطلب، جرب تاني.'; btn.disabled = false; btn.dataset.state = 'idle'; return; }
      res = r.data || {}; orderId = res.id; saved = true; var loyP = (window.DLLoyalty && user) ? DLLoyalty.claimAll(sb, res.customer_order_number || orderId) : null; if (typeof res.balance === 'number') balance = res.balance;
    }
    var left = minMs - (Date.now() - t0); if (left > 0) await new Promise(function (r) { setTimeout(r, left); });
    btn.dataset.state = 'done'; await new Promise(function (r) { setTimeout(r, reduce ? 150 : 750); });
    var url = waText(orderId, f, res);
    var done = cart.slice(); var total = res ? Number(res.total) : cartTotal();
    var tmp = cart; // الرسالة اتبنت بالفعل
    cart = []; bundleSelection=[];saveCart();
    if(saved)syncAlertCart();
    var b = $('#dl-cart-body');
    var loyR = null; try { loyR = loyP ? await loyP : null; } catch (e) {}
    var check = '<svg class="dl-ok" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="rgba(45,212,191,.15)" stroke="#2dd4bf" stroke-width="2.5"/><path d="M14 27l8 8 16-17" fill="none" stroke="#5eead4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (saved) {
      b.innerHTML = '<div class="dl-spring" style="text-align:center">' + check + '<h3 style="font-size:22px;font-weight:900;margin-bottom:6px">تم استلام طلبك</h3>' +
        (orderId ? '<div style="font-size:15px;margin-bottom:6px">رقم الطلب <b style="color:#5eead4;font-size:20px">#' + esc(res.customer_order_number || orderId) + '</b></div>' : '') +
        '<p style="line-height:1.9;color:#cfe6fa">إجمالي ' + fmt(total) + ' ج.م. هنتواصل معاك لتأكيد الطلب والشحن، مش محتاج تعمل حاجة تانية.</p>' +
        (res && res.points_earned ? '<p style="color:#5eead4;font-weight:800">هتكسب ' + fmt(res.points_pending || res.points_earned) + ' نقطة بعد ما الطلب يتم تسليمه.' + (user ? ' رصيدك الحالي ' + fmt(res.balance) + ' نقطة.' : ' النقاط محفوظة مع طلبك كضيف، وربطها بحساب بيتم بمراجعة الإدارة.') + '</p>' : '') +
        (loyR && loyR.ok ? '<p style="color:#fde68a;font-weight:800">🎁 هديتك اتسجلت مع الطلب وهتوصلك معاه.</p>' : '') +
        (user ? '' : '<div id="o-signup-reward" style="margin:14px 0;padding:13px;border:1px dashed #d4ac45;border-radius:14px;line-height:1.9;font-size:14px;color:#fde68a">سجّل بالإيميل وأكّد إيميلك علشان تاخد ' + fmt(welcomePts) + ' نقطة ترحيب (= ' + fmt(welcomePts*pval) + ' ج.م خصم) تستخدمها في طلب قادم. طلباتك وأنت داخل حسابك بتكسب ' + fmt(per100) + ' نقطة لكل ١٠٠ ج.م بعد التسليم، وتقدر تستخدم رصيدك كخصم حسب الشروط. التسجيل مش هيغيّر الطلب اللي خلصته، ونقاط طلبات الضيف مش بتتنقل تلقائيًا للحساب حاليًا.<button type="button" class="dl-btn alt" id="o-signup-after" style="margin-top:10px">سجّل بالإيميل واستفيد بالنقاط</button><button type="button" class="dl-btn alt" id="o-signup-skip" style="margin-top:8px">مش دلوقتي، كمّل كضيف</button></div>') +
        '</div><button class="dl-btn" data-close style="margin-top:12px">تمام</button>' +
        (user ? '<button class="dl-btn alt" id="o-my" style="margin-top:8px">طلباتي</button>' : '') +
        '<a href="' + esc(url) + '" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:12px;font-size:12px;color:#9cc3e6;text-decoration:underline">تواصل معنا على واتساب (اختياري)</a>';
    } else {
      b.innerHTML = head('إتمام الطلب') + '<p style="line-height:1.9">ابعت تفاصيل طلبك على واتساب علشان نأكده.</p><a class="dl-btn" style="margin:12px 0" href="' + esc(url) + '" target="_blank" rel="noopener">ابعت الطلب على واتساب</a><button class="dl-btn alt" data-close>إغلاق</button>';
    }
    bindCommon(b);
    var signupSkip=$('#o-signup-skip');if(signupSkip)signupSkip.onclick=function(){var el=$('#o-signup-reward');if(el)el.remove();};
    var signupAfter=$('#o-signup-after');if(signupAfter)signupAfter.onclick=function(){closeOv('dl-cart');showAccount('up');};
    var my = $('#o-my'); if (my) my.onclick = function () { closeOv('dl-cart'); showAccount(); };
    void done; void tmp;
  }

  /* ---------- حساب العميل ---------- */
  /* أسماء دوال قاعدة البيانات (تتظبط حسب اللي اتعمل في Supabase) */
  var RPC_LOGIN_LOOKUP = 'login_email_for';   // (p_identifier text) -> email text أو null
  var RPC_ACCOUNT_EXISTS = 'account_exists';  // (p_email text, p_phone text) -> { email_taken bool, phone_taken bool }
  function normPhone(v) { var d = String(v || '').replace(/[^0-9]/g, ''); if (d.indexOf('20') === 0 && d.length === 12) d = '0' + d.slice(2); return /^01[0-9]{9}$/.test(d) ? d : null; }
  var LIMIT_NOTE = '<div style="font-size:12px;color:#fbbf24;margin:4px 0 8px">⚠ عدد المحاولات محدود لحماية الحساب</div>';
  function lockMsg(sec) { var m = Math.max(1, Math.ceil((sec || 3600) / 60)); return 'وصلت للحد المسموح (عدد المحاولات محدود). جرّب تاني بعد ' + fmt(m) + ' دقيقة.'; }
  async function gate(email, kind) { try { var r = await sb.rpc('auth_gate', { p_email: email, p_kind: kind }); return r && r.data && r.data.locked ? r.data : null; } catch (e) { return null; } }
  async function failed(email, kind) { try { var r = await sb.rpc('auth_fail', { p_email: email, p_kind: kind }); return r && r.data ? r.data : null; } catch (e) { return null; } }
  function showAccount(tab) {
    if(window.DLNav)DLNav.enter('account:'+(user?'orders':tab||'in'),function(){showAccount(tab);});
    var b = $('#dl-acc-body');
    if (!sb) {
      b.innerHTML = head('حسابي') + '<p style="color:#9cc3e6;padding:16px 0">تسجيل الدخول غير مفعّل حاليًا.</p>';
      bindCommon(b); openOv('dl-acc'); return;
    }
    if (user) return showOrders();
    tab = tab || 'in';
    var up = tab === 'up';
    b.innerHTML = head(up ? 'إنشاء حساب' : 'تسجيل الدخول') +
      (up ? '<label class="dl-lbl">الاسم</label><input class="dl-in" id="a-name" autocomplete="name"><label class="dl-lbl">رقم الموبايل</label><input class="dl-in" id="a-phone" inputmode="tel" autocomplete="tel">' : '') +
      '<label class="dl-lbl">' + (up ? 'الإيميل' : 'الإيميل أو رقم الموبايل') + '</label><input class="dl-in" id="a-mail" ' + (up ? 'type="email" autocomplete="email"' : 'type="text" inputmode="email" autocomplete="username"') + ' value="' + esc((function () { try { return localStorage.getItem('dl_email') || ''; } catch (e) { return ''; } })()) + '">' +
      '<label class="dl-lbl">كلمة السر</label><input class="dl-in" id="a-pass" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '">' +
      (up ? '' : LIMIT_NOTE) + '<div id="a-err" style="color:#fda4af;font-size:13px;margin-bottom:8px"></div>' +
      '<button class="dl-btn" id="a-go">' + (up ? 'إنشاء الحساب' : 'دخول') + '</button>' +
       (up ? '' : '<div class="dl-lbl" style="margin-top:10px;text-align:center"><a href="javascript:void(0)" id="a-forgot" style="color:#fbbf24">نسيت كلمة السر؟</a></div>') + '<div class="dl-lbl" style="margin-top:12px;text-align:center"><a href="javascript:void(0)" id="a-sw" style="color:#5eead4">' + (up ? 'عندك حساب؟ ادخل' : 'معندكش حساب؟ سجّل') + '</a></div>';
    bindCommon(b);
    $('#a-sw').onclick = function () { showAccount(up ? 'in' : 'up'); };
    var fg = $('#a-forgot'); if (fg) fg.onclick = function () { forgotScreen(); };
    $('#a-go').onclick = async function () {
      var er = $('#a-err'), pw = $('#a-pass').value, idf = $('#a-mail').value.trim(), em = idf; er.style.color = '#fda4af';
      var isMail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(idf), idPhone = !isMail ? normPhone(idf) : null;
      if (!isMail && !(!up && idPhone)) { er.textContent = up ? 'اكتب إيميل صحيح.' : 'اكتب إيميل أو رقم موبايل صحيح.'; return; }
      if (pw.length < 6) { er.textContent = 'كلمة السر 6 حروف على الأقل.'; return; }
      try { localStorage.setItem('dl_email', idf); } catch (e) {}
      if (!up) {
        var key = isMail ? idf.toLowerCase() : 'phone:' + idPhone, loginEmail = isMail ? idf : null;
        try {
          var li = await sb.rpc('login_identity', { p_identifier: isMail ? idf : idPhone });
          if (li && !li.error && li.data) { if (li.data.key) key = String(li.data.key); if (li.data.email) loginEmail = String(li.data.email); else if (!isMail) loginEmail = null; }
          else if (!isMail) { var lk = await sb.rpc(RPC_LOGIN_LOOKUP, { p_identifier: idPhone }); loginEmail = lk && !lk.error && lk.data ? String(lk.data) : null; }
        } catch (e) { if (!isMail) loginEmail = null; }
        var gl = await gate(key, 'login'); if (gl) { er.textContent = lockMsg(gl.wait_seconds); return; }
        var r = loginEmail ? await sb.auth.signInWithPassword({ email: loginEmail, password: pw }) : { error: { message: 'no account' } };
        if (r.error) { var fl = await failed(key, 'login'); er.textContent = fl && fl.locked ? lockMsg(fl.wait_seconds) : 'بيانات الدخول غلط. (عدد المحاولات محدود لحماية الحساب)'; return; }
        user = r.data.user; setAcc(); showOrders(); return;
      }
      var nm = $('#a-name').value.trim(), phn = normPhone($('#a-phone').value);
      if (nm.length < 2) { er.textContent = 'اكتب اسمك.'; return; }
      if (!phn) { er.textContent = 'اكتب رقم موبايل مصري صحيح (01XXXXXXXXX).'; return; }
      try {
        var ex = await sb.rpc(RPC_ACCOUNT_EXISTS, { p_email: em, p_phone: phn });
        if (ex && !ex.error && ex.data) {
          if (ex.data.email_taken) { er.innerHTML = 'الإيميل ده عنده حساب بالفعل. <a href="javascript:void(0)" id="a-goin" style="color:#5eead4;text-decoration:underline">سجّل دخول</a>'; var g1 = $('#a-goin'); if (g1) g1.onclick = function () { showAccount('in'); }; return; }
          if (ex.data.phone_taken) { er.innerHTML = 'رقم الموبايل ده عليه حساب بالفعل. <a href="javascript:void(0)" id="a-goin" style="color:#5eead4;text-decoration:underline">سجّل دخول</a>'; var g2 = $('#a-goin'); if (g2) g2.onclick = function () { showAccount('in'); }; return; }
        }
      } catch (e) {}
      var r2 = await sb.auth.signUp({ email: em, password: pw, options: { data: { name: nm, phone: phn } } });
      if (r2.error) {
        if (/database error saving new user/i.test(r2.error.message || '')) { er.innerHTML = 'رقم الموبايل ده عليه حساب بالفعل. <a href="javascript:void(0)" id="a-goin" style="color:#5eead4;text-decoration:underline">سجّل دخول</a>'; var g4 = $('#a-goin'); if (g4) g4.onclick = function () { showAccount('in'); }; return; }
        er.textContent = 'مقدرناش ننشئ الحساب: ' + r2.error.message; return;
      }
      if (r2.data && r2.data.user && r2.data.user.identities && r2.data.user.identities.length === 0) { er.innerHTML = 'الإيميل ده عنده حساب بالفعل. <a href="javascript:void(0)" id="a-goin" style="color:#5eead4;text-decoration:underline">سجّل دخول</a>'; var g3 = $('#a-goin'); if (g3) g3.onclick = function () { showAccount('in'); }; return; }
      if (r2.data && r2.data.session) { user = r2.data.user; justJoined = true; setAcc(); showOrders(); return; }
      otpScreen(em, { nm: nm, phn: phn, pw: pw });
    };
    openOv('dl-acc');
  }
  /* نسيت كلمة السر */
  async function resolveId(idf) {
    var isMail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(idf), ph = !isMail ? normPhone(idf) : null;
    if (!isMail && !ph) return null;
    var email = isMail ? idf : null, key = isMail ? idf.toLowerCase() : 'phone:' + ph;
    try {
      var li = await sb.rpc('login_identity', { p_identifier: isMail ? idf : ph });
      if (li && !li.error && li.data) { if (li.data.key) key = String(li.data.key); email = li.data.email ? String(li.data.email) : (isMail ? idf : null); }
      else if (!isMail) { var lk = await sb.rpc(RPC_LOGIN_LOOKUP, { p_identifier: ph }); email = lk && !lk.error && lk.data ? String(lk.data) : null; }
    } catch (e) { if (!isMail) email = null; }
    return { email: email, key: key };
  }
  function forgotScreen() {
    if(window.DLNav)DLNav.enter('forgot',forgotScreen);
    var b = $('#dl-acc-body');
    b.innerHTML = head('نسيت كلمة السر') + '<p class="dl-lbl" style="line-height:1.8">اكتب الإيميل أو رقم الموبايل بتاعك وهنبعتلك كود على الإيميل.</p>' +
      '<input class="dl-in" id="f-id" autocomplete="username" value="' + esc((function () { try { return localStorage.getItem('dl_email') || ''; } catch (e) { return ''; } })()) + '">' + LIMIT_NOTE +
      '<div id="a-err" style="color:#fda4af;font-size:13px;margin-bottom:8px"></div><button class="dl-btn" id="f-go">ابعت الكود</button>' +
      '<div class="dl-lbl" style="margin-top:12px;text-align:center"><a href="javascript:void(0)" id="f-back" style="color:#5eead4">رجوع لتسجيل الدخول</a></div>';
    bindCommon(b);
    $('#f-back').onclick = function () { if(!window.DLNav||!DLNav.back())showAccount('in'); };
    $('#f-go').onclick = async function () {
      var er = $('#a-err'); er.style.color = '#fda4af';
      var id = await resolveId($('#f-id').value.trim());
      if (!id) { er.textContent = 'اكتب إيميل أو رقم موبايل صحيح.'; return; }
      var gk = 'reset:' + id.key, gs = await gate(gk, 'otp'); if (gs) { er.textContent = lockMsg(gs.wait_seconds); return; }
      await failed(gk, 'otp');
      if (id.email) { try { await sb.auth.resetPasswordForEmail(id.email); } catch (e) {} }
      resetCodeScreen(id.email, id.key);
    };
    openOv('dl-acc');
  }
  function resetCodeScreen(email, key) {
    if(window.DLNav)DLNav.enter('reset-code',function(){resetCodeScreen(email,key);});
    var b = $('#dl-acc-body');
    b.innerHTML = head('كود استعادة كلمة السر') + '<p class="dl-lbl" style="line-height:1.8">لو الحساب موجود، بعتنا كود على الإيميل. اكتبه هنا. الكود صالح 30 دقيقة.</p>' + LIMIT_NOTE +
      '<input class="dl-in" id="a-otp" inputmode="numeric" maxlength="8" placeholder="• • • • • • • •" autocomplete="one-time-code" style="text-align:center;letter-spacing:6px;font-size:20px">' +
      '<div id="a-err" style="color:#fda4af;font-size:13px;margin:8px 0"></div><button class="dl-btn" id="a-ver">تأكيد</button>' +
      '<div class="dl-lbl" style="margin-top:12px;text-align:center"><a href="javascript:void(0)" id="f-back" style="color:#5eead4">رجوع</a></div>';
    bindCommon(b);
    $('#f-back').onclick = function () { forgotScreen(); };
    $('#a-ver').onclick = async function () {
      var er = $('#a-err'), code = $('#a-otp').value.replace(/[^0-9]/g, ''); er.style.color = '#fda4af';
      if (code.length < 6) { er.textContent = 'اكتب الكود كامل (8 أرقام).'; return; }
      var vk = 'rv:' + key, go = await gate(vk, 'otp'); if (go) { er.textContent = lockMsg(go.wait_seconds); return; }
      var r = email ? await sb.auth.verifyOtp({ email: email, token: code, type: 'recovery' }) : { error: { message: 'no account' } };
      if (r.error || !(r.data && r.data.session)) { var fo = await failed(vk, 'otp'); er.textContent = fo && fo.locked ? lockMsg(fo.wait_seconds) : 'الكود غلط أو منتهي. (عدد المحاولات محدود لحماية الحساب)'; return; }
      user = r.data.user || (r.data.session && r.data.session.user); newPassScreen();
    };
    openOv('dl-acc');
  }
  function newPassScreen() {
    if(window.DLNav)DLNav.enter('new-password',newPassScreen);
    var b = $('#dl-acc-body');
    b.innerHTML = head('كلمة سر جديدة') + '<label class="dl-lbl">كلمة السر الجديدة</label><input class="dl-in" id="n-pw" type="password" autocomplete="new-password"><label class="dl-lbl">أعد كتابتها</label><input class="dl-in" id="n-pw2" type="password" autocomplete="new-password">' +
      '<div id="a-err" style="color:#fda4af;font-size:13px;margin-bottom:8px"></div><button class="dl-btn" id="n-go">حفظ ودخول</button>';
    bindCommon(b);
    $('#n-go').onclick = async function () {
      var er = $('#a-err'), p1 = $('#n-pw').value, p2 = $('#n-pw2').value; er.style.color = '#fda4af';
      if (p1.length < 6) { er.textContent = 'كلمة السر 6 حروف على الأقل.'; return; }
      if (p1 !== p2) { er.textContent = 'كلمتين السر مش متطابقين.'; return; }
      var r = await sb.auth.updateUser({ password: p1 });
      if (r.error) { er.textContent = 'مقدرناش نحفظ كلمة السر الجديدة: ' + r.error.message; return; }
      setAcc(); showOrders(); toast('تم تغيير كلمة السر');
    };
    openOv('dl-acc');
  }
  /* تأكيد الإيميل بكود */
  function otpScreen(em, ctx) {
    if(window.DLNav)DLNav.enter('signup-code',function(){otpScreen(em,ctx);});
    var b = $('#dl-acc-body');
    b.innerHTML = head('تأكيد الإيميل') + '<p class="dl-lbl" style="line-height:1.8">بعتنالك كود على ' + esc(em) + '. اكتبه هنا. الكود صالح 30 دقيقة.</p>' + LIMIT_NOTE +
      '<input class="dl-in" id="a-otp" inputmode="numeric" maxlength="8" placeholder="• • • • • • • •" autocomplete="one-time-code" style="text-align:center;letter-spacing:6px;font-size:20px">' +
      '<div id="a-err" style="color:#fda4af;font-size:13px;margin:8px 0"></div><button class="dl-btn" id="a-ver">تأكيد</button>' +
      '<div class="dl-lbl" style="margin-top:12px;text-align:center"><a href="javascript:void(0)" id="a-re" style="color:#5eead4">ابعت الكود تاني</a> &nbsp;·&nbsp; <a href="javascript:void(0)" id="a-chg" style="color:#fbbf24">تغيير الإيميل</a></div>' +
      '<div id="a-chgbox" style="display:none;margin-top:12px"><label class="dl-lbl">الإيميل الصحيح</label><input class="dl-in" id="a-newmail" type="email" autocomplete="email"><button class="dl-btn alt" id="a-chggo">ابعت الكود على الإيميل الجديد</button></div>';
    bindCommon(b);
    $('#a-chg').onclick = function () { var bx = $('#a-chgbox'); bx.style.display = bx.style.display === 'none' ? 'block' : 'none'; var i = $('#a-newmail'); i.value = em; i.focus(); };
    $('#a-chggo').onclick = async function () {
      var er = $('#a-err'), ne = $('#a-newmail').value.trim(); er.style.color = '#fda4af';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ne)) { er.textContent = 'اكتب إيميل صحيح.'; return; }
      if (ne.toLowerCase() === em.toLowerCase()) { var rr = await sb.auth.resend({ type: 'signup', email: em }); er.style.color = rr.error ? '#fda4af' : '#5eead4'; er.textContent = rr.error ? 'مقدرناش نبعت الكود دلوقتي، جرب بعد شوية.' : 'بعتنا كود جديد.'; return; }
      if (!ctx || !ctx.pw) { showAccount('up'); return; }
      var r2 = await sb.auth.signUp({ email: ne, password: ctx.pw, options: { data: { name: ctx.nm, phone: ctx.phn } } });
      if (r2.error) { er.textContent = 'مقدرناش نبعت الكود: ' + r2.error.message; return; }
      if (r2.data && r2.data.session) { user = r2.data.user; setAcc(); showOrders(); return; }
      otpScreen(ne, ctx); var e2 = $('#a-err'); if (e2) { e2.style.color = '#5eead4'; e2.textContent = 'بعتنا الكود على الإيميل الجديد.'; }
    };
    $('#a-re').onclick = async function () {
      var er = $('#a-err'), r = await sb.auth.resend({ type: 'signup', email: em });
      er.style.color = r.error ? '#fda4af' : '#5eead4'; er.textContent = r.error ? 'مقدرناش نبعت الكود دلوقتي، جرب بعد شوية.' : 'بعتنا كود جديد.';
    };
    $('#a-ver').onclick = async function () {
      var er = $('#a-err'), code = $('#a-otp').value.replace(/[^0-9]/g, ''); er.style.color = '#fda4af';
      if (code.length < 6) { er.textContent = 'اكتب الكود كامل (8 أرقام).'; return; }
      var go = await gate(em, 'otp'); if (go) { er.textContent = lockMsg(go.wait_seconds); return; }
      var r = await sb.auth.verifyOtp({ email: em, token: code, type: 'signup' });
      if (r.error || !(r.data && r.data.session)) { var fo = await failed(em, 'otp'); er.textContent = fo && fo.locked ? lockMsg(fo.wait_seconds) : 'الكود غلط أو منتهي. (عدد المحاولات محدود لحماية الحساب)'; return; }
      user = r.data.user; justJoined = true; setAcc(); showOrders();
    };
    openOv('dl-acc');
  }
  function trackingHtml(status){if(status==='cancelled')return '<p class="dl-lbl" style="color:#fda4af">تم إلغاء الطلب</p>';var steps=['new','confirmed','shipped','delivered'],at=steps.indexOf(status);return '<ol aria-label="مراحل الطلب" style="display:flex;gap:6px;list-style:none;padding:0;margin:12px 0">'+steps.map(function(k,i){return '<li style="flex:1;text-align:center;border-top:4px solid '+(i<=at?'#2dd4bf':'#31536e')+';padding-top:6px;font-size:11px;color:'+(i<=at?'#99f6e4':'#9cc3e6')+'" '+(i===at?'aria-current="step"':'')+'>'+esc(STATUS[k])+'</li>';}).join('')+'</ol>'; }
  async function showOrders() {
    if(window.DLNav)DLNav.enter('account:orders',showOrders);
    var b = $('#dl-acc-body');
    b.innerHTML = head('حسابي') + '<div id="dl-admin-entry"></div>' + (justJoined ? '<div style="margin-top:8px;padding:12px;border-radius:14px;background:linear-gradient(90deg,rgba(45,212,191,.25),rgba(56,189,248,.25));border:1px solid rgba(94,234,212,.6);font-weight:900;text-align:center">🎁 حصلت على ' + fmt(welcomePts) + ' نقطة هدية! (= ' + fmt(welcomePts * pval) + ' ج.م خصم على أول طلب)</div>' : '') + '<div class="dl-lbl">' + esc(user.email) + '</div><div id="my-pts" style="margin-top:10px;padding:10px;border-radius:14px;background:rgba(94,234,212,.12);border:1px solid rgba(94,234,212,.35);font-weight:900;color:#5eead4">رصيد النقاط: ... <span class="dl-lbl">(' + per100 + ' نقطة لكل 100 ج.م · كل نقطة = ' + fmt(pval) + ' ج.م)</span></div><div id="dl-loy-slot"></div><h4 style="font-weight:900;margin:14px 0 6px">سجل النقاط</h4><div id="my-hist" class="dl-lbl">جاري التحميل...</div><h4 style="font-weight:900;margin:14px 0 6px">تتبع طلباتي</h4><p class="dl-lbl">التوصيل خلال ٥ أيام. حالة الطلب بتتحدث لما فريق المتجر يغيرها.</p><button class="dl-btn alt" id="my-refresh">تحديث الحالة</button><div id="my-orders" class="dl-lbl">جاري التحميل...</div><button class="dl-btn alt" id="a-out" style="margin-top:14px">تسجيل الخروج</button>';
    bindCommon(b); openOv('dl-acc');
    b.querySelector('#my-refresh').onclick=showOrders;
    if(window.DLLoyalty)DLLoyalty.paintAccount(sb,user,b.querySelector('#dl-loy-slot'));
    refreshAdminEntry();
    $('#a-out').onclick = function () {
      var doOut = async function () { await sb.auth.signOut(); user = null; setAcc(); showAccount(); };
      if (window.dlConfirm) window.dlConfirm('متأكد إنك عايز تسجّل الخروج؟', doOut); else doOut();
    };
    (async function () {
      var h = await sb.from('points_ledger').select('*').order('created_at', { ascending: false }), el = $('#my-hist'); if (!el) return;
      var L = { 'مكافأة ترحيب': 'مكافأة ترحيب بالعضوية', welcome: 'مكافأة ترحيب بالعضوية', earn: 'نقاط من طلب', redeem: 'خصم على طلب', cancel: 'إرجاع نقاط (طلب ملغي)', edit_refund: 'إرجاع نقاط بعد تعديل طلب' };
      var d = (h && h.data) || [];
      el.innerHTML = d.length ? d.slice(0, 20).map(function (x) { var n = Number(x.delta); return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(150,200,240,.15)"><span>' + esc(L[x.reason] || x.reason) + ' <span style="opacity:.7">· ' + esc(new Date(x.created_at).toLocaleDateString('ar-EG')) + '</span></span><b style="color:' + (n >= 0 ? '#5eead4' : '#fbbf24') + ';direction:ltr">' + (n >= 0 ? '+' : '') + fmt(n) + '</b></div>'; }).join('') : 'مفيش حركة نقاط لسه.';
    })();
    fetchBalance().then(function () { var m = $('#my-pts'); if (m) m.firstChild.nodeValue = 'رصيد النقاط: ' + fmt(balance) + ' نقطة '; });
    var r = await sb.from('orders').select('*').eq('user_id',user.id).order('created_at', { ascending: false });
    var box = $('#my-orders');
    if (r.error) { box.textContent = 'مقدرناش نحمّل الطلبات.'; return; }
    if (!r.data || !r.data.length) { box.textContent = 'لسه مفيش طلبات.'; return; }
    box.className = '';
    box.innerHTML = r.data.map(function (o,index) {
      var num=o.customer_order_number || (r.data.length-index);
      return '<section class="dl-order-card"><div style="display:flex;justify-content:space-between"><b>طلبك #' + esc(num) + '</b><span style="color:#5eead4">' + esc(STATUS[o.status] || o.status) + '</span></div><div class="dl-lbl">' + esc(new Date(o.created_at).toLocaleDateString('ar-EG')) + '</div>' + trackingHtml(o.status) + orderItemsHtml(o.items) + orderInvoice(o) +
      (o.points_earned && o.status!=='cancelled' ? '<div class="dl-lbl">' + (o.points_on_delivery && !o.points_awarded_at ? 'نقاط بعد التسليم: ' : 'نقاط الطلب: ') + fmt(o.points_earned) + '</div>' : '') +
      (o.status==='new' ? '<div style="display:flex;gap:8px;margin-top:10px"><button class="dl-btn alt" data-order-edit="' + esc(o.id) + '">تعديل الطلب</button><button class="dl-btn alt" data-order-cancel="' + esc(o.id) + '">إلغاء الطلب</button></div><p class="dl-lbl">التعديل والإلغاء متاحين قبل تأكيد الطلب بس.</p>' : '') + '</section>';
    }).join('');
    box.querySelectorAll('[data-order-edit]').forEach(function(btn) { btn.onclick=function() { editCustomerOrder(r.data.find(function(o) { return String(o.id)===btn.dataset.orderEdit; })); }; });
    box.querySelectorAll('[data-order-cancel]').forEach(function(btn) { btn.onclick=function() { cancelCustomerOrder(r.data.find(function(o) { return String(o.id)===btn.dataset.orderCancel; })); }; });
    refreshAdminEntry();
  }
  function safeImage(u) { return /^(https?:\/\/|[a-zA-Z0-9_./ -]+\.(png|jpe?g|webp|gif)(\?.*)?$)/i.test(String(u || '')) ? u : 'logo.jpg'; }
  function orderItemsHtml(items) {
    return (items || []).map(function (i) { var p = prod(i.id), image = i.image || (p && p.img) || 'logo.jpg';
      return '<div class="dl-order-item"><img src="' + esc(safeImage(image)) + '" alt="' + esc(i.name) + '" loading="lazy"><div><b>' + esc(i.name) + '</b><div class="dl-lbl">الكمية: ' + fmt(i.qty) + ' · سعر الوحدة: ' + fmt(i.price) + ' ج.م</div></div><strong>' + fmt(Number(i.price) * Number(i.qty)) + ' ج.م</strong></div>';
    }).join('');
  }
  function orderInvoice(o) {
    return '<div class="dl-invoice"><div>مجموع المنتجات <b>' + fmt(o.subtotal != null ? o.subtotal : Number(o.total) - Number(o.shipping || 0) + Number(o.discount || 0)) + ' ج.م</b></div>' +
      (Number(o.discount) > 0 ? '<div>الخصم <b>-' + fmt(o.discount) + ' ج.م</b></div>' : '') +
      '<div>شحن ' + esc(o.governorate || 'المحافظة') + ' <b>' + fmt(o.shipping || 0) + ' ج.م</b></div><div class="dl-invoice-total">الإجمالي <b>' + fmt(o.total) + ' ج.م</b></div></div>';
  }
  async function cancelCustomerOrder(o) {
    if (!confirm('إلغاء الطلب ده؟ هيرجع المخزون والنقاط المستخدمة.')) return;
    var r = await sb.rpc('customer_cancel_order', { p_order_id: o.id });
    if (r.error) { toast('الإلغاء متاح للطلب الجديد بس. حدّث الطلبات وحاول تاني.'); return; }
    toast('تم إلغاء الطلب'); await fetchBalance(); showAccount();
  }
  function editCustomerOrder(o) {
    if(window.DLNav)DLNav.enter('edit:'+o.id,function(){editCustomerOrder(o);});
    var editItems=(o.items||[]).map(function(i){return Object.assign({},i);});
    function editRow(i,n){return '<div class="dl-order-item"><img src="'+esc(safeImage(i.image||(prod(i.id)||{}).img||'logo.jpg'))+'" alt=""><div><b>'+esc(i.name)+'</b><div class="dl-lbl">'+fmt(i.price)+' ج.م للوحدة · صفر لحذف المنتج</div></div><input class="dl-in" style="width:65px;margin:0" type="number" min="0" max="100" step="1" data-eqty="'+n+'" value="'+esc(i.qty)+'"></div>'; }
    var b = $('#dl-acc-body');
    b.innerHTML = head('تعديل طلبك #' + o.customer_order_number) + '<p class="dl-lbl">التعديل متاح قبل تأكيد الطلب. أسعار المنتجات المحفوظة ثابتة. المنتجات الجديدة بسعرها الحالي، والتكلفة النهائية بتتراجع عند الحفظ.</p>' +
      '<label class="dl-lbl">الاسم</label><input class="dl-in" id="e-name" value="' + esc(o.name) + '">' +
      '<label class="dl-lbl">التليفون</label><input class="dl-in" id="e-phone" value="' + esc(o.phone) + '">' +
      '<label class="dl-lbl">المحافظة</label><select class="dl-in" id="e-gov">' + GOVS.map(function(g) { return '<option' + (g === o.governorate ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' +
      '<label class="dl-lbl">العنوان</label><textarea class="dl-in" id="e-address">' + esc(o.address) + '</textarea>' +
      '<label class="dl-lbl">ملاحظات</label><input class="dl-in" id="e-notes" value="' + esc(o.notes) + '">' +
      '<div id="e-items">'+editItems.map(editRow).join('')+'</div><label class="dl-lbl">إضافة منتج للطلب</label><select class="dl-in" id="e-add-product"><option value="">اختار منتج</option>'+PRODUCTS_DATA.filter(function(p){return p.type!=='service';}).map(function(p){return '<option value="'+esc(p.id)+'">'+esc(p.name)+' · '+fmt(p.price)+' ج.م</option>';}).join('')+'</select><button class="dl-btn alt" id="e-add" style="margin-bottom:14px">إضافة المنتج</button>'+
      '<div id="e-summary"></div><div id="e-error" style="color:#fda4af"></div><button class="dl-btn" id="e-save">حفظ التعديل</button><button class="dl-btn alt" id="e-back" style="margin-top:8px">رجوع بدون تعديل</button>';
    bindCommon(b);
    function editValues() { return editItems.map(function(i,n) { return { id:i.id,qty:Math.max(0,Math.min(100,Math.floor(Number(b.querySelector('[data-eqty="' + n + '"]').value) || 0))) }; }).filter(function(i) { return i.qty > 0; }); }
    function preview() { if(o.promotion_version){$('#e-summary').textContent='الخصم بيتحسب من جديد على السيرفر عند الحفظ. العروض أو الكوبونات المنتهية قد تمنع التعديل، تواصل معنا لو محتاج مساعدة.';return;}var sub=0; editValues().forEach(function(i) { var old=editItems.find(function(x) { return x.id===i.id; }); sub+=Number(old.price)*i.qty; }); var val=o.points_used>0 ? Number(o.discount)/Number(o.points_used) : 1, pts=Math.min(Number(o.points_used || 0),Math.floor(sub/val)), disc=pts*val, gov=$('#e-gov').value, ship=shipFor(gov,sub-disc); $('#e-summary').innerHTML=orderInvoice({subtotal:sub,discount:disc,governorate:gov,shipping:ship,total:sub-disc+ship}); }
    b.oninput=function(e){if(e.target.matches('[data-eqty]'))preview();}; $('#e-gov').onchange=preview; preview();
    $('#e-add').onclick=function(){var id=$('#e-add-product').value,p=prod(id);if(!p)return;var n=editItems.findIndex(function(i){return i.id===id;});if(n>=0){var qty=b.querySelector('[data-eqty=\"'+n+'\"]');qty.value=Math.min(100,Number(qty.value)+1);}else{n=editItems.length;var it={id:p.id,name:p.name,price:p.price,image:p.img,qty:1};editItems.push(it);$('#e-items').insertAdjacentHTML('beforeend',editRow(it,n));}preview();};
    $('#e-back').onclick=function() { if(!window.DLNav||!DLNav.back())showAccount(); };
    $('#e-save').onclick=async function() {
      var items=editValues(),err=$('#e-error'),btn=$('#e-save'); if (!items.length) { err.textContent='سيب منتج واحد على الأقل، أو ارجع واختار إلغاء الطلب.'; return; }
      var data={p_order_id:o.id,p_name:$('#e-name').value.trim(),p_phone:$('#e-phone').value.trim(),p_governorate:$('#e-gov').value,p_address:$('#e-address').value.trim(),p_notes:$('#e-notes').value.trim(),p_items:items};
      if (!data.p_name || !data.p_address || !/^[0-9+\s-]{8,20}$/.test(data.p_phone)) { err.textContent='راجع الاسم والتليفون والعنوان.'; return; }
      btn.disabled=true;var r=await sb.rpc('customer_edit_order',data);btn.disabled=false;
      if (r.error) { err.textContent='مقدرناش نحفظ. الطلب ممكن اتأكد أو الكمية مش متاحة. ارجع وحدّث الطلبات.'; return; }
      toast('تم تعديل الطلب'); await fetchBalance(); showAccount();
    };
  }
  window.DLPts=function(){return {per100:per100,welcome:welcomePts,pval:pval,balance:balance,user:!!user};};
  function paintHomePoints() {
    if(window.DLLoyalty)DLLoyalty.paintHero(sb,user);
    var el=$('#dl-home-points');
    if (!el) { var anchor=$('#dl-wh');if (!anchor) return;el=document.createElement('button');el.id='dl-home-points';el.type='button';anchor.parentNode.insertBefore(el,anchor.nextSibling);el.onclick=function() { showAccount(); }; }
    el.style.display=user ? 'inline-flex' : 'none';el.textContent='⭐ رصيدك: ' + fmt(balance) + ' نقطة';
  }

  var prof = null, profFor = null;
  async function loadProfile() {
    if (!sb || !user) { prof = null; profFor = null; return; }
    if (profFor === user.id) return; profFor = user.id;
    var p = {};
    try {
      var r = await sb.from('profiles').select('*').eq('user_id', user.id);
      var row = r && r.data && r.data[0]; if (row && row.banned) { try { await sb.auth.signOut(); } catch (e) {} toast('الحساب ده موقوف'); return; }
      if (row) { if (row.name) p.name = row.name; if (row.phone) p.phone = row.phone; }
      var o = await sb.from('orders').select('*').eq('user_id',user.id).order('created_at', { ascending: false });
      var lo = o && o.data && o.data[0]; if (lo) { if (!p.name && lo.name) p.name = lo.name; if (!p.phone && lo.phone) p.phone = lo.phone; if (lo.governorate) p.gov = lo.governorate; if (lo.address) p.address = lo.address; }
    } catch (e) {}
    prof = p;
    [['o-name', 'name'], ['o-phone', 'phone'], ['o-gov', 'gov'], ['o-addr', 'address']].forEach(function (x) { var el = document.getElementById(x[0]); if (el && !el.value && p[x[1]]) el.value = p[x[1]]; });
  }
  function welcomeHint() { var w = $('#dl-wh'); if (!w) return; var show = !!sb && !user; w.style.display = show ? 'inline-flex' : 'none'; var n = $('#dl-wh-n'); if (n) n.textContent = fmt(welcomePts); w.onclick = function () { showAccount('up'); }; }
  function setAcc() { if(window.DLLoyalty){DLLoyalty.reset();DLLoyalty.paintHero(sb,user);} queueCartSync(); welcomeHint(); if (user) loadProfile(); else { prof = null; profFor = null; } balLoaded = false; paintHomePoints(); if(user) fetchBalance(); refreshAdminEntry(); renderAllRev(); var s = $('#dl-nav-acc'); if (s) s.textContent = user ? 'طلباتي' : 'حسابي'; var mt = $('#dl-mob-acc-t'); if (mt) mt.textContent = user ? 'حسابي' : 'دخول'; var pt = $('#dl-pp-acc-t'); if (pt) pt.textContent = user ? 'حسابي' : 'دخول'; }

  /* ---------- بيانات من Supabase ---------- */
  function whenReady(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  async function loadOffers(){var r=await sb.rpc('dl_offers');if(r.error)return;var box=document.getElementById('dl-offers');if(!box){box=document.createElement('section');box.id='dl-offers';box.style.cssText='padding:30px 20px;max-width:1200px;margin:auto';document.getElementById('products-grid').parentElement.insertBefore(box,document.getElementById('products-grid'));}var offers=r.data.bundles||[],ds=r.data.discounts||[];box.innerHTML='<h2 style="font-size:24px;font-weight:900;margin-bottom:12px">العروض والبكجات</h2><p style="font-size:13px;margin-bottom:12px">أكبر خصم واحد بيتحسب تلقائيًا عند الدفع، بدون جمع الخصومات.</p>'+ds.map(function(d){var p=prod(d.product_id);return p?'<div style="margin-bottom:10px">'+esc(p.name)+' · خصم '+fmt(d.value)+(d.kind==='percent'?'%':' ج.م')+' حتى '+esc(new Date(d.ends_at).toLocaleString('ar-EG'))+'</div>':''}).join('')+offers.map(function(o){return '<div style="padding:18px;border:1px solid #31536e;border-radius:18px;margin-bottom:12px">'+(o.image_url?'<img src="'+esc(o.image_url)+'" alt="" loading="lazy" style="width:100%;max-height:440px;object-fit:contain;border-radius:12px;margin-bottom:10px">':'')+'<b>'+esc(o.title)+'</b><p>'+esc(o.description||'')+'</p><p>'+o.items.map(function(i){return esc((prod(i.id)||{}).name||i.id)+' × '+fmt(i.qty)}).join('، ')+'</p><b>'+fmt(o.price)+' ج.م</b><button class="dl-btn" data-bundle="'+esc(o.id)+'" style="margin-top:8px">أضف البكج للسلة</button></div>'}).join('')+(!offers.length&&!ds.length?'<p>مفيش عروض مفعلة حاليًا.</p>':'');box.querySelectorAll('[data-bundle]').forEach(function(b){b.onclick=function(){var o=offers.find(function(o){return o.id===b.dataset.bundle});o.items.forEach(function(i){var c=cart.find(function(c){return c.id===i.id});if(c)c.qty+=i.qty;else cart.push({id:i.id,qty:i.qty})});var sel=bundleSelection.find(function(i){return i.id===o.id});if(sel)sel.qty++;else bundleSelection.push({id:o.id,qty:1});saveCart();showCart();}});}
  async function loadCatalog() {
    var r = await sb.from('products').select('*');
    if (r.error || !r.data || !r.data.length) return;
    r.data.forEach(function (row) {
      var p = prod(row.id), im = (row.images && row.images[0]) || row.image_url || null;
      if (!p && row.is_custom && row.active !== false) { PRODUCTS_DATA.push({ id: row.id, name: row.name, price: Number(row.price), img: im || 'logo.jpg', video: row.video_url || null, desc: row.description || '', type: 'product', reviewImages: [], isNew: true, stock: row.stock, category: row.category || '' }); return; }
      if (!p) return;
      if (row.active === false) { PRODUCTS_DATA.splice(PRODUCTS_DATA.indexOf(p), 1); return; }
      p.category = row.category || ''; p.price = Number(row.price); if (row.name) p.name = row.name; if (row.description) p.desc = row.description; if (im) p.img = im; if (row.video_url) p.video = row.video_url; p.stock = row.stock;
    });
    loadOffers();
    var ord = {}; r.data.forEach(function (row) { ord[row.id] = Number(row.sort) || 0; });
    PRODUCTS_DATA.sort(function (x, y) { return (ord[x.id] == null ? 1e6 : ord[x.id]) - (ord[y.id] == null ? 1e6 : ord[y.id]); });
    whenReady(function () { var c=document.getElementById('product-category'); if(c){var prev=c.value;var cats=Array.from(new Set(PRODUCTS_DATA.map(function(p){return p.category||'غير مصنف';}))).sort();c.innerHTML='<option value="">كل الأقسام</option>'+cats.map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>';}).join('');if(cats.indexOf(prev)>-1)c.value=prev;} setCount(); var s = document.getElementById('product-search'); renderProducts(s ? s.value : ''); cleanCart(); saveCart(); });
  }
  var S2 = {};
  function applySite() {
    var ph = (S2.store_phone || '').replace(/[^0-9]/g, '');
    if (/^[0-9]{8,15}$/.test(ph)) {
      var intl = ph.charAt(0) === '0' ? '20' + ph.slice(1) : ph, OLD = '01508259538', OLDI = '201508259538';
      document.querySelectorAll('a[href^="tel:"]').forEach(function (a) { a.href = 'tel:+' + intl; });
      document.querySelectorAll('a[href*="wa.me/' + OLDI + '"]').forEach(function (a) { a.href = a.href.replace(OLDI, intl); });
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, L = [];
      while ((n = w.nextNode())) if (n.nodeValue.indexOf(OLD) > -1) L.push(n);
      L.forEach(function (t) { t.nodeValue = t.nodeValue.split(OLD).join(ph); });
      try { WHATSAPP_NUMBER = '201550300081'; } catch (e) {}
    }
    var b = document.querySelector('.dl-pillbadge'); if (b && S2.hero_badge && S2.hero_badge !== '-') b.innerHTML = '<i class="fas fa-check"></i> ' + esc(S2.hero_badge);
    var h = document.querySelector('.dl-h1'); if (h && S2.hero_title && S2.hero_title !== '-') { var ln = S2.hero_title.split('\n'); h.innerHTML = esc(ln[0]) + (ln.length > 1 ? '<br><span>' + esc(ln.slice(1).join(' ')) + '</span>' : ''); }
    var l = document.querySelector('.dl-lead'); if (l && S2.hero_lead && S2.hero_lead !== '-') l.textContent = S2.hero_lead;
  }
  async function loadSettings() {
    var r = await sb.from('settings').select('*');
    if (r.error || !r.data) return;
    r.data.forEach(function (row) { orderWa = '201550300081'; if (row.key === 'points_per_100' && /^[0-9]+$/.test(row.value)) per100 = Number(row.value); if (row.key === 'welcome_points' && /^[0-9]+$/.test(row.value)) welcomePts = Number(row.value); if (row.key === 'point_value' && Number(row.value) > 0) pval = Number(row.value);
      if (row.key === 'ship_default' && /^[0-9.]+$/.test(row.value)) shipCfg.def = Number(row.value);
      if (row.key === 'ship_free_over' && /^[0-9.]+$/.test(row.value)) shipCfg.free = Number(row.value);
      if (row.key === 'ship_fees') { try { shipCfg.fees = JSON.parse(row.value) || {}; } catch (e) {} }
      S2[row.key] = row.value; });
    whenReady(applySite);
  }
  var reviewsReady = Promise.resolve();
  async function loadReviews() {
    var r = await sb.from('reviews').select('*').order('created_at', { ascending: true });
    dbReviews = (r && r.data) || [];
    whenReady(function () {
      var box = document.getElementById('reviews-dynamic'); if (!box) return;
      dbReviews.forEach(function (rv) {
        var tile = document.createElement('div');
        tile.className = 'glass-panel p-2 rounded-2xl overflow-hidden cursor-pointer hover:border-teal-400/50 transition group';
        tile.onclick = function () { window.openImageModal(rv.image_url); };
        var im = document.createElement('img');
        im.src = rv.image_url; im.alt = 'رأي عميل في منتجات DentLeen'; im.loading = 'lazy';
        im.className = 'w-full h-36 object-cover rounded-xl group-hover:scale-105 transition duration-300';
        im.onerror = function () { tile.remove(); };
        tile.appendChild(im); box.appendChild(tile);
      });
    });
  }
  function wrapReviews() {
    var orig = window.getReviewImages; if (!orig) return;
    window.getReviewImages = async function (key) {
      var list = await orig(key);
      try { await reviewsReady; } catch (e) {}
      dbReviews.forEach(function (rv) { if (key !== 'general' && (rv.product_ids || []).indexOf(key) > -1 && list.indexOf(rv.image_url) < 0) list.push(rv.image_url); });
      return list;
    };
  }


  /* ---------- تقييمات وآراء العملاء ---------- */
  var custRevs = [];
  var STAR_CSS = document.createElement('style');
  STAR_CSS.textContent = '.dl-stars{min-height:0;font-size:12px;color:#fbbf24;direction:ltr;text-align:right;margin-bottom:4px}.dl-stars small{color:#9cc3e6;font-size:11px;margin-right:4px}' +
    '.dl-reply{margin-top:6px;padding:8px 10px;border-radius:10px;background:rgba(45,212,191,.12);border-right:3px solid #2dd4bf;font-size:13px;color:#d8f5ef;line-height:1.7}.dl-seg{display:flex;gap:6px;margin-bottom:10px}.dl-seg button{flex:1;padding:8px;border-radius:999px;background:#123f63;color:#cfe6fa;font-weight:800;font-size:13px}.dl-seg button.on{background:linear-gradient(90deg,#2dd4bf,#38bdf8);color:#04202e}' +
    '.dl-rev{border:1px solid rgba(150,200,240,.2);border-radius:14px;padding:10px;margin-bottom:8px;background:rgba(7,31,53,.5);animation:dlIn .25s ease both}.dl-rev b{font-size:14px}.dl-rev p{font-size:13px;color:#cfe6fa;margin-top:4px;line-height:1.7;white-space:pre-wrap}' +
    '.dl-pick{display:flex;gap:4px;direction:ltr;justify-content:flex-end;margin:4px 0 8px}.dl-pick button{font-size:28px;line-height:1;background:none;border:0;color:#3b5b78;cursor:pointer;transition:transform .12s,color .15s;padding:0 2px}.dl-pick button.on{color:#fbbf24}.dl-pick button:active{transform:scale(.85)}' +
    '.dl-box{margin-top:18px;margin-bottom:18px;padding:16px;border-radius:18px;border:1px solid rgba(150,200,240,.2);background:rgba(10,40,66,.55)}';
  document.head.appendChild(STAR_CSS);
  function starStr(v) { var f = Math.round(v), o = ''; for (var i = 1; i <= 5; i++) o += i <= f ? '★' : '☆'; return o; }
  function statsFor(pid) {
    var l = custRevs.filter(function (r) { return (r.product_id || null) === pid && r.approved !== false; });
    var sum = l.reduce(function (a, r) { return a + r.rating; }, 0);
    return { n: l.length, avg: l.length ? sum / l.length : 0, list: l };
  }
  function fillStars() {
    document.querySelectorAll('.dl-stars[data-pid]').forEach(function (el) {
      var st = statsFor(el.dataset.pid);
      el.innerHTML = st.n ? starStr(st.avg) + ' <small>' + st.avg.toFixed(1) + ' (' + st.n + ' تقييم)</small>' : '<span style="color:#4d6d8a">☆☆☆☆☆</span> <small>لا تقييمات بعد</small>';
    });
  }
  function reviewsHtml(list) {
    if (!list.length) return '<div class="dl-lbl" style="padding:6px 0">لسه مفيش تقييمات. كن أول من يقيّم.</div>';
    return list.map(function (r) {
      return '<div class="dl-rev"><div style="display:flex;justify-content:space-between;align-items:center"><b>' + esc(r.author_name) + '</b><span style="color:#fbbf24;direction:ltr">' + starStr(r.rating) + '</span></div>' +
        (r.comment ? '<p>' + esc(r.comment) + '</p>' : '') + (r.reply ? '<div class="dl-reply"><b>رد DentLeen:</b> ' + esc(r.reply) + '</div>' : '') + '<div class="dl-lbl" style="margin-top:4px">' + esc(new Date(r.created_at).toLocaleDateString('ar-EG')) + '</div></div>';
    }).join('');
  }
  function renderRevBlock(el, pid, title) {
    if (!el) return;
    var st = statsFor(pid);
    var mine = user ? custRevs.find(function (r) { return r.user_id === user.id && (r.product_id || null) === pid; }) : null;
    var saved = {}; try { saved = JSON.parse(localStorage.getItem('dl_cust') || '{}'); } catch (e) {}
    var form;
    if (!sb) form = '';
    else if (mine) form = '<div class="dl-lbl" style="margin-top:8px">شكرًا، تقييمك اتسجل. <a href="javascript:void(0)" data-delmine style="color:#fda4af">حذف تقييمي</a></div>';
    else form = '<div style="margin-top:10px"><div class="dl-lbl">قيّم من 1 لـ 5</div><div class="dl-pick" data-pick>' + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-v="' + i + '" aria-label="' + i + '">★</button>'; }).join('') + '</div>' +
      '<input class="dl-in" data-name placeholder="اسمك" maxlength="80" value="' + esc(saved.name) + '"><textarea class="dl-in" data-comment rows="2" maxlength="1000" placeholder="اكتب رأيك (اختياري)"></textarea>' +
      '<div data-err style="color:#fda4af;font-size:13px;margin-bottom:6px"></div><button type="button" class="dl-btn" data-send>إرسال التقييم</button></div>';
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><h3 style="font-size:17px;font-weight:900;color:#7dd3fc">' + title + '</h3>' +
      (st.n ? '<div style="color:#fbbf24;direction:ltr">' + starStr(st.avg) + ' <span class="dl-lbl">' + st.avg.toFixed(1) + ' (' + st.n + ')</span></div>' : '') + '</div>' +
      '<div style="margin-top:10px;max-height:340px;overflow:auto">' + reviewsHtml(st.list) + '</div>' + form;
    var rating = 0;
    var pick = el.querySelector('[data-pick]');
    if (pick) pick.querySelectorAll('button').forEach(function (b) { b.onclick = function () { rating = Number(b.dataset.v); pick.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', Number(x.dataset.v) <= rating); }); }; });
    var lg = el.querySelector('[data-login]'); if (lg) lg.onclick = function () { showAccount(); };
    var dm = el.querySelector('[data-delmine]'); if (dm) dm.onclick = async function () { if (!confirm('تحذف تقييمك؟')) return; await sb.from('customer_reviews').delete().eq('id', mine.id); await loadCustReviews(); };
    var sd = el.querySelector('[data-send]');
    if (sd) sd.onclick = async function () {
      var err = el.querySelector('[data-err]'), nm = el.querySelector('[data-name]').value.trim(), cm = el.querySelector('[data-comment]').value.trim();
      if (!rating) { err.textContent = 'اختار عدد النجوم.'; return; }
      if (!nm) { err.textContent = 'اكتب اسمك.'; return; }
      sd.disabled = true;
      var row = { product_id: pid, rating: rating, comment: cm, author_name: nm };
      if (!user) row.approved = false;
      var r = await sb.from('customer_reviews').insert(row);
      if (r.error && !user && /approved/i.test(String(r.error.message || ''))) { delete row.approved; r = await sb.from('customer_reviews').insert(row); }
      if (r.error) { sd.disabled = false; err.textContent = (r.error.code === '23505') ? 'انت قيّمت ده قبل كده.' : 'مقدرناش نسجل التقييم، جرب تاني.'; return; }
      if (!user) { el.querySelector('[data-comment]').value = ''; err.textContent = ''; toast('شكرًا! تقييمك هيظهر بعد مراجعة الإدارة'); }
      else toast('شكرًا على تقييمك');
      await loadCustReviews();
    };
  }
  function renderAllRev() {
    fillStars();
    renderRevBlock(document.getElementById('dl-store-rev'), null, 'آراء العملاء عن المتجر');
    var pr = document.getElementById('dl-prod-rev');
    if (pr && window.__curPid) renderRevBlock(pr, window.__curPid, 'تقييمات العملاء');
    var ps = document.getElementById('dl-prod-stars');
    if (ps && window.__curPid) { var st = statsFor(window.__curPid); ps.innerHTML = st.n ? starStr(st.avg) + ' <span class="dl-lbl">' + st.avg.toFixed(1) + ' من 5 (' + st.n + ' تقييم)</span>' : '<span style="color:#4d6d8a">☆☆☆☆☆</span> <span class="dl-lbl">لا تقييمات بعد</span>'; }
  }
  async function loadCustReviews() {
    if (!sb) return;
    var r = await sb.from('customer_reviews').select('*').eq('hidden', false).order('created_at', { ascending: false }).limit(1000);
    if (r && !r.error && r.data) custRevs = r.data;
    renderAllRev();
  }
  function setupRevUI() {
    var fpPrice = document.getElementById('fp-price');
    if (fpPrice && !document.getElementById('dl-prod-stars')) { var d = document.createElement('div'); d.id = 'dl-prod-stars'; d.style.cssText = 'color:#fbbf24;direction:ltr;text-align:right;margin:-12px 0 14px;font-size:16px'; fpPrice.parentNode.insertBefore(d, fpPrice.nextSibling); }
    var rc = document.getElementById('fp-reviews-container');
    if (rc && !document.getElementById('dl-prod-rev')) { var p = document.createElement('div'); p.id = 'dl-prod-rev'; p.className = 'dl-box'; rc.parentNode.insertBefore(p, rc.nextSibling); }
    var dyn = document.getElementById('reviews-dynamic');
    if (dyn && !document.getElementById('dl-store-rev')) { var g = dyn.parentElement.parentElement; var s = document.createElement('div'); s.id = 'dl-store-rev'; s.className = 'dl-box'; g.appendChild(s); }
    var oRender = window.renderProducts || renderProducts;
    if (!window.__dlRP) { window.__dlRP = true; var orig = renderProducts; renderProducts = function (t) { orig(t); fillStars(); }; }
    var oOpen = window.openProductPage;
    if (oOpen && !window.__dlOP) { window.__dlOP = true; window.openProductPage = function (id) { oOpen(id); window.__curPid = id; var run=function(){if(window.__curPid===id){renderRevBlock(document.getElementById('dl-prod-rev'),id,'تقييمات العملاء');var ps=document.getElementById('dl-prod-stars'),st=statsFor(id);if(ps)ps.innerHTML=st.n?starStr(st.avg)+' <span class="dl-lbl">'+st.n+' تقييم</span>':'<span class="dl-lbl">لا تقييمات بعد</span>';}};if(window.requestIdleCallback)requestIdleCallback(run,{timeout:500});else setTimeout(run,80); }; }
    void oRender;
  }

  function setCount() { var c = document.getElementById('dl-count'); if (c) c.textContent = '+' + PRODUCTS_DATA.length; }
  function init() {
    renderBadge(); setCount();
    if (!configured) return;
    function start() {
      sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      sb.auth.getSession().then(function (r) { user = r && r.data && r.data.session ? r.data.session.user : null; setAcc(); fetchBalance(); });
      if (sb.auth.onAuthStateChange) sb.auth.onAuthStateChange(function (ev, s) { user = s ? s.user : null; setAcc(); });
      try { var visitor=localStorage.getItem('dl_visitor_id');if(!visitor){visitor=crypto.randomUUID();localStorage.setItem('dl_visitor_id',visitor);}if(!sessionStorage.getItem('dl_visit_recorded'))sb.rpc('record_site_visit',{p_visitor:visitor}).then(function(r){if(!r.error)sessionStorage.setItem('dl_visit_recorded','1');}); }catch(e){}
      if(cart.length)queueCartSync();
      reviewsReady = loadReviews();
      wrapReviews();
      loadCatalog(); loadSettings();
      setupRevUI(); loadCustReviews();
    }
    if (window.supabase && window.supabase.createClient) start();
    else { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = start; document.head.appendChild(s); }
  }
  window.DLStore = { addToCart: addToCart, showCart: showCart, showAccount: showAccount,
    recordWish: function (pid, wished) {
      if (!sb) return;
      try {
        var id = localStorage.getItem('dl_alert_cart_id');
        if (!id) { id = crypto.randomUUID(); localStorage.setItem('dl_alert_cart_id', id); }
        sb.rpc('record_wishlist', { p_cart: id, p_product: pid, p_wished: !!wished }).then(function () {}, function () {});
      } catch (e) {}
    } };
  init();
})();
