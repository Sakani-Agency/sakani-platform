-- Manager-controlled flight pricing configuration.
create table if not exists public.flight_pricing_settings (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  mode text not null default 'fixed' check (mode in ('fixed','percent')),
  value numeric(12,2) not null default 20 check (value >= 0 and value <= 100000),
  currency text not null default 'USD' check (currency in ('USD','ETB')),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.flight_pricing_settings enable row level security;
revoke all on public.flight_pricing_settings from anon, authenticated;
grant select, insert, update on public.flight_pricing_settings to authenticated;
drop policy if exists flight_pricing_manager_access on public.flight_pricing_settings;
create policy flight_pricing_manager_access on public.flight_pricing_settings
for all to authenticated
using (exists (
  select 1 from public.organization_memberships m
  where m.organization_id = flight_pricing_settings.organization_id
    and m.user_id = (select auth.uid())
    and m.is_active = true
    and m.role in ('owner','admin')
))
with check (exists (
  select 1 from public.organization_memberships m
  where m.organization_id = flight_pricing_settings.organization_id
    and m.user_id = (select auth.uid())
    and m.is_active = true
    and m.role in ('owner','admin')
));
