create or replace function private.audit_new_booking_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_log(actor, table_name, record_id, old_data, new_data)
  values ((select auth.uid()), 'booking_requests', new.id, null,
    jsonb_build_object('service_key', new.service_key, 'status', new.status));
  return new;
end;
$$;

revoke all on function private.audit_new_booking_request() from public, anon, authenticated;

drop trigger if exists audit_new_booking_request on public.booking_requests;
create trigger audit_new_booking_request
  after insert on public.booking_requests
  for each row execute function private.audit_new_booking_request();
