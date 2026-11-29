/* DentLeen loyalty stamp card. One stamp per DELIVERED order of a logged-in account.
   Needs migrations/20261129_loyalty_stamps.sql; without it every function is a silent no-op. */
(function () {
  'use strict';
  var data = null, picked = {}, loading = null;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var num = function (n) { return Number(n || 0).toLocaleString('ar-EG'); };
  function ic(n, s) { return window.DLIcons ? window.DLIcons.i(n, s) : ''; }
  function load(sb, user, force) {
    if (!sb || !user) { data = null; return Promise.resolve(null); }
    if (data && !force) return Promise.resolve(data);
    if (loading && !force) return loading;
    loading = sb.rpc('my_loyalty').then(function (r) {
      loading = null;
      if (!r || r.error || !r.data || r.data.guest) { data = null; return null; }
      data = r.data; return data;
    }, function () { loading = null; data = null; return null; });
    return loading;
  }
  function tooth(state) {
    var T = window.DLIcons ? window.DLIcons.TOOTH : '', S = window.DLIcons ? window.DLIcons.SPARK : '';
    if (state === 'off') return '<svg class="tt" viewBox="0 0 64 64"><path class="t-empty" d="' + T + '"/></svg>';
    return '<svg class="tt" viewBox="0 0 64 64"><path class="t-full" d="' + T + '"/><path class="spark" d="' + S + '"/></svg>';
  }
  function stampsHtml(d) {
    var out = '', size = d.size, i;
    for (i = 1; i <= size; i++) {
      var rw = i === d.t1.at ? { c: d.t1.count } : i === d.t2.at ? { c: d.t2.count } : null;
      var on = d.stamps >= i;
      var cls = 'stamp' + (on ? (rw ? ' gold' : ' on') : '') + (rw ? ' reward' : '');
      var inner = tooth(on ? 'on' : 'off');
      if (rw) inner += '<span class="badge"><svg viewBox="0 0 24 24"><use href="#dli-gift"/></svg></span><span class="cap">' + (rw.c > 1 ? 'هديتين' : 'هدية') + '</span>';
      out += rw ? '<div class="' + cls + '" data-gp="' + (i === d.t1.at ? 1 : 2) + '" role="button" tabindex="0" aria-label="شوف الهدايا">' + inner + '</div>' : '<div class="' + cls + '">' + inner + '</div>';
    }
    return '<div class="loy-stamps" style="grid-template-columns:repeat(' + (size > 10 ? 6 : 5) + ',1fr)">' + out + '</div>';
  }
  function pending(d) {
    return (d.rewards || []).filter(function (r) { return r.claimed < r.count; });
  }
  function giftsFor(d, tier) { return (d.gifts && d.gifts[String(tier)]) || []; }
  function cardHtml(d, claims) {
    var left = Math.max(0, d.t1.at - d.stamps);
    var next = d.stamps < d.t1.at ? { at: d.t1.at, cnt: d.t1.count } : { at: d.t2.at, cnt: d.t2.count };
    var rule = '<b>' + num(d.t1.at) + ' طوابع = ' + (d.t1.count > 1 ? 'هديتين' : 'هدية') + '</b> · <b>' + num(d.t2.at) + ' طوابع = ' + (d.t2.count > 1 ? 'هديتين' : 'هدية') + '</b>';
    var win = pending(d).map(function (r) {
      var n = r.count - r.claimed;
      return '<div class="loy-win"><span class="ic"><svg viewBox="0 0 24 24"><use href="#dli-gift"/></svg></span><div><b>' + (n > 1 ? 'هديتين' : 'هدية') + ' مجانية مع طلبك الجاي</b><span>اختارها من السلة وانت بتكمل الأوردر</span></div></div>';
    }).join('');
    var hist = '';
    if (claims && claims.length) {
      var L = { pending: 'قيد التجهيز', delivered: 'تم التسليم', cancelled: 'ملغية' };
      hist = '<div class="loy-hist">' + claims.slice(0, 5).map(function (c) { return '<div><span>🎁 ' + esc(c.gift_name) + '</span><span>' + esc(L[c.status] || c.status) + '</span></div>'; }).join('') + '</div>';
    }
    var completed = d.completed > 0 ? '<div class="loy-rule">✅ كمّلت ' + num(d.completed) + ' كارت وبدأت كارت جديد</div>' : '';
    return '<div class="loy-card" id="dl-loy-card"><div class="loy-head"><img src="images/logo-mark.png" alt=""><div><div class="t">بطاقة الولاء</div><div class="s">كل طلب مُسلَّم بيضيف طابع سن</div></div></div>' +
      win + stampsHtml(d) +
      '<div class="loy-rule">' + num(d.stamps) + ' من ' + num(d.size) + ' طوابع · ' + (d.stamps < d.size ? 'فاضل ' + num(next.at - d.stamps) + ' للمكافأة الجاية' : '') + '</div>' +
      '<div class="loy-rule">' + rule + '</div>' + completed + hist + '</div>';
  }
  /* account page */
  function paintAccount(sb, user, slot) {
    SB = sb || SB;
    if (!slot || !sb || !user) return;
    load(sb, user, true).then(function (d) {
      if (!d || !slot.isConnected) return;
      slot.innerHTML = cardHtml(d, null);
      sb.from('loyalty_claims').select('gift_name,status,created_at').order('created_at', { ascending: false }).limit(5).then(function (r) {
        if (r && r.data && r.data.length && slot.isConnected) slot.innerHTML = cardHtml(d, r.data);
      }, function () {});
    });
  }
  /* cart gift picker */
  function key(r) { return r.card + ':' + r.tier; }
  function groupsOf(gifts) { var o = []; gifts.forEach(function (g) { var x = g.grp || 'A'; if (o.indexOf(x) < 0) o.push(x); }); return o.sort(); }
  function optHtml(g, r, on) {
    return '<div class="g-opt' + (on ? ' sel' : '') + '">' + (g.image ? '<img src="' + esc(g.image) + '" alt="" loading="lazy" width="46" height="46">' : '<span class="dlbadge">' + ic('loyalty', 32) + '</span>') + '<span class="n">' + esc(g.name) + '</span><span class="p">0 ج.م</span><button type="button" data-gift="' + esc(g.id) + '" data-k="' + esc(key(r)) + '">' + (on ? 'تم الاختيار' : 'اختار') + '</button></div>';
  }
  function giftBoxHtml(d, r) {
    var gifts = giftsFor(d, r.tier), left = r.count - r.claimed, sel = picked[key(r)] || [], gs = groupsOf(gifts), at = r.tier === 1 ? d.t1.at : d.t2.at;
    var body;
    if (gs.length > 1 && left > 1) {
      body = gs.map(function (gr, i) {
        return '<div class="sub" style="margin:6px 0 6px;font-weight:800;color:#fde68a">هدية ' + (i + 1) + ': اختار واحدة</div>' + gifts.filter(function (g) { return (g.grp || 'A') === gr; }).map(function (g) { return optHtml(g, r, sel.indexOf(g.id) > -1); }).join('');
      }).join('');
    } else {
      body = gifts.map(function (g) { return optHtml(g, r, sel.indexOf(g.id) > -1); }).join('');
    }
    var what = left > 1 ? 'هديتين مجانًا' : 'هدية مجانًا';
    var sub = d.stamps >= at || r.card <= d.completed ? 'كملت ' + num(at) + ' طلبات مُسلَّمة، فليك ' + what + '. اختارها وهتتضاف على أوردرك.' : 'ده طلبك رقم ' + num(at) + ': خد ' + what + ' مع الأوردر. اختارها وهتتضاف عليه.';
    return '<div class="gift-box"><h4>🎁 احصل على هديتك مع الأوردر</h4><div class="sub">' + sub + '</div>' + body + '</div>';
  }
  function mountCart(sb, user, slot) {
    SB = sb || SB;
    if (!slot || !sb || !user) return;
    load(sb, user).then(function (d) {
      if (!d || !slot.isConnected) return;
      var rs = pending(d).filter(function (r) { return giftsFor(d, r.tier).length; });
      if (!rs.length) { slot.innerHTML = ''; return; }
      slot.innerHTML = rs.map(function (r) { return giftBoxHtml(d, r); }).join('');
      slot.querySelectorAll('[data-gift]').forEach(function (b) {
        b.onclick = function () {
          var k = b.dataset.k, id = b.dataset.gift, r = rs.filter(function (x) { return key(x) === k; })[0]; if (!r) return;
          var gifts = giftsFor(d, r.tier), arr = (picked[k] || []).slice(), at = arr.indexOf(id), max = r.count - r.claimed;
          var g = gifts.filter(function (x) { return x.id === id; })[0], grp = g && (g.grp || 'A');
          if (at > -1) arr.splice(at, 1);
          else if (groupsOf(gifts).length > 1 && max > 1) {
            arr = arr.filter(function (x) { var o = gifts.filter(function (y) { return y.id === x; })[0]; return o && (o.grp || 'A') !== grp; });
            arr.push(id);
          } else if (arr.length < max) arr.push(id); else if (max === 1) arr = [id];
          picked[k] = arr;
          mountCart(sb, user, slot);
        };
      });
    });
  }
  function selection() {
    if (!data) return [];
    var out = [];
    pending(data).forEach(function (r) {
      var sel = picked[key(r)] || [], gifts = giftsFor(data, r.tier);
      if (!sel.length) return;
      out.push({ card: r.card, tier: r.tier, ids: sel.slice(0, r.count - r.claimed), names: sel.slice(0, r.count - r.claimed).map(function (id) { var g = gifts.filter(function (x) { return x.id === id; })[0]; return g ? g.name : ''; }).filter(Boolean) });
    });
    return out;
  }
  function notes() {
    var s = selection();
    if (!s.length) return '';
    return '\n🎁 هدية الولاء: ' + s.map(function (x) { return x.names.join(' + ') + ' (كارت ' + x.card + '، مكافأة ' + (x.tier === 1 ? data.t1.at : data.t2.at) + ' طوابع)'; }).join(' | ');
  }
  function claimAll(sb, orderRef) {
    var s = selection();
    if (!s.length || !sb) return Promise.resolve(null);
    var res = { ok: 0, fail: 0 };
    return s.reduce(function (p, x) {
      return p.then(function () {
        return sb.rpc('claim_loyalty_gift', { p_card: x.card, p_tier: x.tier, p_gift_ids: x.ids, p_order: String(orderRef || '') }).then(function (r) { if (r && !r.error) res.ok++; else res.fail++; }, function () { res.fail++; });
      });
    }, Promise.resolve()).then(function () { picked = {}; data = null; return res; });
  }
  /* desktop hero card: real stamps when logged in, a preview card for guests, plus points and discount info */
  function pointsPanel() {
    var p = window.DLPts ? window.DLPts() : null;
    if (!p) return '';
    var worth = Math.round(p.welcome * p.pval);
    var rows = '';
    if (p.user) rows += '<div class="hp-row"><span>⭐ رصيد نقاطك</span><b>' + num(p.balance) + ' نقطة = خصم ' + num(Math.round(p.balance * p.pval)) + ' ج.م</b></div>';
    else rows += '<div class="hp-row"><span>🎁 هدية التسجيل</span><b>' + num(p.welcome) + ' نقطة = خصم ' + num(worth) + ' ج.م</b></div>';
    rows += '<div class="hp-row"><span>كل ١٠٠ ج.م</span><b>' + num(p.per100) + ' نقطة بعد التسليم</b></div>';
    rows += '<div class="hp-row"><span>استخدم نقاطك</span><b>خصم على طلبك من السلة</b></div>';
    return '<div class="hero-pts">' + rows + '</div>';
  }
  function paintHero(sb, user, slot) {
    SB = sb || SB;
    slot = slot || document.getElementById('dl-hero-loy');
    if (!slot) return;
    var demo = { stamps: 0, size: 10, completed: 0, t1: { at: 5, count: 1 }, t2: { at: 10, count: 2 }, rewards: [], gifts: {} };
    function join() { var b = document.getElementById('dl-nav-acc') || document.getElementById('dl-mob-acc'); if (b) b.click(); }
    function draw(d) {
      slot.innerHTML = cardHtml(d, null) + pointsPanel() + (user ? '' : '<button type="button" class="dl-btn" id="dl-hero-join" style="width:100%;margin-top:8px">سجّل حساب وابدأ تجمع طوابع</button>');
      var bt = slot.querySelector('#dl-hero-join'); if (bt) bt.onclick = join;
    }
    if (!sb || !user) { draw(demo); return; }
    load(sb, user, false).then(function (d) { if (slot.isConnected) draw(d || demo); });
  }

  /* read-only gift preview: tap the golden gift stamp (#5 / #10). Works for guests too. */
  var SB = null, giftCache = null;
  function loadGifts() {
    if (giftCache) return Promise.resolve(giftCache);
    if (!SB) return Promise.resolve([]);
    return Promise.resolve(SB.from('loyalty_gifts').select('tier,grp,name,sort').eq('active', true).order('sort', { ascending: true })).then(function (r) {
      giftCache = (r && r.data) || []; return giftCache;
    }, function () { return []; });
  }
  function listHtml(arr) {
    if (!arr.length) return '<div class="gp-empty">القائمة هتتضاف قريبًا</div>';
    return arr.map(function (g) { return '<div class="gp-it"><span class="gp-ic"><svg viewBox="0 0 24 24"><use href="#dli-gift"/></svg></span><span>' + esc(g.name) + '</span><em>مجانًا</em></div>'; }).join('');
  }
  function closeGP() {
    var o = document.getElementById('dl-gp'); if (!o || o.classList.contains('gp-out')) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { o.remove(); return; }
    o.classList.add('gp-out'); setTimeout(function () { if (o.parentNode) o.remove(); }, 260);
  }
  function openGP(tier, d) {
    var old = document.getElementById('dl-gp'); if (old) old.remove();
    var at = tier === 1 ? d.t1.at : d.t2.at;
    var o = document.createElement('div'); o.id = 'dl-gp'; o.className = 'gp-ov';
    o.innerHTML = '<div class="gp-box" role="dialog" aria-modal="true"><button type="button" class="gp-x" aria-label="إغلاق">×</button><div class="gp-t">🎁 هدايا الطابع رقم ' + num(at) + '</div><div class="gp-s">' + (tier === 1 ? 'اختار هدية واحدة مجانًا مع أوردرك رقم ' + num(at) : 'اختار هديتين مجانًا مع أوردرك رقم ' + num(at) + ': واحدة من كل قائمة') + '</div><div class="gp-body"><div class="gp-l">جاري التحميل...</div></div></div>';
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('.gp-x')) closeGP(); });
    document.body.appendChild(o);
    loadGifts().then(function (all) {
      var A = all.filter(function (g) { return g.tier === tier && (g.grp || 'A') === 'A'; });
      var B = all.filter(function (g) { return g.tier === tier && g.grp === 'B'; });
      var html = tier === 1 ? listHtml(A) : '<div class="gp-h">هدية 1: اختار واحدة</div>' + listHtml(A) + '<div class="gp-h">هدية 2: اختار واحدة</div>' + listHtml(B);
      var b = o.querySelector('.gp-body'); if (b) b.innerHTML = html;
    });
  }
  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('.stamp[data-gp]');
    if (!s) return;
    var d = data || window.__dlLoyDemo || { t1: { at: 5, count: 1 }, t2: { at: 10, count: 2 } };
    openGP(Number(s.getAttribute('data-gp')), d);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeGP();
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('.stamp[data-gp]')) { e.preventDefault(); e.target.click(); }
  });
  window.DLLoyalty = {
    paintHero: paintHero,
    paintAccount: paintAccount, mountCart: mountCart, notes: notes, claimAll: claimAll,
    reset: function () { data = null; picked = {}; }
  };
})();
