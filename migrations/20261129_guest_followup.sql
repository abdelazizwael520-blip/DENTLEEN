-- Guest checkout phone capture for abandoned-cart alerts.
-- set_cart_followup previously only deleted the guest_contacts row (opt-out path)
-- and was executable by service_role only. Now it upserts the guest contact when
-- consent+valid phone are given, deletes otherwise, and is callable by anon/authenticated.
create or replace function public.set_cart_followup(p_cart uuid, p_consent boolean, p_phone text default '', p_name text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare ph text := btrim(coalesce(p_phone, ''));
begin
  if p_cart is null then return; end if;
  if p_consent and ph ~ '^[0-9+\s-]{8,20}$' then
    insert into dentleen_alerts.guest_contacts (cart_id, name, phone, consented_at, expires_at)
    values (p_cart, left(btrim(coalesce(p_name, '')), 120), left(ph, 40), now(), now() + interval '7 days')
    on conflict (cart_id) do update
      set name = excluded.name,
          phone = excluded.phone,
          consented_at = now(),
          expires_at = now() + interval '7 days';
  else
    delete from dentleen_alerts.guest_contacts where cart_id = p_cart;
  end if;
end $$;

grant execute on function public.set_cart_followup(uuid, boolean, text, text) to anon, authenticated;
