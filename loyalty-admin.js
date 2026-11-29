/* Admin tab "الولاء": thresholds, gift lists, claims. Needs migrations/20261129_loyalty_stamps.sql. */
window.DLLoyaltyAdmin = function (sb, host, notify, uploadFn) {
  'use strict';
  if (!host) return;
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var S = { card_size: 10, t1_at: 5, t1_count: 1, t2_at: 10, t2_count: 2 }, gifts = [], claims = [], ready = true;
  var N = function (v) { return Number(v); };
  async function load() {
    var a = await sb.from('loyalty_settings').select('*');
    if (a.error) { ready = false; return; }
    ready = true;
    (a.data || []).forEach(function (r) { if (S.hasOwnProperty(r.key) && /^[0-9]+$/.test(r.value)) S[r.key] = N(r.value); });
    var g = await sb.from('loyalty_gifts').select('*').order('tier').order('sort').order('created_at');
    gifts = g.data || [];
    var c = await sb.from('loyalty_claims').select('*').order('created_at', { ascending: false }).limit(60);
    claims = c.data || [];
  }
  function tierBlock(tier, grp) {
    grp = grp || 'A';
    var at = tier === 1 ? S.t1_at : S.t2_at, cnt = tier === 1 ? S.t1_count : S.t2_count;
    var list = gifts.filter(function (g) { return g.tier === tier && (g.grp || 'A') === grp; });
    var ttl = tier === 1 ? 'هدية واحدة · الطلب رقم ' + at : 'الطلب رقم ' + at + ' · هدية من القائمة ' + grp;
    return '<div class="card mb-3"><h3 class="t">🎁 قائمة ' + ttl + '</h3>' +
      (list.length ? list.map(function (g) {
        return '<div class="row py-2 border-b border-slate-700/40" style="display:flex;align-items:center;gap:10px">' + (g.image_url ? '<img src="' + esc(g.image_url) + '" style="width:40px;height:40px;border-radius:8px;object-fit:cover">' : '<span style="font-size:22px">🎁</span>') +
          '<span style="flex:1;' + (g.active ? '' : 'opacity:.5') + '">' + esc(g.name) + (g.active ? '' : ' (متوقفة)') + '</span>' +
          '<button class="btn2" data-act="tg" data-id="' + esc(g.id) + '">' + (g.active ? 'إيقاف' : 'تفعيل') + '</button>' +
          '<button class="btn2 red" data-act="dg" data-id="' + esc(g.id) + '">حذف</button></div>';
      }).join('') : '<p class="hint">مفيش هدايا في القائمة دي لسه. العميل مش هيشوف اختيار هدية لحد ما تضيف.</p>') +
      '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input class="in" id="lg-n' + tier + '" placeholder="اسم الهدية" style="flex:1;min-width:150px"><input type="file" id="lg-f' + tier + grp + '" accept="image/*" class="in" style="flex:1;min-width:150px"><button class="btn" data-act="ag" data-tier="' + tier + '" data-grp="' + grp + '">إضافة</button></div></div>';
  }
  function render() {
    if (!ready) { host.innerHTML = '<div class="card"><h3 class="t">الولاء</h3><p class="hint" style="color:#fde68a">الجداول لسه مش موجودة. شغّل ملف migrations/20261129_loyalty_stamps.sql وبعده 20261129_loyalty_groups.sql في Supabase SQL Editor مرة واحدة، وبعدين أعد تحميل الصفحة.</p></div>'; return; }
    host.innerHTML = '<div class="card mb-3"><h3 class="t">⚙️ شروط الولاء</h3><p class="hint">طابع واحد لكل طلب مُسلَّم لحساب عميل. بعد اكتمال الكارت بيبدأ كارت جديد.</p>' +
      '<div class="grid4" style="margin-top:8px"><div><label class="lbl">طوابع الكارت</label><input class="in" id="ls-size" type="number" min="2" max="20" value="' + S.card_size + '"></div>' +
      '<div><label class="lbl">المكافأة الأولى عند طابع</label><input class="in" id="ls-a1" type="number" min="1" value="' + S.t1_at + '"></div>' +
      '<div><label class="lbl">عدد هدايا الأولى</label><input class="in" id="ls-c1" type="number" min="1" max="5" value="' + S.t1_count + '"></div>' +
      '<div><label class="lbl">المكافأة الثانية عند طابع</label><input class="in" id="ls-a2" type="number" min="1" value="' + S.t2_at + '"></div>' +
      '<div><label class="lbl">عدد هدايا الثانية</label><input class="in" id="ls-c2" type="number" min="1" max="5" value="' + S.t2_count + '"></div></div>' +
      '<button class="btn" id="ls-save" style="margin-top:12px">حفظ الشروط</button></div>' +
      tierBlock(1, 'A') + tierBlock(2, 'A') + tierBlock(2, 'B') +
      '<div class="card"><h3 class="t">📦 هدايا العملاء</h3>' + (claims.length ? claims.map(function (c) {
        var L = { pending: 'قيد التجهيز', delivered: 'تم التسليم', cancelled: 'ملغية' };
        return '<div class="row py-2 border-b border-slate-700/40" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="flex:1">🎁 ' + esc(c.gift_name) + ' <span class="hint">· كارت ' + esc(c.card_no) + ' · طلب ' + esc(c.order_ref || '-') + ' · ' + esc(new Date(c.created_at).toLocaleDateString('ar-EG')) + '</span></span><b>' + esc(L[c.status] || c.status) + '</b>' +
          (c.status === 'pending' ? '<button class="btn2 grn" data-act="cd" data-id="' + esc(c.id) + '">تم التسليم</button><button class="btn2 red" data-act="cc" data-id="' + esc(c.id) + '">إلغاء</button>' : '') + '</div>';
      }).join('') : '<p class="hint">لسه مفيش عميل اختار هدية.</p>') + '</div>';
    bind();
  }
  async function saveSettings() {
    var v = { card_size: N(host.querySelector('#ls-size').value), t1_at: N(host.querySelector('#ls-a1').value), t1_count: N(host.querySelector('#ls-c1').value), t2_at: N(host.querySelector('#ls-a2').value), t2_count: N(host.querySelector('#ls-c2').value) };
    var bad = Object.keys(v).some(function (k) { return !Number.isInteger(v[k]) || v[k] < 1; });
    if (bad || v.card_size < 2 || v.card_size > 20 || v.t1_at > v.card_size || v.t2_at > v.card_size || v.t1_at === v.t2_at) { notify('راجع الأرقام: المكافأتين لازم يكونوا في طابعين مختلفين جوه الكارت', false); return; }
    var rows = Object.keys(v).map(function (k) { return { key: k, value: String(v[k]) }; });
    var r = await sb.from('loyalty_settings').upsert(rows, { onConflict: 'key' });
    if (r.error) { notify('مشكلة في الحفظ', false); return; }
    S = v; notify('تم حفظ شروط الولاء', true); render();
  }
  async function act(b) {
    var a = b.dataset.act, id = b.dataset.id, r;
    if (a === 'ag') {
      var tier = N(b.dataset.tier), grp = b.dataset.grp || 'A', name = (host.querySelector('#lg-n' + tier + grp).value || '').trim(), f = host.querySelector('#lg-f' + tier + grp).files[0];
      if (!name) { notify('اكتب اسم الهدية', false); return; }
      b.disabled = true;
      try {
        var url = f ? await uploadFn('products', f, true) : null;
        r = await sb.from('loyalty_gifts').insert({ tier: tier, grp: grp, name: name, image_url: url, sort: gifts.length });
        if (r.error) throw r.error;
        notify('تمت إضافة الهدية', true);
      } catch (e) { notify('مشكلة في إضافة الهدية', false); }
    } else if (a === 'tg') {
      var g = gifts.filter(function (x) { return x.id === id; })[0]; if (!g) return;
      r = await sb.from('loyalty_gifts').update({ active: !g.active }).eq('id', id);
    } else if (a === 'dg') {
      if (!confirm('حذف الهدية من القائمة؟ الهدايا اللي اتاخدت قبل كده مش بتتأثر.')) return;
      r = await sb.from('loyalty_gifts').delete().eq('id', id);
    } else if (a === 'cd' || a === 'cc') {
      r = await sb.from('loyalty_claims').update({ status: a === 'cd' ? 'delivered' : 'cancelled' }).eq('id', id);
    }
    await load(); render();
  }
  function bind() {
    var sv = host.querySelector('#ls-save'); if (sv) sv.onclick = saveSettings;
    host.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { act(b); }; });
  }
  load().then(render, function () { ready = false; render(); });
};
