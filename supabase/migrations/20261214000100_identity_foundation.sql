-- Sakani identity foundation.
-- Customer profiles are created by the auth trigger.
-- Staff memberships must be provisioned by a trusted administrator/server process.
-- Never grant the Supabase service_role key to the browser.

create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  organization_type text not null default 'agency'
    check (organization_type in ('agency')),
  created_at timestamptz not null default now()
);

insert into public.organizations (name, slug, organization_type)
values ('وكالة سكني', 'sakani-agency', 'agency')
on conflict (slug) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in (
    'owner',
    'admin',
    'booking_employee',
    'customer_service',
    'marketing_employee',
    'services_employee'
  )),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index if not exists organization_memberships_user_id_idx
  on public.organization_memberships(user_id);

create index if not exists organization_memberships_org_role_idx
  on public.organization_memberships(organization_id, role);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_memberships enable row level security;

-- A signed-in user can read and update only their own basic profile.
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Users can see only their own membership record.
-- There are deliberately no client-side INSERT/UPDATE/DELETE policies:
-- assigning employee/admin roles requires a trusted server-side workflow.
create policy "memberships_select_own"
  on public.organization_memberships for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Organization details are visible only to current members.
create policy "organizations_select_member"
  on public.organizations for select
  to authenticated
  using (
    exists (
      select 1
      from public.organization_memberships m
      where m.organization_id = organizations.id
        and m.user_id = (select auth.uid())
        and m.is_active = true
    )
  );

-- Restrict profile writes to basic contact fields only.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, full_name, phone) on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- No anonymous table access. Authenticated users cannot create memberships.
revoke all on public.organization_memberships from anon, authenticated;
grant select on public.organization_memberships to authenticated;

revoke all on public.organizations from anon, authenticated;
grant select on public.organizations to authenticated;
