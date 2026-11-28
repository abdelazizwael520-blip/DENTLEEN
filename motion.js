/* DentLeen interface motion. No authentication or order API changes. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobile = window.matchMedia('(max-width:767px)').matches;
  function motion(el, frames, options) { if (el && !reduced.matches && !mobile && el.animate) return el.animate(frames, options); }
  var style = document.createElement('style');
  style.textContent = '.dl-search-toggle{scroll-margin-top:160px;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid #4d93d0;border-radius:16px;background:#0f2a42;color:#dcecf9;padding:12px 18px;font-weight:800;margin-bottom:10px}.dl-search-box{overflow:hidden;max-height:90px;opacity:1;transition:max-height .3s,opacity .25s,transform .3s}.dl-search-box.closed{max-height:0;opacity:0;transform:translateY(-8px);pointer-events:none}.dl-otp-progress{display:flex;justify-content:center;gap:7px;margin:12px 0;direction:ltr}.dl-otp-progress span{width:12px;height:12px;border-radius:50%;border:1px solid #7bb4e4;background:transparent;transition:background .18s,transform .18s}.dl-otp-progress span.on{background:#7bb4e4;transform:scale(1.15)}@media(prefers-reduced-motion:reduce){.dl-search-box,.dl-otp-progress span{transition:none!important}}';
  document.head.appendChild(style);
  function bagIcons() { document.querySelectorAll('#dl-fab .fa-cart-shopping,#dl-mob-cart .fa-cart-shopping,#dl-nav-cart .fa-cart-shopping').forEach(function (i) {i.classList.remove('fa-cart-shopping');i.classList.add('fa-bag-shopping');}); }
  bagIcons();
  var input = document.getElementById('product-search');
  if (input) {
    var box = input.parentElement; box.id = 'dl-search-box'; box.classList.add('dl-search-box', 'closed');
    var toggle = document.createElement('button'); toggle.type='button'; toggle.id='dl-search-toggle';toggle.className='dl-search-toggle';toggle.setAttribute('aria-controls',box.id);toggle.setAttribute('aria-expanded','false');toggle.innerHTML='<i class="fas fa-magnifying-glass" aria-hidden="true"></i> ابحث عن منتج';
    box.parentElement.insertBefore(toggle,box);
    toggle.onclick=function(){var open=box.classList.toggle('closed')===false;toggle.setAttribute('aria-expanded',String(open));if(open)input.focus();};
    input.addEventListener('keydown',function(e){if(e.key==='Escape'){box.classList.add('closed');toggle.setAttribute('aria-expanded','false');toggle.focus();}});
  }
  // Decode only visible/nearby catalog photos ahead of a product tap.
  window.__dlDecoded=Object.create(null);var pending=new Set(),decodeQueue=[],decodeTimer,decodeBusy=false;
  function nextDecode(){if(decodeBusy||!decodeQueue.length)return;decodeBusy=true;var job=decodeQueue.shift(),im=new Image();im.decoding='async';im.src=job.src;im.decode().then(function(){window.__dlDecoded[job.id]=job.src;}).catch(function(){}).finally(function(){decodeBusy=false;if(decodeQueue.length)decodeTimer=setTimeout(nextDecode,120);});}
  function scheduleDecode(){clearTimeout(decodeTimer);decodeTimer=setTimeout(function(){if(window.requestIdleCallback)requestIdleCallback(nextDecode,{timeout:1000});else nextDecode();},200);}
  var decodeCards=new IntersectionObserver(function(entries){entries.forEach(function(x){if(!x.isIntersecting)return;var card=x.target,m=(card.getAttribute('onclick')||'').match(/openProductPage\('([^']+)'/);if(!m||pending.has(m[1]))return;pending.add(m[1]);var p=typeof PRODUCTS_DATA!=='undefined'&&PRODUCTS_DATA.find(function(p){return p.id===m[1]});if(!p)return;decodeQueue.push({id:p.id,src:/^images\/[a-z0-9-]+\.jpg$/.test(p.img)?p.img.slice(0,-4)+'-640.webp':p.img});});scheduleDecode();},{rootMargin:'50px'});
  function observeCards(){document.querySelectorAll('.product-card').forEach(function(e){decodeCards.observe(e);});}observeCards();var grid=document.getElementById('products-grid');if(grid)new MutationObserver(observeCards).observe(grid,{childList:true});
  window.addEventListener('scroll',scheduleDecode,{passive:true});
  var sourceRect=null;
  document.addEventListener('click',function(e){if(mobile||reduced.matches)return;var card=e.target.closest('.product-card');if(card&&!e.target.closest('button'))sourceRect=card.getBoundingClientRect();},true);
  var detail=document.getElementById('product-full-view');
  if(detail)new MutationObserver(function(){if(detail.classList.contains('active')&&sourceRect){var r=sourceRect;sourceRect=null;detail.style.transformOrigin=(r.left+r.width/2)+'px '+(r.top+r.height/2)+'px';motion(detail,[{opacity:.4,transform:'scale(.84)'},{opacity:1,transform:'scale(1)'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});}}).observe(detail,{attributes:true,attributeFilter:['class']});
  var reveal=new IntersectionObserver(function(entries){entries.forEach(function(x){if(!x.isIntersecting)return;reveal.unobserve(x.target);motion(x.target,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,easing:'ease-out'});});},{threshold:.08});
  document.querySelectorAll('#main-view section>div>h2,#main-view section .text-center.mb-12,#contact-us .container,.dl-stats').forEach(function(el){reveal.observe(el);});
  var account=document.getElementById('dl-acc-body');
  function enhanceOtp(){
    var otp=document.getElementById('a-otp'); if(!otp||otp.dataset.motionReady)return;otp.dataset.motionReady='1';
    var row=document.createElement('div');row.className='dl-otp-progress';row.setAttribute('aria-hidden','true');
    for(var i=0;i<8;i++)row.appendChild(document.createElement('span'));
    otp.parentElement.insertBefore(row,otp);motion(otp.closest('.dl-panel'),[{opacity:.5,transform:'translateY(14px) scale(.97)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
    otp.addEventListener('input',function(){var n=otp.value.replace(/\D/g,'').length;Array.prototype.forEach.call(row.children,function(dot,i){dot.classList.toggle('on',i<n);});});
    var er=document.getElementById('a-err');if(er)new MutationObserver(function(){if(er.textContent&&getComputedStyle(er).color!=='rgb(94, 234, 212)')motion(otp,[{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],{duration:260});}).observe(er,{childList:true,subtree:true,characterData:true});
  }
  if(account)new MutationObserver(enhanceOtp).observe(account,{childList:true});
  enhanceOtp();
})();
