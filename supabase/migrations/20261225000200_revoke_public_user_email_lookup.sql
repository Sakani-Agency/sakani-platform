-- Remove the unused email-to-user-id lookup from the exposed API.
-- No application code calls this function; authenticated clients must not be able
-- to enumerate account identifiers by email address.
revoke execute on function public.sakani_user_id_by_email(text) from authenticated;
