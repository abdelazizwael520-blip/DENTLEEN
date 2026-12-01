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
    '5 أيام': '5 days',
    'مستلزمات حشو العصب': 'Root canal',
    'والتجميلي': '& cosmetic filling supplies',
    'بأسعار العيادات والجملة': 'at clinic & wholesale prices',
    'الدفع عند الاستلام.': 'Cash on delivery.',
    'الدفع عند الاستلام · الشحن ٧٠ ج.م للقاهرة والجيزة والدلتا والإسكندرية ومدن القناة، و١٠٠ ج.م للصعيد وباقي المحافظات.': 'Cash on delivery · Shipping EGP 70 to Cairo, Giza, Delta, Alexandria & Canal cities, EGP 100 to Upper Egypt & other governorates.',
    'الدفع عند الاستلام. الشحن ٧٠ ج.م للقاهرة والجيزة والدلتا والإسكندرية ومدن القناة، و١٠٠ ج.م للصعيد وباقي المحافظات — بيتحسب مع الخصم تلقائيًا في الخطوة الجاية.': 'Cash on delivery. Shipping EGP 70 to Cairo, Giza, Delta, Alexandria & Canal cities, EGP 100 to Upper Egypt & other governorates — calculated with your discount at the next step.',
    'تغيير المظهر': 'Appearance',
    'الوضع الداكن': 'Dark mode',
    /* marquee */
    'حشو عصب': 'Root filling',
    'حشو تجميلي': 'Cosmetic filling',
    'كواشف تسوس': 'Caries detectors',
    'وقف نزيف': 'Hemostatics',
    'تبييض الأسنان': 'Teeth whitening',
    'مستلزمات عيادات': 'Clinic supplies',
    'توصيل لكل المحافظات': 'Nationwide delivery',
    'منتجات أصلية وموثّقة': 'Authentic, verified products',
    'كل طلب مُسلَّم = طابع ولاء': 'Every delivered order = a loyalty stamp',
    'اختار هديتك': 'Choose your gift',
    /* features row */
    'مستلزمات طب الأسنان': 'Dental supplies',
    'دعم على واتساب': 'WhatsApp support',
    'خصومات وعروض مستمرة': 'Ongoing discounts & offers',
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
    /* product descriptions */
    'باكدج DentLeen — Etch 5gm + EDTA 5gm + MTA 0.25gm + Resin Sealer 4gm + Caries Detector 1ml. كل اللي تحتاجه لتجربة منتجات DentLeen بسعر واحد.': 'DentLeen Package — Etch 5gm + EDTA 5gm + MTA 0.25gm + Resin Sealer 4gm + Caries Detector 1ml. Everything you need to try DentLeen products at one price.',
    'Silver Diamine Fluoride 1ml — لإيقاف التسوس المباشر وتعقيم قنوات الجذور بفاعلية.': 'Silver Diamine Fluoride 1ml — direct caries arrest and effective root canal disinfection.',
    'Silver Diamine Fluoride 4ml — عبوة اقتصادية كبيرة موفرة للعيادات.': 'Silver Diamine Fluoride 4ml — large economical size that saves clinics money.',
    'كاشف التسوس جل أزرق — يميّز الأنسجة المصابة بدقة متناهية للحفاظ على حيوية السن.': 'Blue caries detector gel — precisely identifies infected tissue to preserve tooth vitality.',
    'كاشف التسوس جيل أحمر — سهل الاستخدام والتطبيق ويُزال بالغسيل المائي السريع.': 'Red caries detector gel — easy to apply and rinses off quickly with water.',
    'MTA Putty (Mineral Trioxide Aggregate) بقوام الباتي الجاهز — لعلاج قنوات الجذور، التغطية المباشرة للب (Pulp Capping) وإصلاح الانثقاب. سهولة في التطبيق دون خلط.': 'MTA Putty (Mineral Trioxide Aggregate) in ready putty form — for root canal treatment, direct pulp capping and perforation repair. Easy application, no mixing.',
    'حمض الفوسفوريك 37% — لحفر وتجهيز سطح المينا والعاج قبل وضع الراتنج والكومبوزيت.': '37% phosphoric acid — etches and prepares enamel and dentin surfaces before resin and composite.',
    'EDTA Gel 5g — لتوسيع وتليين جدران قنوات الجذور والتخلص من طبقة Smear Layer.': 'EDTA Gel 5g — widens and softens root canal walls and removes the smear layer.',
    'حمض الهيدروفلوريك المخصص لحفر وتجهيز تركيبة الخزف والسيراميك قبل اللصق.': 'Hydrofluoric acid gel for etching and preparing porcelain and ceramic restorations before bonding.',
    'D-Seal Resin Sealer 20g — سيلر حشو عصب راتنجي اقتصادي بأعلى درجات الالتصاق.': 'D-Seal Resin Sealer 20g — economical resin root canal sealer with top-tier adhesion.',
    'D-Seal Manual Mix 4g — عبوة خلط يدوي صغيرة مناسبة للاستخدام الفردي والتجربة.': 'D-Seal Manual Mix 4g — small manual-mix pack, ideal for single use and trials.',
    'D-Seal Automix 12g — خلط أوتوماتيكي ذكي يمنع الفقاعات ويضمن أدق نسبة خلط.': 'D-Seal Automix 12g — smart automatic mixing that prevents bubbles and guarantees the exact ratio.',
    'سائل وقف النزيف Hemostop — للتحكم الفوري والسريع في نزيف اللثة أثناء الجلسات.': 'Hemostop hemostatic liquid — instant control of gingival bleeding during sessions.',
    'جيل وقف النزيف Hemostop — تطبيق موجه ومضبوط في المناطق الضيقة جداً.': 'Hemostop hemostatic gel — precise, controlled application in very tight areas.',
    'Spotaway — لإزالة البقع المستعصية وتبييض سطح الأسنان موضعياً.': 'Spotaway — removes stubborn stains and whitens tooth surfaces locally.',
    /* governorates */
    'القاهرة': 'Cairo', 'الجيزة': 'Giza', 'الإسكندرية': 'Alexandria', 'الدقهلية': 'Dakahlia', 'البحر الأحمر': 'Red Sea', 'البحيرة': 'Beheira', 'الفيوم': 'Fayoum', 'الغربية': 'Gharbia', 'الإسماعيلية': 'Ismailia', 'المنوفية': 'Monufia', 'المنيا': 'Minya', 'القليوبية': 'Qalyubia', 'الوادي الجديد': 'New Valley', 'السويس': 'Suez', 'أسوان': 'Aswan', 'الأقصر': 'Luxor', 'أسيوط': 'Asyut', 'بني سويف': 'Beni Suef', 'بورسعيد': 'Port Said', 'دمياط': 'Damietta', 'الشرقية': 'Sharqia', 'جنوب سيناء': 'South Sinai', 'كفر الشيخ': 'Kafr El Sheikh', 'مطروح': 'Matrouh', 'قنا': 'Qena', 'شمال سيناء': 'North Sinai', 'سوهاج': 'Sohag',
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
    /* contact page */
    'عندك سؤال عن منتج أو محتاج مساعدة في طلبك؟ ابعتلنا على واتساب. لو بتسأل عن طلب، اكتب رقمه علشان نقدر نساعدك.': 'Got a question about a product or need help with an order? Message us on WhatsApp. If you are asking about an order, include its number so we can help you.',
    'تواصل على واتساب': 'Chat on WhatsApp',
    'ما تبعتش كلمة السر أو كود التحقق. التوصيل خلال ٥ أيام. مواعيد الرد بتختلف حسب توفر فريق المتجر.': 'Never send your password or verification code. Delivery within 5 days. Reply times vary with store team availability.',
    '← رجوع للمنتجات': 'Back to products',
    /* dental-supplies page + shared product names */
    'مستلزمات عيادة الأسنان في مصر': 'Dental clinic supplies in Egypt',
    'الدليل ده بيساعدك تتصفح كتالوج DentLeen حسب أسماء المنتجات. افتح صفحة المنتج علشان تشوف السعر الحالي بالجنيه المصري، وبعدها اختار الكمية من صفحة الطلب.': 'This guide helps you browse the DentLeen catalog by product name. Open a product page to see the current price in Egyptian pounds, then choose the quantity on the order page.',
    'SDF وكاشف التسوس': 'SDF & caries detectors',
    'Caries Detector Dye - أزرق': 'Caries Detector Dye - Blue',
    'Caries Detector Dye - أحمر جيل': 'Caries Detector Dye - Red Gel',
    'MTA ومواد حشو وعزل': 'MTA, filling & sealing materials',
    'D-Seal 12 gm اوتوميكس': 'D-Seal 12 gm Automix',
    'مستلزمات تجهيز عيادة الأسنان': 'Dental clinic setup supplies',
    'Hemostatic سائل': 'Hemostatic Liquid',
    'باكدج DentLeen': 'DentLeen Package',
    'قبل الطلب': 'Before ordering',
    'راجع اسم المنتج وحجم العبوة والكمية المطلوبة. للاستفسار عن المواصفات أو التوفر، تواصل مع المتجر. اختيار المادة وطريقة استخدامها يكون بمعرفة طبيب الأسنان وطبقًا لتعليمات الشركة المصنّعة، مش اعتمادًا على صفحة بيع.': 'Check the product name, pack size and quantity you need. For specs or availability, contact the store. Material choice and usage are up to the dentist and the manufacturer instructions, not a sales page.',
    'التوصيل لكل محافظات مصر خلال ٥ أيام. الشحن بيتحسب قبل تأكيد الطلب.': 'Delivery to all Egyptian governorates within 5 days. Shipping is calculated before order confirmation.',
    'تواصل مع DentLeen': 'Contact DentLeen',
    'الرئيسية والمنتجات': 'Home & products',
    'جاري تحميل السعر الحالي...': 'Loading current price...',
    'السعر بالجنيه المصري. أكبر خصم واحد متاح بيتحسب عند إتمام الطلب، بدون جمع الخصومات.': 'Price in Egyptian pounds. The single biggest discount applies at checkout; discounts do not stack.',
    'اختار الكمية وأضف للسلة': 'Choose quantity & add to cart',
    'التوصيل خلال ٥ أيام لكل محافظات مصر.': 'Delivery within 5 days to all governorates of Egypt.',
    'الشحن ٧٠ ج.م للقاهرة والجيزة والقليوبية والدلتا والإسكندرية ومدن القناة، و١٠٠ ج.م للصعيد وباقي المحافظات. التكلفة النهائية بتظهر قبل تأكيد الطلب.': 'Shipping is EGP 70 for Cairo, Giza, Qalyubia, the Delta, Alexandria and the Canal cities, and EGP 100 for Upper Egypt and the other governorates. The final cost appears before order confirmation.',
    'استفسر عن المنتج': 'Ask about this product',
    'فعّل JavaScript لعرض السعر الحالي، أو افتح صفحة الطلب للاستفسار.': 'Enable JavaScript to see the current price, or open the order page to ask.',
    'منتجات DentLeen': 'DentLeen products',
    'كل المنتجات': 'All products',
    'غير متاح حاليًا': 'Currently unavailable',
    'نفدت الكمية حاليًا': 'Out of stock',
    'اسألنا عن توفر الكمية المطلوبة': 'Ask us about availability',
    'متاح للطلب': 'Available to order',
    'افتح تفاصيل المنتج واستفسر عن توفره': 'Open the product details and ask about availability',
    'تعذر تحميل السعر الحالي': 'Could not load the current price',
    'السعر المعروض استرشادي. تواصل معنا لتأكيد السعر والتوفر.': 'Indicative price shown. Contact us to confirm price and availability.',
    'افتح صفحة الطلب أو تواصل معنا لتأكيد السعر والتوفر.': 'Open the order page or contact us to confirm price and availability.',
    'SDF بتركيز 38% (فلوريد الفضة ثنائي الأمين) سائل موضعي بيستخدم للوقاية من تسوس الأسنان ووقف تطور التسوس الموجود. الفضة فيه ليها تأثير مضاد للميكروبات، والفلوريد بيساعد على إعادة تمعدن السن. العبوة 1 مل.': 'SDF 38% (silver diamine fluoride) is a topical liquid used to prevent dental caries and arrest existing decay. Its silver has an antimicrobial effect and its fluoride helps remineralise the tooth. 1 ml bottle.',
    'تطبيق غير جراحي وغير مؤلم، وبسيط في التنفيذ.': 'Non-invasive, painless and simple to apply.',
    'بعد تنظيف سطح السن وتجفيفه، بيتحط بكمية صغيرة على المنطقة المصابة بالميكروبرش.': 'After cleaning and drying the tooth surface, a small amount is applied to the affected area with a microbrush.',
    'بيسيب على السن من دقيقة لـ 3 دقايق، وبعدها بيتعمل متابعة للمنطقة اللي اتعالجت.': 'Leave it on the tooth for 1-3 minutes, then follow up on the treated area.',
    'المعلومات دي من نشرة منتج DentLeen.': 'This information comes from the DentLeen product sheet.',
    'SDF بتركيز 38% (فلوريد الفضة ثنائي الأمين) سائل موضعي بيستخدم للوقاية من تسوس الأسنان ووقف تطور التسوس الموجود. الفضة فيه ليها تأثير مضاد للميكروبات، والفلوريد بيساعد على إعادة تمعدن السن. العبوة 4 مل.': 'SDF 38% (silver diamine fluoride) is a topical liquid used to prevent dental caries and arrest existing decay. Its silver has an antimicrobial effect and its fluoride helps remineralise the tooth. 4 ml bottle.',
    'Caries Detector Dye باللون الأزرق، عبوة 4 مل: صبغة تشخيصية بتوضح مناطق التسوس، فبتخلي إزالة العاج المصاب أدق والحفاظ على الأنسجة السليمة أسهل.': 'Caries Detector Dye in blue, 4 ml: a diagnostic dye that highlights areas of decay, so infected dentine is removed more precisely and healthy tissue is easier to preserve.',
    'بتفرّق بين العاج المصاب والعاج السليم.': 'Distinguishes infected dentine from healthy dentine.',
    'بتساعد في تحديد خطة العلاج وإزالة التسوس بشكل أشمل.': 'Helps with treatment planning and more complete caries removal.',
    'بتسهّل شرح الحالة للمريض.': 'Makes it easier to explain the case to the patient.',
    'الطريقة: كمية صغيرة بالميكروبرش على المنطقة المشتبه فيها، تتساب 30–50 ثانية، تتشطف بالماء، والعاج المصاب بيبان مصبوغ.': 'How to use: a small amount on the suspected area with a microbrush, leave for 30-50 seconds, rinse with water; infected dentine shows up stained.',
    'Caries Detector Dye باللون الأحمر في صورة جيل، من DentLeen، بيتستخدم لتحديد مناطق التسوس قبل إزالتها.': 'Caries Detector Dye in red gel form from DentLeen, used to identify areas of decay before removal.',
    'MTA Putty (Mineral Trioxide Aggregate) من DentLeen، بقوام الباتي الجاهز. العبوة 0.25 جم.': 'MTA Putty (mineral trioxide aggregate) from DentLeen, in a ready putty consistency. 0.25 g.',
    'MTA بودرة (Mineral Trioxide Aggregate) من DentLeen، عبوة 0.25 جم.': 'MTA powder (mineral trioxide aggregate) from DentLeen, 0.25 g.',
    'ومن الخصائص المذكورة في النشرة: توافق حيوي مع الأنسجة، إغلاق بيقلل التسريب، ظهور واضح في الأشعة، وتأثير مضاد للبكتيريا.': 'Properties listed on the sheet: biocompatibility with tissues, a seal that limits microleakage, clear visibility on X-rays, and an antibacterial effect.',
    'دي الاستخدامات المعروفة لمادة MTA بشكل عام.': 'These are the established uses of MTA as a material.',
    'تغطية اللب (Pulp Capping)': 'Pulp capping',
    'Apexification': 'Apexification',
    'إصلاح ثقوب الجذور (Perforation Repair)': 'Perforation repair',
    'حشو نهاية الجذر (Root-End Filling)': 'Root-end filling',
    'Etch من DentLeen: جل حامض فوسفوريك 37% لتخشين المينا والعاج قبل خطوات اللصق. العبوة 5 جم.': 'DentLeen Etch: 37% phosphoric acid gel for etching enamel and dentine before bonding. 5 g.',
    'بيستخدم في الحشوات الكومبوزيت، السيلانت، وتثبيت تقويم الأسنان.': 'Used for composite restorations, sealants and orthodontic brackets.',
    'قوامه مناسب للتطبيق المتحكم فيه.': 'Viscosity suited to controlled application.',
    'سهل الشطف وملوّن لسهولة الرؤية أثناء التطبيق.': 'Easy to rinse and brightly coloured for visibility during application.',
    'EDTA جيل 17% من DentLeen لتنظيف قنوات الجذور.': 'DentLeen 17% EDTA gel for root canal cleaning.',
    'بيشيل الـ Smear Layer من القناة فبيساعد على تنظيف وتطهير أشمل.': 'Removes the smear layer from the canal, supporting more thorough cleaning and disinfection.',
    'بيلطّف العاج فبيسهّل اشتغال الأدوات.': 'Softens dentine for easier instrumentation.',
    'بيحسّن التصاق السيلر ومواد الحشو.': 'Improves adhesion of sealers and obturation materials.',
    'جل تخشين البورسلين من DentLeen بحامض هيدروفلوريك 9.6%، لتخشين أسطح السيراميك قبل اللصق.': 'DentLeen porcelain etching gel with 9.6% hydrofluoric acid, for etching ceramic surfaces before bonding.',
    'بيستخدم في الفينير، التيجان، الجسور، والإنلي والأونلي.': 'Used for veneers, crowns, bridges, inlays and onlays.',
    'قوام الجل بيساعد على تطبيق متحكم فيه.': 'Gel consistency for controlled placement.',
    'نتيجة تخشين موحدة على السطح.': 'Uniform etch across the surface.',
    'D-Seal سيلر قنوات جذور أساسه راتنج (Resin Based Root Canal Sealer) من DentLeen، بيتكوّن من عجينة أساس (Base) وكatalyst بيتخلطوا قبل الاستخدام.': 'D-Seal is a resin-based root canal sealer from DentLeen, supplied as a base paste and a catalyst that are mixed before use.',
    'العبوة 4 جم: سرنجة Base 2 جم وسرنجة Catalyst 2 جم.': 'The 4 g pack: one 2 g Base syringe and one 2 g Catalyst syringe.',
    'إغلاق بيقلل التسريب ويدعم نجاح علاج العصب على المدى الطويل.': 'A seal that limits microleakage and supports long-term success of root canal treatment.',
    'وقت شغل ووقت تصلب مناسبين للاستخدام في العيادة.': 'Working and setting times suited to clinical use.',
    'توافق حيوي مع الأنسجة المحيطة.': 'Biocompatible with the surrounding tissues.',
    'ظهور واضح في الأشعة.': 'Clear visibility on radiographs.',
    'بينساب في القنوات الضيقة والجانبية.': 'Flows into narrow and lateral canals.',
    'D-Seal سيلر قنوات جذور أساسه راتنج (Resin Based Root Canal Sealer) من DentLeen، بنظام أوتوميكس.': 'D-Seal is a resin-based root canal sealer from DentLeen, in an automix system.',
    'Bleed-off محلول هيوموستاتيك سائل من DentLeen للسيطرة على نزيف اللثة، عبوة 15 مل بقطّارة.': 'Bleed-off is a liquid haemostatic solution from DentLeen for gingival bleeding control, 15 ml dropper bottle.',
    'بيستخدم في نزيف اللثة، إجراءات التيجان والجسور، والتعامل مع الأنسجة الرخوة.': 'Used for gingival bleeding, crown and bridge procedures and soft tissue management.',
    'الطريقة: نقطة أو نقطتين على مكان النزيف بميكروبرش أو قطن، انتظار 30–60 ثانية، شطف بالماء، والتكرار لو محتاج.': 'How to use: 1-2 drops on the bleeding area with a microbrush or cotton pellet, wait 30-60 seconds, rinse with water, repeat if needed.',
    'SpotAway كيت إزالة تصبغات الأسنان في زيارة واحدة، وبخطوتين.': 'SpotAway is a two-step kit for removing tooth stains in a single visit.',
    'الخطوة 1 – Etching: محلول منخفض الأس الهيدروجيني بيفتح المسام الدقيقة في المينا، بيتساب دقيقتين، ويتشطف بالماء.': 'Step 1 - Etching: a low-pH solution opens enamel microporosities, left for 2 minutes then rinsed off.',
    'الخطوة 2 – Neutralizing Gel: جل معادل بيرجّع أس هيدروجيني المينا لـ 7.0–7.5 في 30–60 ثانية، وبيقلل احتمال الحساسية.': 'Step 2 - Neutralizing Gel: restores enamel pH to 7.0-7.5 in 30-60 seconds and reduces the chance of sensitivity.',
    'للاستخدام المهني فقط، ومع استخدام Rubber Dam أو حاجز لثوي.': 'For professional dental use only, with a rubber dam or gingival barrier.',
    'من اللي مذكور في النشرة: تدخل بسيط بيحافظ على المينا، ونتيجة مرئية فورية.': 'Per the sheet: minimally invasive, preserves enamel, immediate visual results.',
    'باكدج DentLeen من كتالوج DentLeen.': 'DentLeen Package from the DentLeen catalog.',
    'Hemostatic Gel من كتالوج DentLeen.': 'Hemostatic Gel from the DentLeen catalog.',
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
