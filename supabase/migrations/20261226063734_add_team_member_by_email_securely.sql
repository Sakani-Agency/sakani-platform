create or replace function public.add_sakani_team_member_by_email(p_email text, p_role text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_org_id uuid;
  v_actor_role text;
  v_target_user_id uuid;
begin
  if v_actor is null then
    raise exception 'not_authenticated';
  end if;

  if p_email is null or length(trim(p_email)) > 254
     or trim(p_email) !~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$' then
    raise exception 'invalid_email';
  end if;

  if p_role not in ('owner','admin','booking_employee','customer_service','marketing_employee','services_employee') then
    raise exception 'invalid_role';
  end if;

  select o.id into v_org_id
  from public.organizations o
  where o.slug = 'sakani-agency';

  if v_org_id is null then
    raise exception 'organization_not_found';
  end if;

  select m.role into v_actor_role
  from public.organization_memberships m
  where m.organization_id = v_org_id
    and m.user_id = v_actor
    and m.is_active = true;

  if v_actor_role is null or v_actor_role not in ('owner','admin') then
    raise exception 'not_allowed';
  end if;

  if v_actor_role = 'admin' and p_role in ('owner','admin') then
    raise exception 'role_not_allowed';
  end if;

  select u.id into v_target_user_id
  from auth.users u
  where lower(u.email) = lower(trim(p_email))
  limit 1;

  if v_target_user_id is null then
    raise exception 'user_not_found';
  end if;

  if v_target_user_id = v_actor then
    raise exception 'cannot_add_self';
  end if;

  if exists (
    select 1 from public.organization_memberships m
    where m.organization_id = v_org_id and m.user_id = v_target_user_id
  ) then
    raise exception 'already_member';
  end if;

  insert into public.organization_memberships
    (organization_id, user_id, role, is_active)
  values
    (v_org_id, v_target_user_id, p_role, true);

  return 'member_added';
end;
$$;

revoke all on function public.add_sakani_team_member_by_email(text, text) from public;
revoke all on function public.add_sakani_team_member_by_email(text, text) from anon;
grant execute on function public.add_sakani_team_member_by_email(text, text) to authenticated;
