-- DentLeen loyalty gifts: two lists. Run once in Supabase SQL editor. Safe to re-run. Nothing here deletes data.
-- Needs 20261129_loyalty_stamps.sql first.
-- Rule: the gift is offered at checkout of the 5th order (4 delivered) and of the 10th (9 delivered); stamps still count only DELIVERED orders.
-- Reward at 5 stamps = one gift from list A. Reward at 10 = one gift from list A + one from list B.
alter table public.loyalty_gifts add column if not exists grp text not null default 'A';
alter table public.loyalty_gifts drop constraint if exists loyalty_gifts_grp_check;
alter table public.loyalty_gifts add constraint loyalty_gifts_grp_check check (grp in ('A','B'));

-- Gift lists requested by the store owner (exact catalog names). Added only if missing.
insert into public.loyalty_gifts(tier, grp, name, sort)
select v.tier, v.grp, v.name, v.sort from (values
  (1,'A','MTA Putty 0.25 gm',0),(1,'A','Etch 5 gm',1),(1,'A','EDTA 5 gm',2),(1,'A','Porcelain Acid Etch 4 gm',3),(1,'A','D-Seal 4 gm',4),
  (2,'A','MTA Putty 0.25 gm',0),(2,'A','Etch 5 gm',1),(2,'A','EDTA 5 gm',2),(2,'A','Porcelain Acid Etch 4 gm',3),(2,'A','D-Seal 4 gm',4),
  (2,'B','Caries Detector Dye - أحمر جيل',0),(2,'B','Caries Detector Dye - أزرق',1),(2,'B','Hemostatic Gel',2),(2,'B','Hemostatic سائل',3),(2,'B','MTA Putty 0.25 gm',4)
) as v(tier,grp,name,sort)
where not exists (select 1 from public.loyalty_gifts x where x.tier=v.tier and x.grp=v.grp and x.name=v.name);

-- Customer view: stamps, rewards reached, what is already claimed, active gift lists.
create or replace function public.my_loyalty()
returns jsonb language plpgsql stable security definer set search_path = public as $f$
declare
  uid uuid := auth.uid();
  n int; sz int; a1 int; c1 int; a2 int; c2 int; done int; cur int;
  rw jsonb; gifts jsonb;
begin
  if uid is null then return jsonb_build_object('guest', true); end if;
  select count(*) into n from public.orders where user_id = uid and status = 'delivered';
  select coalesce((select value::int from public.loyalty_settings where key='card_size'),10) into sz;
  select coalesce((select value::int from public.loyalty_settings where key='t1_at'),5) into a1;
  select coalesce((select value::int from public.loyalty_settings where key='t1_count'),1) into c1;
  select coalesce((select value::int from public.loyalty_settings where key='t2_at'),10) into a2;
  select coalesce((select value::int from public.loyalty_settings where key='t2_count'),2) into c2;
  sz := greatest(sz, 1);
  done := n / sz; cur := n % sz;
  select coalesce(jsonb_agg(jsonb_build_object(
      'card', k.card, 'tier', t.tier, 'count', t.cnt,
      'claimed', (select count(*) from public.loyalty_claims c where c.user_id = uid and c.card_no = k.card and c.tier = t.tier and c.status <> 'cancelled')
    ) order by k.card, t.tier), '[]'::jsonb)
  into rw
  from generate_series(1, done + 1) as k(card)
  cross join (values (1, a1, c1), (2, a2, c2)) as t(tier, thr, cnt)
  where (k.card <= done) or (cur >= t.thr - 1);  -- gift is offered while placing the at-th order (at-1 delivered)
  select coalesce(jsonb_object_agg(tier::text, arr), '{}'::jsonb) into gifts from (
    select tier, jsonb_agg(jsonb_build_object('id', id, 'name', name, 'image', image_url, 'grp', grp) order by sort, created_at) as arr
    from public.loyalty_gifts where active group by tier) g;
  return jsonb_build_object('delivered', n, 'size', sz, 'stamps', cur, 'card', done + 1, 'completed', done,
    't1', jsonb_build_object('at', a1, 'count', c1), 't2', jsonb_build_object('at', a2, 'count', c2),
    'rewards', rw, 'gifts', gifts);
end $f$;
grant execute on function public.my_loyalty() to authenticated;

-- Claim gifts for a reached reward. Server checks eligibility; order is not changed.
create or replace function public.claim_loyalty_gift(p_card int, p_tier int, p_gift_ids uuid[], p_order text default null)
returns jsonb language plpgsql security definer set search_path = public as $c$
declare
  uid uuid := auth.uid();
  l jsonb; r jsonb; allowed int; have int; gid uuid; g record; picked int := 0; grps text[] := '{}';
begin
  if uid is null then raise exception 'سجّل دخول الأول'; end if;
  perform pg_advisory_xact_lock(hashtext('loyalty:' || uid::text));
  l := public.my_loyalty();
  select x into r from jsonb_array_elements(l->'rewards') x
    where (x->>'card')::int = p_card and (x->>'tier')::int = p_tier limit 1;
  if r is null then raise exception 'المكافأة دي لسه مش متاحة'; end if;
  allowed := (r->>'count')::int - (r->>'claimed')::int;
  if allowed <= 0 then raise exception 'المكافأة دي اتاخدت قبل كده'; end if;
  if p_gift_ids is null or array_length(p_gift_ids,1) is null then raise exception 'اختار هدية'; end if;
  if array_length(p_gift_ids,1) > allowed then raise exception 'عدد الهدايا أكبر من المسموح'; end if;
  foreach gid in array p_gift_ids loop
    select * into g from public.loyalty_gifts where id = gid and active and tier = p_tier;
    if not found then raise exception 'هدية غير متاحة'; end if;
    if g.grp = any(grps) then raise exception 'اختار هدية واحدة من كل قائمة'; end if;
    grps := grps || g.grp;
    insert into public.loyalty_claims(user_id, card_no, tier, gift_id, gift_name, order_ref)
    values (uid, p_card, p_tier, g.id, g.name, left(p_order, 40));
    picked := picked + 1;
  end loop;
  return jsonb_build_object('ok', true, 'claimed', picked);
end $c$;
grant execute on function public.claim_loyalty_gift(int, int, uuid[], text) to authenticated;
