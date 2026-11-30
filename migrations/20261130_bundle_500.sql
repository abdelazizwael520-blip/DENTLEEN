-- DentLeen: exclusive bundle D-Seal 20 gm + MTA 0.25 gm + 3 x Etch 5 gm = 500 EGP (requested by the store owner). Safe to re-run.
insert into public.dl_bundles(title,description,items,price,enabled,image_url)
select 'عرض حصري: D-Seal 20gm + MTA + 3 سرنجات Etch','عرض حصري ولفترة محدودة، الكمية محدودة',
 '[{"id":"p9","qty":1},{"id":"cmta025","qty":1},{"id":"p6","qty":3}]'::jsonb,500,true,'/images/offer-500.jpg'
where not exists (select 1 from public.dl_bundles where title='عرض حصري: D-Seal 20gm + MTA + 3 سرنجات Etch');
