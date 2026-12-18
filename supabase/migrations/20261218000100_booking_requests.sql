-- Sakani booking requests foundation.
-- Requests can only be created by authenticated users. With Supabase email
-- confirmation enabled, an unconfirmed signup has no authenticated session.
-- Customers cannot set or change the workflow status.

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  service_key text not null check (service_key in (
    'realEstate',
    'currency',
    'travel',
    'shipping',
    'universities',
    'visas',
    'visitUmrah'
  )),
  contact_name text not null check (length(trim(contact_name)) between 2 and 120),
  phone_country_code text not null
    check (phone_country_code ~ '^\\+[1-9][0-9]{0,3}$'),
  phone_number text not null
    check (phone_number ~ '^[0-9]{6,15}$'),
  whatsapp_available boolean not null default false,
  request_details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(request_details) = 'object'),
  status text not null default 'pending'
    check (status in ('pending', 'reviewing', 'confirmed', 'rejected', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists booking_requests_user_created_idx
  on public.booking_requests(user_id, created_at desc);

alter table public.booking_requests enable row level security;

drop policy if exists booking_requests_select_own on public.booking_requests;
create policy booking_requests_select_own
  on public.booking_requests
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists booking_requests_insert_own on public.booking_requests;
create policy booking_requests_insert_own
  on public.booking_requests
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

revoke all on public.booking_requests from anon, authenticated;
grant select on public.booking_requests to authenticated;
grant insert (
  service_key,
  contact_name,
  phone_country_code,
  phone_number,
  whatsapp_available,
  request_details
) on public.booking_requests to authenticated;

-- No client-side UPDATE/DELETE privileges. Status changes belong to a
-- trusted staff/server workflow, not to the customer browser.
