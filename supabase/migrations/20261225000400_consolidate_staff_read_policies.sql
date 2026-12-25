-- Consolidate overlapping SELECT policies without widening row access.
drop policy if exists booking_requests_select_own on public.booking_requests;
drop policy if exists booking_requests_staff_select on public.booking_requests;
create policy booking_requests_select_scoped
  on public.booking_requests for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.has_sakani_staff_access(array[
      'owner','admin','booking_employee','customer_service','services_employee'
    ]::text[])
  );

drop policy if exists memberships_select_own on public.organization_memberships;
drop policy if exists memberships_manager_select on public.organization_memberships;
create policy memberships_select_scoped
  on public.organization_memberships for select to authenticated
  using (
    user_id = (select auth.uid())
    or (
      organization_id = (select id from public.organizations where slug = 'sakani-agency')
      and private.has_sakani_staff_access(array['owner','admin']::text[])
    )
  );

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_manager_select on public.profiles;
create policy profiles_select_scoped
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or private.has_sakani_staff_access(array['owner','admin']::text[])
  );
