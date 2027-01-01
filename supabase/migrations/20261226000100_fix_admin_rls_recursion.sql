create or replace function private.is_sakani_organization(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.organizations o
    where o.id = target_organization_id
      and o.slug = 'sakani-agency'
  );
$function$;

revoke all on function private.is_sakani_organization(uuid) from public;
grant execute on function private.is_sakani_organization(uuid) to authenticated;

drop policy if exists organizations_select_member on public.organizations;
create policy organizations_select_member
on public.organizations
for select
to authenticated
using (
  slug = 'sakani-agency'
  and private.has_sakani_staff_access(array[
    'owner',
    'admin',
    'booking_employee',
    'customer_service',
    'marketing_employee',
    'services_employee'
  ])
);

drop policy if exists memberships_select_scoped on public.organization_memberships;
create policy memberships_select_scoped
on public.organization_memberships
for select
to authenticated
using (
  user_id = (select auth.uid())
  or (
    private.is_sakani_organization(organization_id)
    and private.has_sakani_staff_access(array['owner', 'admin'])
  )
);
