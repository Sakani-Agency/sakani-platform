-- Sakani staff access and team membership controls.
-- Staff memberships are provisioned by an existing owner/admin only.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.has_sakani_staff_access(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships m
    join public.organizations o on o.id = m.organization_id
    where m.user_id = (select auth.uid())
      and m.is_active = true
      and o.slug = 'sakani-agency'
      and m.role = any(allowed_roles)
  );
$$;
revoke all on function private.has_sakani_staff_access(text[]) from public, anon;
grant execute on function private.has_sakani_staff_access(text[]) to authenticated;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create policy booking_requests_staff_select
  on public.booking_requests for select to authenticated
  using (private.has_sakani_staff_access(array[
    'owner','admin','booking_employee','customer_service','services_employee'
  ]::text[]));

create policy booking_requests_staff_update
  on public.booking_requests for update to authenticated
  using (private.has_sakani_staff_access(array[
    'owner','admin','booking_employee','customer_service'
  ]::text[]))
  with check (private.has_sakani_staff_access(array[
    'owner','admin','booking_employee','customer_service'
  ]::text[]));
grant update (status) on public.booking_requests to authenticated;

create policy memberships_manager_select
  on public.organization_memberships for select to authenticated
  using (private.has_sakani_staff_access(array['owner','admin']::text[]));

create policy memberships_manager_insert
  on public.organization_memberships for insert to authenticated
  with check (
    organization_id = (select id from public.organizations where slug = 'sakani-agency')
    and user_id <> (select auth.uid())
    and (
      private.has_sakani_staff_access(array['owner']::text[])
      or (
        private.has_sakani_staff_access(array['admin']::text[])
        and role in ('booking_employee','customer_service','marketing_employee','services_employee')
      )
    )
  );

create policy memberships_manager_update
  on public.organization_memberships for update to authenticated
  using (
    private.has_sakani_staff_access(array['owner']::text[])
    or (
      private.has_sakani_staff_access(array['admin']::text[])
      and role in ('booking_employee','customer_service','marketing_employee','services_employee')
    )
  )
  with check (
    private.has_sakani_staff_access(array['owner']::text[])
    or (
      private.has_sakani_staff_access(array['admin']::text[])
      and role in ('booking_employee','customer_service','marketing_employee','services_employee')
    )
  );
grant insert (organization_id, user_id, role, is_active) on public.organization_memberships to authenticated;
grant update (role, is_active) on public.organization_memberships to authenticated;
