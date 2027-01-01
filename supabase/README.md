# Supabase setup

1. Create a Supabase project for Sakani.
2. In the Supabase SQL Editor, apply the migration in `migrations/`.
3. In the project API settings, copy the Project URL and publishable/anon key.
4. Add them to the deployment environment as:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Use the same variables in a local `.env.local` file (never commit that file).

## Important security rules

- The browser may use only the publishable/anon key.
- Never put `service_role`, database passwords, or JWT secrets in client code or Git.
- Customer registration creates a profile through a database trigger.
- Employee/admin membership is intentionally not self-service. It must be assigned through a trusted, audited server-side process.
- Row Level Security (RLS) is enabled on the identity tables.

This is the identity foundation only. Phone OTP verification, email confirmation policy, employee invitations, and role administration UI are subsequent implementation steps.

## Authentication dashboard settings

In Supabase Authentication settings:
- Enable email confirmations.
- Add the local callback URL `http://localhost:3000/**` to the allowed redirect URLs.
- Add the production Sakani domain callback URL after the domain is configured.
- Configure an SMS provider before enabling phone OTP verification.

The current registration form collects the customer's phone number, but it does not yet verify that number. Do not treat the phone as verified until the SMS OTP flow is implemented and tested.
