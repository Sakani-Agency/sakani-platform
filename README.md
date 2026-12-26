# Sakani Platform

Customer-facing service enquiry platform for Sakani Agency, built with Next.js 15, React 19, TypeScript, Tailwind CSS, and Supabase.

## Languages
- `/ar` Arabic (RTL)
- `/en` English (LTR)
- `/am` Amharic (LTR)

## Local development
1. Use Node.js 20 or newer.
2. Run `npm install`.
3. Configure the Supabase environment variables listed in Vercel.
4. Run `npm run dev`.
5. Run `npm run typecheck` and `npm run build` before release.

## Current production scope
- Customers can register, confirm email, sign in, submit service enquiries, and track request status.
- Staff access is controlled by organization memberships and database row-level security.
- Admin workspace includes request handling, team access, tasks, marketing leads/campaigns, and audit activity.
- Property listings currently contain explicitly labelled demonstration data and are not bookable inventory.
- Travel, currency, shipping, visa, university, and Umrah pages collect enquiries. They are not connected to live supplier inventory, payment, ticket issuance, official visa systems, or live shipment tracking.
- Any price, availability, or service completion must be confirmed by Sakani staff before a customer is promised fulfilment.

## Release checklist
- Test sign-up, email confirmation, sign-in, password reset, and sign-out using a real customer account.
- Submit one test request for every service and verify it appears in the customer account and staff dashboard.
- Verify each staff role can access only its permitted sections and records.
- Replace demo property data with verified inventory before enabling property bookings.
- Confirm operational processes, response times, privacy notice, support contact, and supplier arrangements before public launch.
