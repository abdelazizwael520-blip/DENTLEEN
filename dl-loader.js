/* Fast logo loader for page opens. Presentation only. */
(function () {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var el = document.createElement('div');
    el.id = 'dl-load'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<img class="dl-load-d" src="/images/logo-white.png" alt=""><img class="dl-load-l" src="/logo.jpg" alt=""><i></i>';
    (document.body || document.documentElement).appendChild(el);
    var t0 = Date.now(), done = false, MIN = 240;
    function hide() {
      if (done) return; done = true;
      var wait = Math.max(0, MIN - (Date.now() - t0));
      setTimeout(function () {
        el.classList.add('out');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 360);
      }, wait);
    }
    if (document.readyState === 'complete') hide();
    else {
      window.addEventListener('load', hide, { once: true });
      setTimeout(hide, 1600);
    }
  } catch (e) {}
})();
