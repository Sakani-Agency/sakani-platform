create or replace function private.write_sakani_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
  v_record_id uuid;
begin
  if tg_table_name = 'booking_requests' then
    v_record_id := coalesce(new.id, old.id);
    if tg_op = 'INSERT' then
      v_new := jsonb_build_object('service_key', new.service_key, 'status', new.status);
    elsif tg_op = 'UPDATE' then
      if old.status is not distinct from new.status then return new; end if;
      v_old := jsonb_build_object('status', old.status);
      v_new := jsonb_build_object('status', new.status);
    else
      return old;
    end if;
  elsif tg_table_name = 'organization_memberships' then
    v_record_id := coalesce(new.id, old.id);
    if tg_op = 'INSERT' then
      v_new := jsonb_build_object('role', new.role, 'is_active', new.is_active);
    elsif tg_op = 'UPDATE' then
      if old.role is not distinct from new.role
         and old.is_active is not distinct from new.is_active then return new; end if;
      v_old := jsonb_build_object('role', old.role, 'is_active', old.is_active);
      v_new := jsonb_build_object('role', new.role, 'is_active', new.is_active);
    else
      return old;
    end if;
  else
    return coalesce(new, old);
  end if;

  insert into public.audit_log (actor, table_name, record_id, old_data, new_data)
  values ((select auth.uid()), tg_table_name, v_record_id, v_old, v_new);
  return coalesce(new, old);
end;
$$;

revoke all on function private.write_sakani_audit_log() from public, anon, authenticated;

drop trigger if exists sakani_booking_requests_audit on public.booking_requests;
create trigger sakani_booking_requests_audit
  after insert or update on public.booking_requests
  for each row execute function private.write_sakani_audit_log();

drop trigger if exists sakani_memberships_audit on public.organization_memberships;
create trigger sakani_memberships_audit
  after insert or update on public.organization_memberships
  for each row execute function private.write_sakani_audit_log();
