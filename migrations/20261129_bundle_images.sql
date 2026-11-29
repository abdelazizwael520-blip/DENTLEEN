-- صور العروض المجمعة: عمود image_url في dl_bundles
-- يُرفع من لوحة التحكم (قسم الكوبونات والعروض) ويظهر على كارت العرض في الموقع.
alter table public.dl_bundles add column if not exists image_url text;

-- لو دالة dl_offers بترجع أعمدة محددة بالاسم بدل select *، لازم تضيف image_url لقائمتها.
-- التحقق: select pg_get_functiondef('public.dl_offers()'::regprocedure);
