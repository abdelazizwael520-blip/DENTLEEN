-- DentLeen alerts: (1) no abandoned-cart alert without a known phone
--                  (2) wishlist alert 24h after add, only when phone is known

create table if not exists dentleen_alerts.wishlist_items(
  cart_id uuid not null,
  product_id text not null,
  user_id uuid,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  primary key (cart_id, product_id)
);
alter table dentleen_alerts.wishlist_items enable row level security;

create or replace function public.record_wishlist(p_cart uuid, p_product text, p_wished boolean)
returns void language plpgsql security definer set search_path = public, dentleen_alerts as $r$
begin
  if p_cart is null or p_product is null or length(p_product) > 20 then return; end if;
  if not exists(select 1 from public.products where id = p_product and active) then return; end if;
  if coalesce(p_wished, false) then
    insert into dentleen_alerts.wishlist_items(cart_id, product_id, user_id)
    values (p_cart, p_product, auth.uid())
    on conflict (cart_id, product_id) do nothing;
  else
    delete from dentleen_alerts.wishlist_items where cart_id = p_cart and product_id = p_product;
  end if;
end $r$;
grant execute on function public.record_wishlist(uuid, text, boolean) to anon, authenticated;

create or replace function dentleen_alerts.queue_wishlist()
returns void language plpgsql security definer set search_path = public, dentleen_alerts as $w$
declare r record; nm text; ph text; k text; body text;
begin
  if not coalesce((select enabled and carts_enabled from dentleen_alerts.config where singleton), false) then return; end if;
  for r in
    select w.cart_id, w.product_id, w.user_id, p.name as pname
    from dentleen_alerts.wishlist_items w
    join public.products p on p.id = w.product_id
    where w.notified_at is null and w.created_at <= now() - interval '24 hours'
    order by w.created_at limit 50
    for update of w skip locked
  loop
    nm := null; ph := null;
    if r.user_id is not null then
      select nullif(btrim(pr.name), ''), nullif(btrim(pr.phone), '') into nm, ph
      from public.profiles pr where pr.user_id = r.user_id;
    end if;
    if ph is null then
      select nullif(btrim(g.name), ''), nullif(btrim(g.phone), '') into nm, ph
      from dentleen_alerts.guest_contacts g
      where g.cart_id = r.cart_id and g.expires_at > now() and nullif(btrim(g.phone), '') is not null
      limit 1;
    end if;
    if ph is null then
      update dentleen_alerts.wishlist_items set notified_at = now()
      where cart_id = r.cart_id and product_id = r.product_id;
      continue; -- no phone: never alert
    end if;
    insert into dentleen_alerts.outbox(order_id, total, items, event_text, event_key)
    values(nextval('dentleen_alerts.event_ids'), 0, '[]',
      'DentLeen - منتج في المفضلة عدى عليه 24 ساعة' || E'\nالمنتج: ' || left(r.pname, 80) ||
      E'\nCustomer: Name: ' || coalesce(nm, 'غير متاح') || E'\nPhone: ' || ph,
      'wish:' || r.cart_id::text || ':' || r.product_id)
    on conflict(event_key) do nothing;
    select decrypted_secret into k from vault.decrypted_secrets where name = 'brevo_api_key' limit 1;
    if k is not null then
      body := '<h2>DentLeen - wishlist item for 24h</h2><p><b>Product:</b> ' ||
        replace(replace(replace(coalesce(r.pname,''),'&','&amp;'),'<','&lt;'),'>','&gt;') ||
        '<br><b>Name:</b> ' || replace(replace(replace(coalesce(nm,''),'&','&amp;'),'<','&lt;'),'>','&gt;') ||
        '<br><b>Phone:</b> ' || replace(replace(replace(ph,'&','&amp;'),'<','&lt;'),'>','&gt;') ||
        '</p><p>Customer added this to the wishlist more than 24 hours ago.</p>';
      perform net.http_post(
        url := 'https://api.brevo.com/v3/smtp/email',
        headers := jsonb_build_object('api-key', k, 'content-type', 'application/json', 'accept', 'application/json'),
        body := jsonb_build_object(
          'sender', jsonb_build_object('name', 'DentLeen', 'email', 'abdelazizwael99@gmail.com'),
          'to', jsonb_build_array(jsonb_build_object('email', 'abdelazizwael99@gmail.com')),
          'subject', 'DentLeen - wishlist 24h: ' || left(coalesce(r.pname,''), 60),
          'htmlContent', body));
    end if;
    update dentleen_alerts.wishlist_items set notified_at = now()
    where cart_id = r.cart_id and product_id = r.product_id;
  end loop;
  delete from dentleen_alerts.wishlist_items where notified_at < now() - interval '30 days';
end $w$;

create or replace function dentleen_alerts.queue_abandoned()
returns void language plpgsql security definer set search_path = public, dentleen_alerts as $f$
declare c record; lines text;
begin
  perform dentleen_alerts.purge_cart_contacts();
  if not coalesce((select enabled and carts_enabled from dentleen_alerts.config where singleton), false) then return; end if;
  for c in
    select * from dentleen_alerts.carts
    where converted_at is null and notified_at is null
      and changed_at <= now() - interval '5 hours' and jsonb_array_length(items) > 0
    order by changed_at limit 50 for update skip locked
  loop
    if c.user_id is not null and exists(select 1 from public.orders where user_id = c.user_id and created_at >= c.changed_at) then
      update dentleen_alerts.carts set converted_at = now() where cart_id = c.cart_id;
      continue;
    end if;
    -- phone gate: no known phone, no alert (marked so it is not rechecked)
    if not (exists(select 1 from public.profiles p where p.user_id = c.user_id and nullif(btrim(p.phone), '') is not null)
         or exists(select 1 from dentleen_alerts.guest_contacts g where g.cart_id = c.cart_id and g.expires_at > now() and nullif(btrim(g.phone), '') is not null)) then
      update dentleen_alerts.carts set notified_at = now() where cart_id = c.cart_id;
      continue;
    end if;
    select string_agg(left(regexp_replace(i->>'name','[[:cntrl:]]',' ','g'),50)||' x '||(i->>'qty'),E'\n') into lines
    from jsonb_array_elements(c.items) i;
    insert into dentleen_alerts.outbox(order_id, total, items, event_text, event_key)
    values(nextval('dentleen_alerts.event_ids'), c.total, c.items,
      'DentLeen - cart inactive for 5 hours, no order recorded'||E'\n'||coalesce(lines,'')||
      E'\nProducts: '||(c.total+c.discount-c.shipping)::text||' EGP\nPoints discount: '||c.discount::text||
      ' EGP\nShipping: '||c.shipping::text||case when c.governorate='' then ' EGP (governorate not selected)' else ' EGP' end||
      E'\nFinal total: '||c.total::text||' EGP\nCustomer: '||dentleen_alerts.cart_contact(c.user_id),
      'cart:'||c.cart_id::text)
    on conflict(event_key) do nothing;
    update dentleen_alerts.carts set notified_at = now() where cart_id = c.cart_id;
  end loop;
  delete from dentleen_alerts.carts where coalesce(converted_at, notified_at, changed_at) < now() - interval '30 days';
  perform dentleen_alerts.queue_wishlist();
end $f$;
