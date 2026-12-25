-- The original private.audit() trigger already records membership writes and
-- request status updates. Remove the duplicate triggers introduced in 005.
drop trigger if exists sakani_booking_requests_audit on public.booking_requests;
drop trigger if exists sakani_memberships_audit on public.organization_memberships;
drop function if exists private.write_sakani_audit_log();

-- keep_one_owner already protects updates with an advisory lock. This additional
-- trigger only protects deletes, avoiding duplicate UPDATE enforcement.
drop trigger if exists sakani_protect_last_owner on public.organization_memberships;
create trigger sakani_protect_last_owner
  before delete on public.organization_memberships
  for each row execute function private.prevent_last_sakani_owner_removal();
