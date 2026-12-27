-- Guest requests and Sakani loyalty points.
-- Guests may submit enquiries without an account; authenticated customers
-- receive loyalty points once a request is confirmed by Sakani staff.

alter table public.booking_requests
  alter column user_id drop not null;

drop policy if exists booking_requests_insert_own on public.booking_requests;
create policy booking_requests_insert_own
  on public.booking_requests
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists booking_requests_insert_guest on public.booking_requests;
create policy booking_requests_insert_guest
  on public.booking_requests
  for insert
  to anon
  with check (user_id is null);

grant insert (
  service_key,
  contact_name,
  phone_country_code,
  phone_number,
  whatsapp_available,
  request_details
) on public.booking_requests to anon;

create table if not exists public.loyalty_points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  booking_request_id uuid not null unique references public.booking_requests(id) on delete cascade,
  points integer not null default 10 check (points > 0),
  created_at timestamptz not null default now()
);

create index if not exists loyalty_points_user_created_idx
  on public.loyalty_points_ledger(user_id, created_at desc);

alter table public.loyalty_points_ledger enable row level security;
revoke all on public.loyalty_points_ledger from anon, authenticated;
grant select on public.loyalty_points_ledger to authenticated;

drop policy if exists loyalty_points_select_own on public.loyalty_points_ledger;
create policy loyalty_points_select_own
  on public.loyalty_points_ledger
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.award_sakani_loyalty_points()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'confirmed'
     and old.status is distinct from new.status
     and new.user_id is not null then
    insert into public.loyalty_points_ledger(user_id, booking_request_id, points)
    values (new.user_id, new.id, 10)
    on conflict (booking_request_id) do nothing;
  end if;
  return new;
end;
$$;

revoke execute on function private.award_sakani_loyalty_points() from public, anon, authenticated;

drop trigger if exists booking_request_award_loyalty_points on public.booking_requests;
create trigger booking_request_award_loyalty_points
after update of status on public.booking_requests
for each row
execute function private.award_sakani_loyalty_points();
