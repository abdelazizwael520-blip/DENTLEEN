-- DentLeen: new catalog product "MTA 0.25 gm" (powder MTA, own category "MTA", 55 EGP, first in the list) and gift list A swap. Safe to re-run.
insert into public.products(id,name,price,active,sort,description,image_url,images,is_custom,category)
select 'cmta025','MTA 0.25 gm',55,true,(select coalesce(min(sort),1)-1 from public.products),
 'Dentleen MTA (0.25 g): Mineral Trioxide Aggregate بودرة وسائل، لعلاج وإصلاح قنوات الجذور وإجراءات لب السن.',
 'images/mta-powder.jpg',array['images/mta-powder.jpg']::text[],true,'MTA'
where not exists (select 1 from public.products where id='cmta025');
update public.loyalty_gifts set name='MTA 0.25 gm' where grp='A' and name='MTA Putty 0.25 gm';
update public.products set image_url='images/mta-powder.jpg', images=array['images/mta-powder.jpg']::text[] where id='cmta025';
