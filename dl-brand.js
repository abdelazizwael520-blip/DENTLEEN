/* DentLeen brand pack: 6 badge icons (inline SVG), animated cart, tooth glyph. No network, no layout work. */
(function () {
  'use strict';
  var NAVY = '#0d3b5f', MID = '#1f5a8f', LB = '#9fd0f5', GR = '#dfe5ea';
  var TOOTH = 'M32 13C27 8.5 17 7 12.5 12.5 8.5 17.5 9.5 25 12.5 32c2.8 6 3.5 9.5 3.5 14 0 6 1.8 11 6.5 11 3.6 0 4.7-4.3 5.6-9 .9-4.3 2.3-6.3 3.9-6.3s3 2 3.9 6.3c.9 4.7 2 9 5.6 9 4.7 0 6.5-5 6.5-11 0-4.5.7-8 3.5-14 3-7 4-14.5 0-19.5C47 7 37 8.5 32 13z';
  var SPARK = 'M22 13l1.6 3.9 3.9 1.6-3.9 1.6L22 24l-1.6-3.9-3.9-1.6 3.9-1.6z';
  function scallop(cx, cy, r, n, amp) {
    var d = '';
    for (var i = 0; i <= 360; i += 2) {
      var a = i * Math.PI / 180, rr = r + amp * Math.cos(n * a);
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }
  var SC = scallop(32, 30, 25, 12, 2.2);
  var sym =
    '<symbol id="dli-loyalty" viewBox="0 0 64 64"><path d="' + scallop(32, 32, 29, 16, 2) + '" fill="' + NAVY + '"/><circle cx="32" cy="32" r="24" fill="none" stroke="' + LB + '" stroke-width="1.6"/><circle cx="32" cy="32" r="17" fill="' + MID + '"/><g transform="translate(16 16) scale(.5)"><path d="' + TOOTH + '" fill="#fff"/><path d="' + SPARK + '" fill="' + LB + '"/></g></symbol>' +
    '<symbol id="dli-truck" viewBox="0 0 64 64"><g fill="' + NAVY + '"><rect x="4" y="22" width="12" height="3" rx="1.5"/><rect x="1" y="29" width="15" height="3" rx="1.5"/><rect x="6" y="36" width="10" height="3" rx="1.5"/><rect x="14" y="18" width="30" height="26" rx="4"/><path d="M44 26h9l7 8v10H44z"/></g><path d="M48 29h4.5l4 5H48z" fill="' + GR + '"/><rect x="26" y="9" width="6" height="4" rx="1" fill="#b8c2cc"/><circle cx="29" cy="28" r="9" fill="' + LB + '" stroke="' + GR + '" stroke-width="2"/><path d="M29 28V21M29 28l4 3" stroke="' + NAVY + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="22" cy="46" r="5.5" fill="' + NAVY + '"/><circle cx="22" cy="46" r="2.2" fill="' + GR + '"/><circle cx="50" cy="46" r="5.5" fill="' + NAVY + '"/><circle cx="50" cy="46" r="2.2" fill="' + GR + '"/></symbol>' +
    '<symbol id="dli-verified" viewBox="0 0 64 64"><path d="M18 42l-7 15 11-4 5 8 4-18z" fill="' + LB + '"/><path d="M46 42l7 15-11-4-5 8-4-18z" fill="' + LB + '"/><path d="' + SC + '" fill="' + NAVY + '"/><circle cx="32" cy="30" r="18" fill="' + GR + '"/><path d="M23 31l6.5 6.5L42 24" fill="none" stroke="' + MID + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="dli-diamond" viewBox="0 0 64 64"><path d="M18 42l-7 15 11-4 5 8 4-18z" fill="' + NAVY + '"/><path d="M46 42l7 15-11-4-5 8-4-18z" fill="' + NAVY + '"/><path d="' + SC + '" fill="' + LB + '"/><circle cx="32" cy="30" r="18" fill="' + GR + '" stroke="#b8c2cc" stroke-width="1.5"/><path d="M22 26l4-5h12l4 5-10 13z" fill="' + NAVY + '"/><path d="M22 26h20M28 26l4 13 4-13M26 21l2 5M38 21l-2 5" stroke="' + GR + '" stroke-width="1.2" fill="none"/></symbol>' +
    '<symbol id="dli-bulk" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="' + LB + '"/><circle cx="32" cy="32" r="26" fill="' + NAVY + '"/><circle cx="32" cy="32" r="16" fill="' + LB + '"/><path d="M26 39l12-14" stroke="' + NAVY + '" stroke-width="3.4" stroke-linecap="round"/><circle cx="26.5" cy="26.5" r="3.4" fill="none" stroke="' + NAVY + '" stroke-width="3"/><circle cx="37.5" cy="37.5" r="3.4" fill="none" stroke="' + NAVY + '" stroke-width="3"/></symbol>' +
    '<symbol id="dli-gift" viewBox="0 0 24 24"><path d="M20 7h-2.2A3.5 3.5 0 0 0 12 3.6 3.5 3.5 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h8V7h2v4h8V8a1 1 0 0 0-1-1zM8.5 5A1.5 1.5 0 0 1 11 6.5V7H8.5A1.5 1.5 0 0 1 8.5 5zm7 0A1.5 1.5 0 0 1 15.5 7H13v-.5A1.5 1.5 0 0 1 15.5 5zM3 12v8a1 1 0 0 0 1 1h7v-9H3zm10 9h7a1 1 0 0 0 1-1v-8h-8v9z" fill="currentColor"/></symbol>';
  function mount() {
    if (document.getElementById('dli-sprite') || !document.body) return;
    var d = document.createElement('div');
    d.id = 'dli-sprite'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = '<svg width="0" height="0" focusable="false"><defs>' + sym + '</defs></svg>';
    document.body.insertBefore(d, document.body.firstChild);
  }
  function icon(name, size, cls) {
    var s = size || 32;
    return '<svg class="dli' + (cls ? ' ' + cls : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#dli-' + name + '"/></svg>';
  }
  /* animated cart: transform/opacity only, paused while scrolling, off under reduced motion */
  function cart(size, cls) {
    var s = size || 24;
    return '<svg class="dlc' + (cls ? ' ' + cls : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<g class="dlc-lines" stroke="#9fd0f5" stroke-width="2.6" stroke-linecap="round"><path d="M1 22h6M0 30h7M3 38h5"/></g>' +
      '<g class="dlc-body"><path d="M10 10h7l3 5h40l-6 21H27z" fill="currentColor"/><path d="M10 10h7l9 31h30" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M32 20h21l-2.4 10H34.6z" fill="#9fd0f5"/>' +
      '<g class="dlc-w"><circle cx="29" cy="52" r="5.2" fill="currentColor"/><path d="M29 49v6" stroke="#9fd0f5" stroke-width="1.3"/><circle cx="29" cy="52" r="1.6" fill="#9fd0f5"/></g>' +
      '<g class="dlc-w"><circle cx="52" cy="52" r="5.2" fill="currentColor"/><path d="M52 49v6" stroke="#9fd0f5" stroke-width="1.3"/><circle cx="52" cy="52" r="1.6" fill="#9fd0f5"/></g></g></svg>';
  }
  window.DLIcons = { i: icon, cart: cart, TOOTH: TOOTH, SPARK: SPARK, mount: mount };
  mount();
  if (!document.getElementById('dli-sprite')) document.addEventListener('DOMContentLoaded', mount);
  function upgrade() {
    var hc = document.querySelector('#dl-mob-cart i.fa-cart-shopping, #dl-mob-cart i.fa-bag-shopping');
    if (hc) hc.outerHTML = cart(24);
    return !!document.querySelector('#dl-mob-cart .dlc');
  }
  if (!upgrade()) document.addEventListener('DOMContentLoaded', upgrade);
})();
