-- Managers may view basic staff profile details for the Sakani team directory.
-- Customers and ordinary employees retain access only to their own profile.
create policy profiles_manager_select
  on public.profiles for select
  to authenticated
  using (private.has_sakani_staff_access(array['owner','admin']::text[]));
