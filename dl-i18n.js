/* DentLeen AR/EN switch. Storefront + buying path. */
(function () {
  'use strict';
  var D = {
    /* header / nav / menu */
    'المنتجات': 'Products',
    'آراء الأطباء': 'Reviews',
    'تواصل معنا': 'Contact us',
    'دخول': 'Sign in',
    'حسابي': 'Account',
    'طلباتي': 'My orders',
    'السلة': 'Cart',
    'لوحة التحكم': 'Dashboard',
    'الرئيسية': 'Home',
    'العروض': 'Offers',
    'المفضلة': 'Wishlist',
    'الوضع الفاتح': 'Light mode',
    /* hero */
    'مستلزمات أسنان للعيادات والأطباء': 'Dental supplies for clinics & dentists',
    'DentLeen | دنت لين': 'DentLeen',
    'كل مستلزمات عيادة': 'All your dental clinic',
    'الأسنان في مكان واحد': 'supplies in one place',
    'حشو عصب، حشو تجميلي، كواشف تسوس، وقف نزيف وتبييض، بأسعار واضحة والطلب على واتساب في دقيقة.': 'Root filling, cosmetic filling, caries detectors, hemostatics and whitening, clear prices, order on WhatsApp in a minute.',
    'تصفح المنتجات': 'Browse products',
    'اطلب على واتساب': 'Order on WhatsApp',
    'سجّل حساب جديد وخد': 'Create a new account and get',
    'نقطة هدية': 'gift points',
    'منتج متاح': 'products available',
    'محافظة توصيل': 'governorates served',
    'رد سريع على طلبك': 'fast reply to your order',
    /* marquee */
    'حشو عصب': 'Root filling',
    'حشو تجميلي': 'Cosmetic filling',
    'كواشف تسوس': 'Caries detectors',
    'وقف نزيف': 'Hemostatics',
    'تبييض الأسنان': 'Teeth whitening',
    'مستلزمات عيادات': 'Clinic supplies',
    'توصيل لكل المحافظات': 'Nationwide delivery',
    /* features row */
    'مستلزمات طب الأسنان': 'Dental supplies',
    'دعم على واتساب': 'WhatsApp support',
    'أسعار للعيادات والجملة': 'Clinic & wholesale prices',
    /* catalog */
    'مستلزمات طب الأسنان الأساسية': 'Essential dental supplies',
    'اضغط على أي منتج لمعاينة التفاصيل الكاملة وفيديو المنتج وآراء الأطباء.': 'Tap any product for full details, product video and doctors\' reviews.',
    'القسم': 'Category',
    'كل الأقسام': 'All categories',
    'ابحث عن منتج... (مثال: SDF أو حشو عصب)': 'Search for a product... (e.g. SDF or etch)',
    'عرض التفاصيل والطلب': 'View details & order',
    'طلب': 'Order',
    'صفحة المنتج': 'Product page',
    'فيديو': 'Video',
    'الأكثر طلبًا': 'Best seller',
    'منتج جديد': 'New',
    'منتج عالي الجودة': 'Premium quality',
    'لا توجد نتائج مطابقة لبحثك': 'No results match your search',
    /* offers */
    'عروض': 'Offers',
    'كل العروض ←': 'All offers →',
    'اشتري الآن': 'Buy now',
    'ينتهي خلال': 'Ends in',
    'يوم': 'days',
    'ساعة': 'hrs',
    'دقيقة': 'min',
    'ثانية': 'sec',
    'أضف للسلة': 'Add to cart',
    'تمت الإضافة': 'Added',
    'تمت الإضافة للسلة': 'Added to cart',
    'خصم على': 'Discount on',
    /* product page */
    '→ رجوع للمتجر': '← Back to store',
    'الحجم': 'Size',
    'الكمية': 'Quantity',
    'أضف للمفضلة': 'Add to wishlist',
    'متأكد إنك عايز حجم الـ 4 مل؟': 'Are you sure you want the 4 ml size?',
    'متأكد إنك عايز تسجّل الخروج؟': 'Are you sure you want to log out?',
    'نعم': 'Yes',
    'لا': 'No',
    'فيديو المنتج': 'Product video',
    'تجارب وآراء الأطباء لهذا المنتج:': 'Doctors\' reviews for this product:',
    'تقييمات العملاء': 'Customer reviews',
    'لا تقييمات بعد': 'No reviews yet',
    'تواصل على الواتساب لطلب المنتج': 'Order this product on WhatsApp',
    'خيارات تواصل إضافية': 'More contact options',
    'ملء الشاشة': 'Fullscreen',
    'إغلاق': 'Close',
    /* cart / checkout */
    'بيانات الطلب': 'Order details',
    'إتمام الطلب': 'Checkout',
    'الاسم': 'Name',
    'رقم التليفون': 'Phone number',
    'المحافظة': 'Governorate',
    'اختار المحافظة': 'Choose governorate',
    'العنوان بالتفصيل': 'Full address',
    'ملاحظات (اختياري)': 'Notes (optional)',
    'كوبون خصم (اختياري)': 'Discount coupon (optional)',
    'كود الكوبون': 'Coupon code',
    'تم استلام طلبك': 'Order received',
    'رقم الطلب': 'Order number',
    'السلة فاضية': 'Your cart is empty',
    'السلة': 'Cart',
    'حذف': 'Delete',
    'رصيد النقاط:': 'Points balance:',
    'نقطة': 'points',
    'اسمك': 'Your name',
    'اكتب رأيك (اختياري)': 'Write your review (optional)',
    'إرسال التقييم': 'Submit review',
    'اكتب الاسم والتليفون والعنوان.': 'Enter name, phone and address.',
    'اختار المحافظة.': 'Choose a governorate.',
    'رقم التليفون غير صحيح.': 'Invalid phone number.',
    'تنبيه': 'Notice',
    'موافق': 'OK',
    'إلغاء': 'Cancel',
    'جاري تحميل البيانات...': 'Loading data...',
    /* reviews section */
    'آراء وتجارب الأطباء مع DentLeen': 'Doctors\' reviews of DentLeen',
    'شاركنا رأيك': 'Share your review',
    'جرّبت منتجاتنا؟ شاركنا رأيك': 'Tried our products? Tell us what you think',
    'تقييمك': 'Your rating',
    'رأيك': 'Your review',
    /* contact section */
    'تواصل معنا للطلب والاستفسار': 'Contact us for orders & questions'
  };
  var MAP = {};
  Object.keys(D).forEach(function (k) { MAP[norm(k)] = D[k]; });
  function norm(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
  function lang() { try { return localStorage.getItem('dl_lang') || 'ar'; } catch (e) { return 'ar'; } }
  function paintBtn() {
    var en = lang() === 'en';
    document.querySelectorAll('.dl-lang').forEach(function (b) { b.textContent = en ? 'ع' : 'EN'; b.setAttribute('aria-label', en ? 'العربية' : 'English'); });
  }
  function translate() {
    var en = lang() === 'en';
    document.documentElement.lang = en ? 'en' : 'ar';
    document.documentElement.dir = en ? 'ltr' : 'rtl';
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (n.__dlAr === undefined) {
        var t = norm(n.nodeValue);
        if (t && MAP[t]) n.__dlAr = n.nodeValue; else n.__dlAr = null;
      }
      if (n.__dlAr) n.nodeValue = en ? MAP[norm(n.__dlAr)] : n.__dlAr;
    }
    document.querySelectorAll('[placeholder]').forEach(function (el) {
      if (el.__dlArPh === undefined) {
        var p = norm(el.getAttribute('placeholder'));
        el.__dlArPh = (p && MAP[p]) ? el.getAttribute('placeholder') : null;
      }
      if (el.__dlArPh) el.setAttribute('placeholder', en ? MAP[norm(el.__dlArPh)] : el.__dlArPh);
    });
    paintBtn();
  }
  function setLang(l) {
    try { localStorage.setItem('dl_lang', l); } catch (e) {}
    translate();
  }
  function mount() {
    var mob = document.querySelector('.dl-mob');
    var nav = document.querySelector('header nav');
    function chip() {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dl-lang';
      b.addEventListener('click', function () { setLang(lang() === 'en' ? 'ar' : 'en'); });
      return b;
    }
    if (mob && !mob.querySelector('.dl-lang')) mob.insertBefore(chip(), mob.firstChild);
    if (nav && !nav.querySelector('.dl-lang')) nav.appendChild(chip());
    paintBtn();
    if (window.dlReorderHeader) window.dlReorderHeader();
  }
  var mo = null, queued = false;
  function watch() {
    if (mo || !window.MutationObserver) return;
    mo = new MutationObserver(function () {
      if (lang() !== 'en' || queued) return;
      queued = true;
      setTimeout(function () { queued = false; if (lang() === 'en') translate(); }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
  function boot() {
    mount();
    if (lang() === 'en') translate();
    watch();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(mount, 1500);
  window.DLLang = { set: setLang, lang: lang, apply: translate };
})();
