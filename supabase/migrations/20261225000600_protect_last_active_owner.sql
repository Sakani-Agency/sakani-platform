create or replace function private.prevent_last_sakani_owner_removal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_removes_owner boolean := false;
begin
  if old.role = 'owner' and old.is_active then
    if tg_op = 'DELETE' then
      v_removes_owner := true;
    elsif new.role <> 'owner' or not new.is_active or new.organization_id <> old.organization_id then
      v_removes_owner := true;
    end if;
  end if;

  if v_removes_owner
     and old.organization_id = (select id from public.organizations where slug = 'sakani-agency')
     and not exists (
       select 1 from public.organization_memberships m
       where m.organization_id = old.organization_id
         and m.role = 'owner'
         and m.is_active = true
         and m.id <> old.id
     ) then
    raise exception 'Cannot remove the last active Sakani owner'
      using errcode = '23514';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function private.prevent_last_sakani_owner_removal() from public, anon, authenticated;

drop trigger if exists sakani_protect_last_owner on public.organization_memberships;
create trigger sakani_protect_last_owner
  before update or delete on public.organization_memberships
  for each row execute function private.prevent_last_sakani_owner_removal();
