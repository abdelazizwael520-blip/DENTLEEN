/* Screen history. No checkout/auth actions are replayed by Back or Forward. */
(function(){
'use strict';
var screens=new Map(),current=null,applying=false,serial=0,filterTimer,filterEditing=false,lastY=0;
addEventListener('scroll',function(){if(!applying)lastY=window.scrollY;},{passive:true});
function restoreScroll(s){var n=0;(function tick(){try{window.scrollTo({top:s.y,behavior:'instant'});}catch(e){window.scrollTo(0,s.y);}if(n===0){var ox=$('dl-offers-x'),rg=document.querySelector('#feedback-section .grid');if(ox&&s.offersX)ox.scrollLeft=s.offersX;if(rg&&s.revX)rg.scrollLeft=s.revX;}if(Math.abs(window.scrollY-s.y)>2&&n++<5){setTimeout(tick,90);}})();}
var $=function(id){return document.getElementById(id)};
function values(root){var out={};if(root)root.querySelectorAll('input[id],select[id],textarea[id]').forEach(function(e){if(e.type!=='password'&&!/otp|pw|code/i.test(e.id))out[e.id]={value:e.value,checked:e.checked};});return out;}
function snapshot(){var ox=$('dl-offers-x'),rg=document.querySelector('#feedback-section .grid');return {y:window.scrollY||lastY,offersX:ox?ox.scrollLeft:0,revX:rg?rg.scrollLeft:0,productY:$('product-full-view').scrollTop,cartY:$('dl-cart-body')?$('dl-cart-body').scrollTop:0,accY:$('dl-acc-body')?$('dl-acc-body').scrollTop:0,forms:values(document),search:$('product-search').value,category:$('product-category').value};}
function hpush(st,t,u){try{history.pushState(st,t,u);}catch(e){}}
function hreplace(st,t,u){try{history.replaceState(st,t,u);}catch(e){}}
function hback(){try{history.back();}catch(e){}}
function save(){if(current&&screens.has(current))screens.get(current).snap=snapshot();}
function url(){return location.pathname+location.search;}
function checkpoint(){if(applying)return;save();}
function enter(key,render,options){if(applying)return;options=options||{};if(current&&screens.get(current).key===key)return;save();var id='dl'+Date.now()+'-'+(++serial);var old=screens.get(current);var layers=old?Object.assign({},old.layers):{};if(options.layer){if(options.layer==='product'){delete layers.panel;delete layers.modal;}layers[options.layer]=render;}else{layers.panel=render;delete layers.modal;}var rec={key:key,layers:layers,snap:null};screens.set(id,rec);current=id;hpush({dl:id},'',options.hash||location.href);filterEditing=false;}
function restore(id){var rec=screens.get(id);if(!rec)return;try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}catch(e){}applying=true;current=id;document.querySelectorAll('.dl-ov.open,.modal-overlay.open').forEach(function(e){e.classList.remove('open')});$('product-full-view').classList.remove('active');$('fp-video').pause();var s=rec.snap;if(s){var same=$('product-search').value===s.search&&$('product-category').value===s.category&&document.querySelector('#products-grid .product-card');$('product-search').value=s.search;$('product-category').value=s.category;if(!same)window.renderProducts(s.search);}['product','panel','modal'].forEach(function(k){if(rec.layers[k])rec.layers[k]();});if(s){Object.keys(s.forms).forEach(function(k){var e=$(k);if(e&&e.type!=='password'&&!/otp|pw|code/i.test(k)){e.value=s.forms[k].value;e.checked=s.forms[k].checked;}});if($('o-gov'))$('o-gov').dispatchEvent(new Event('change'));}
requestAnimationFrame(function(){if(s){restoreScroll(s);$('product-full-view').scrollTop=s.productY;if($('dl-cart-body'))$('dl-cart-body').scrollTop=s.cartY;if($('dl-acc-body'))$('dl-acc-body').scrollTop=s.accY;}lock();applying=false;});}
function back(){if(!applying&&current&&screens.get(current).key!=='catalog'){save();hback();return true;}return false;}
function lock(){var open=document.querySelector('.dl-ov.open,.modal-overlay.open,#product-full-view.active');document.body.style.overflow=open?'hidden':'';}
window.DLNav={enter:enter,save:checkpoint,back:back,isApplying:function(){return applying;},lock:lock};
var rawOpen=window.openProductPage,rawMain=window.showMainView,rawImage=window.openImageModal,rawImageClose=window.closeImageModal,rawAlert=window.showCustomAlert,rawAlertClose=window.closeCustomAlert;
function dlFillCheap(id){var realId=id==='p2'?'p1':id;var list=typeof PRODUCTS_DATA!=='undefined'?PRODUCTS_DATA:(window.DL_PRODUCTS_FB||[]);var p=list.find(function(x){return x.id===realId});if(!p)return false;$('fp-title').textContent=p.name;$('fp-price').textContent=Number(p.price).toLocaleString('ar-EG')+' ج.م';$('fp-desc').textContent=p.desc;var im=$('fp-image');im.removeAttribute('srcset');var fs=$('fp-imgsrc');if(fs)fs.removeAttribute('srcset');im.src=(window.__dlDecoded&&window.__dlDecoded[realId])||p.img;im.alt=p.name;return true;}

window.openProductPage=function(id){try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}catch(e){}
if(!matchMedia('(max-width:767px),(hover:none)').matches){enter('product:'+id,function(){if(typeof rawOpen==='function')rawOpen(id);},{layer:'product',hash:'#product-'+id});if(!dlFillCheap(id)&&typeof rawOpen!=='function'){if(typeof rawAlert==='function')rawAlert('تعذر تحميل بيانات المنتج','حدث خطأ في التحميل. حدّث الصفحة وحاول مرة أخرى.');return;}$('product-full-view').classList.add('active');if(typeof rawOpen==='function')rawOpen(id);lock();return;}
var view=$('product-full-view'),token=window.__dlOpenToken=(window.__dlOpenToken||0)+1;
enter('product:'+id,function(){rawOpen(id)},{layer:'product',hash:'#product-'+id});
// Populate only the cheap first-paint fields; video/reviews are not on the tap path.
if(!dlFillCheap(id)&&typeof rawOpen!=='function'){if(typeof rawAlert==='function')rawAlert('تعذر تحميل بيانات المنتج','حدث خطأ في التحميل. حدّث الصفحة وحاول مرة أخرى.');return;}
view.classList.add('active');view.scrollTop=0;lock();
requestAnimationFrame(function(){requestAnimationFrame(function(){if(token===window.__dlOpenToken&&view.classList.contains('active')&&typeof rawOpen==='function')rawOpen(id);});});
};
window.showMainView=function(){if(!back()){rawMain();lock();}};
window.openImageModal=function(src){enter('image:'+src,function(){rawImage(src)},{layer:'modal'});rawImage(src);lock();};
window.closeImageModal=function(){if(!back()){rawImageClose();lock();}};
window.showCustomAlert=function(a,b){enter('alert:'+a,function(){rawAlert(a,b)},{layer:'modal'});rawAlert(a,b);lock();};
window.closeCustomAlert=function(){if(!back()){rawAlertClose();lock();}};
addEventListener('popstate',function(e){save();if(e.state&&screens.has(e.state.dl))restore(e.state.dl);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.querySelector('.dl-ov.open,.modal-overlay.open,#product-full-view.active')){e.preventDefault();back();}});
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="/products/"]');if(a)save();},true);
function catalogChange(){if(applying)return;clearTimeout(filterTimer);filterTimer=setTimeout(function(){var rec=screens.get(current);if(!rec||Object.keys(rec.layers).length)return;var snap=snapshot();if(!filterEditing){var id='dl'+Date.now()+'-'+(++serial);screens.set(id,{key:'catalog',layers:{},snap:snap});current=id;hpush({dl:id},'',url()+'#products');filterEditing=true;}else rec.snap=snap;},300);}
$('product-search').addEventListener('focus',function(){if(!filterEditing)save();});$('product-category').addEventListener('focus',function(){if(!filterEditing)save();});
$('product-search').addEventListener('input',catalogChange);$('product-category').addEventListener('change',catalogChange);
// Establish an in-site parent before opening a direct product fragment.
var initialHash=location.hash;current='dl-root-'+Date.now();screens.set(current,{key:'catalog',layers:{},snap:snapshot()});hreplace({dl:current},'',/^#product-/.test(initialHash)?url():location.href);if(/^#product-/.test(initialHash))window.__dlInitialProduct=initialHash.slice(9);
addEventListener('hashchange',function(){var m=location.hash.match(/^#product-(p[0-9]+)$/);if(m&&(!screens.get(current)||screens.get(current).key!=='product:'+m[1]))window.openProductPage(m[1]);});
try{history.scrollRestoration='manual';}catch(e){}
['dl-cart','dl-acc','image-modal','message-modal','product-full-view'].forEach(function(id){var e=$(id);if(e)new MutationObserver(lock).observe(e,{attributes:true,attributeFilter:['class']});});
})();
