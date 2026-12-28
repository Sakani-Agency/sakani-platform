-- Allow the server-only service role to read the organization and its flight pricing settings.
-- RLS remains enabled; this grant does not expose either table to anon or authenticated users.
grant select on table public.organizations to service_role;
grant select on table public.flight_pricing_settings to service_role;
