-- DentLeen loyalty stamp card (طوابع الولاء)
-- Run once in Supabase SQL editor. Safe to re-run. Nothing here deletes data.
-- Rules: one stamp per DELIVERED order of a logged-in account. Card = 10 stamps then restarts.
-- Stamp 5 = 1 gift, stamp 10 = 2 gifts (thresholds and gift lists are editable from admin, tab "الولاء").
-- The order itself is not changed: the chosen gift goes in the order notes and in loyalty_claims.

create table if not exists public.loyalty_settings(
  key text primary key,
  value text not null
);
insert into public.loyalty_settings(key, value) values
  ('card_size','10'),('t1_at','5'),('t1_count','1'),('t2_at','10'),('t2_count','2')
on conflict (key) do nothing;

create table if not exists public.loyalty_gifts(
  id uuid primary key default gen_random_uuid(),
  tier int not null check (tier in (1,2)),
  name text not null check (char_length(name) between 1 and 120),
  image_url text,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.loyalty_claims(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  card_no int not null,
  tier int not null check (tier in (1,2)),
  gift_id uuid,
  gift_name text not null,
  order_ref text,
  status text not null default 'pending' check (status in ('pending','delivered','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists loyalty_claims_user_idx on public.loyalty_claims(user_id, card_no, tier);

alter table public.loyalty_settings enable row level security;
alter table public.loyalty_gifts enable row level security;
alter table public.loyalty_claims enable row level security;

drop policy if exists loyalty_settings_read on public.loyalty_settings;
create policy loyalty_settings_read on public.loyalty_settings for select to anon, authenticated using (true);
drop policy if exists loyalty_settings_admin on public.loyalty_settings;
create policy loyalty_settings_admin on public.loyalty_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists loyalty_gifts_read on public.loyalty_gifts;
create policy loyalty_gifts_read on public.loyalty_gifts for select to anon, authenticated using (active or public.is_admin());
drop policy if exists loyalty_gifts_admin on public.loyalty_gifts;
create policy loyalty_gifts_admin on public.loyalty_gifts for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists loyalty_claims_own on public.loyalty_claims;
create policy loyalty_claims_own on public.loyalty_claims for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists loyalty_claims_admin on public.loyalty_claims;
create policy loyalty_claims_admin on public.loyalty_claims for update to authenticated using (public.is_admin()) with check (public.is_admin());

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
  where (k.card <= done) or (cur >= t.thr);
  select coalesce(jsonb_object_agg(tier::text, arr), '{}'::jsonb) into gifts from (
    select tier, jsonb_agg(jsonb_build_object('id', id, 'name', name, 'image', image_url) order by sort, created_at) as arr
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
  l jsonb; r jsonb; allowed int; have int; gid uuid; g record; picked int := 0;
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
    insert into public.loyalty_claims(user_id, card_no, tier, gift_id, gift_name, order_ref)
    values (uid, p_card, p_tier, g.id, g.name, left(p_order, 40));
    picked := picked + 1;
  end loop;
  return jsonb_build_object('ok', true, 'claimed', picked);
end $c$;
grant execute on function public.claim_loyalty_gift(int, int, uuid[], text) to authenticated;
