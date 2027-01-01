# Sakani implementation status and external dependencies

## Implemented in this repository
- Shared visual tokens for the ivory, charcoal, olive and brass-gold design system, including focus, form, responsive media and reduced-motion baselines.
- Written service-by-service UX benchmark plan using established reference products.
- Property search form expanded with property type, daily/monthly stay, area, bedrooms, ETB and USD price bounds, and stay duration. This is a search interface only until real inventory is connected.
- Existing service journeys for currency, travel, shipping, universities, visas and visits/Umrah retain their current request routes and multilingual guidance.
- Existing authentication, customer requests, account page and manager/staff access work should be preserved.

## Cannot be completed safely without external data, credentials, or owner-provided operational information
1. **Property listings and media:** real property records, accurate prices/availability, photo/video assets, and an agreed property data schema. The current page correctly shows an empty state rather than fabricated listings.
2. **Live currency quotes:** a licensed/reliable rate feed or the agency's confirmed daily buy/sell rates, including spread, fees and quote expiry. Never present sample rates as live.
3. **Flight search and ticket issuance:** an airline/GDS/OTA provider account, API credentials, commercial agreement and ticketing process. Current requests are assisted-service enquiries, not live booking.
4. **Shipment tracking:** carrier/operations tracking IDs and a carrier API or staff-managed scan/status workflow. Do not claim live DHL tracking for Sakani shipments without a real integration.
5. **Visa application data:** destination-specific official requirements, fees, eligibility, appointment access and update process. Sakani must not imply government affiliation or guarantee outcomes.
6. **University catalogue:** verified partner institutions, programs, admission requirements, application deadlines and document handling rules.
7. **Visit/Umrah packages:** confirmed suppliers, prices, dates, inclusions, availability and applicable official permit requirements.
8. **WhatsApp automation / SMS:** WhatsApp Business provider setup and approved templates; SMS requires a provider account. No provider account or credentials are present in the project configuration.
9. **Production release verification:** access to the Vercel project/deployment settings and a successful production deployment. GitHub CI passing alone does not prove that the live website has updated.
10. **Staff activation:** each employee must first have an authenticated user account. Their exact Supabase Auth user UUID is required to assign the correct role; no fake accounts should be created.

## Release checks
- GitHub Actions typecheck and production build must pass for the latest branch head.
- Verify the production domain after Vercel deploy.
- Test Arabic RTL, English, Amharic, phone-sized layout, request submission, customer account, and each staff role.
- Confirm all displayed prices, availability, tracking and processing claims are sourced from actual operations.
