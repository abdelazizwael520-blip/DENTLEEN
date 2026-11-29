-- DentLeen: when an order is cancelled, its pending loyalty gift claim is cancelled too (gift is released). Safe to re-run.
-- order_ref is stored as the customer order number (text); falls back to the order id when the number is missing.
create or replace function public.loyalty_claims_on_order_cancel() returns trigger
language plpgsql security definer set search_path = public, pg_catalog as $$
begin
  if new.status = 'cancelled' and old.status is distinct from 'cancelled' and new.user_id is not null then
    update public.loyalty_claims
       set status = 'cancelled'
     where status = 'pending'
       and user_id = new.user_id
       and order_ref = coalesce(new.customer_order_number::text, new.id::text);
  end if;
  return new;
end $$;
drop trigger if exists loyalty_claims_cancel_t on public.orders;
create trigger loyalty_claims_cancel_t after update of status on public.orders
  for each row execute function public.loyalty_claims_on_order_cancel();
