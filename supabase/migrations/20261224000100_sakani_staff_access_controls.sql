-- Staff access controls for Sakani.
-- Membership rows are provisioned only by a trusted administrator.
create or replace function public.has_sakani_staff_access(allowed_roles text[])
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

revoke all on function public.has_sakani_staff_access(text[]) from public, anon;
grant execute on function public.has_sakani_staff_access(text[]) to authenticated;

drop policy if exists booking_requests_staff_select on public.booking_requests;
create policy booking_requests_staff_select
  on public.booking_requests for select to authenticated
  using (public.has_sakani_staff_access(array[
    'owner','admin','booking_employee','customer_service','services_employee'
  ]::text[]));

drop policy if exists booking_requests_staff_update on public.booking_requests;
create policy booking_requests_staff_update
  on public.booking_requests for update to authenticated
  using (public.has_sakani_staff_access(array[
    'owner','admin','booking_employee','customer_service'
  ]::text[]))
  with check (public.has_sakani_staff_access(array[
    'owner','admin','booking_employee','customer_service'
  ]::text[]));

grant update (status) on public.booking_requests to authenticated;

drop policy if exists memberships_manager_select on public.organization_memberships;
create policy memberships_manager_select
  on public.organization_memberships for select to authenticated
  using (public.has_sakani_staff_access(array['owner','admin']::text[]));
