-- Restrict Sakani team membership reads and updates to Sakani's own organization.
drop policy if exists memberships_manager_select on public.organization_memberships;
create policy memberships_manager_select
  on public.organization_memberships for select to authenticated
  using (
    organization_id = (select id from public.organizations where slug = 'sakani-agency')
    and private.has_sakani_staff_access(array['owner','admin']::text[])
  );

drop policy if exists memberships_manager_update on public.organization_memberships;
create policy memberships_manager_update
  on public.organization_memberships for update to authenticated
  using (
    organization_id = (select id from public.organizations where slug = 'sakani-agency')
    and (
      private.has_sakani_staff_access(array['owner']::text[])
      or (
        private.has_sakani_staff_access(array['admin']::text[])
        and role in ('booking_employee','customer_service','marketing_employee','services_employee')
      )
    )
  )
  with check (
    organization_id = (select id from public.organizations where slug = 'sakani-agency')
    and (
      private.has_sakani_staff_access(array['owner']::text[])
      or (
        private.has_sakani_staff_access(array['admin']::text[])
        and role in ('booking_employee','customer_service','marketing_employee','services_employee')
      )
    )
  );
