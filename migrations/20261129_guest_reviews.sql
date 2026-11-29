-- تقييمات الضيوف بموافقة الإدارة
-- 1) عمود الموافقة: كل التقييمات الحالية والمضافة من الأدمن معتمدة تلقائيًا
alter table customer_reviews add column if not exists approved boolean not null default true;

-- 2) السماح للزائر (غير المسجل) بإضافة تقييم واحد غير معتمد
drop policy if exists guest_review_insert on customer_reviews;
create policy guest_review_insert on customer_reviews
  for insert to anon
  with check (approved = false and user_id is null);
