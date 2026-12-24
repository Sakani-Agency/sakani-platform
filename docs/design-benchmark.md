# Sakani design benchmark and implementation standard

## Product direction
Build Sakani as a unified local-services platform with service-specific journeys. Borrow proven interaction patterns and information architecture, not protected source code, logos, copy, or distinctive brand assets. Keep Sakani's own identity: warm ivory surfaces, deep charcoal/olive structure, and restrained brass-gold accents. The charcoal-and-gold treatment remains the current comparison baseline; olive is a supporting brand tone, not a forced replacement.

## Reference patterns by service

| Sakani service | Reference | Patterns to adopt |
|---|---|---|
| Apartments and villas | Airbnb; Real.et | Search-first layout, visible destination/area and date or stay-length controls, filter chips, clear price range, large photo-led cards, transparent property details, trust and availability information. Monthly stays need a distinct duration flow. |
| Currency exchange | Wise | Currency-pair-first calculator, amount input, timestamped rate, clearly separated indicative rate and confirmed quote, fee/receipt transparency, rate history/alerts only when a reliable rate feed exists. |
| Travel tickets | Skyscanner | Origin/destination/date/passenger search, flexible-date and nearby-airport choices where supported, result comparison by total price and journey duration, stops and departure-time filters, explicit fare-change disclaimer. |
| Shipping | DHL | Shipment reference lookup, origin/destination milestones, status timeline, expected dispatch/arrival only when operationally confirmed, clear exception states and proof-of-handover. Do not show live tracking until a carrier/operations data source exists. |
| Visas | VFS Global / official government visa portals | Eligibility and destination first, step-by-step checklist, document requirements, fee/processing caveats, saved progress, application reference and status timeline. Never imply official affiliation or guarantee approval. |
| University applications | Common App | Student profile, searchable institution/program choices when catalog data exists, requirements checklist, deadlines, document uploads, application progress and next-action dashboard. |
| Visit and Umrah | Nusuk | Package comparison, transparent inclusions, traveler details, flights/accommodation/transport separated, official eligibility and permit links, itinerary and status tracking. Keep religious guidance accurate and clearly sourced. |

## Shared design rules
- Mobile-first, responsive, RTL-correct Arabic, with equivalent English and Amharic layouts.
- A consistent header, page width, typography scale, card radius, spacing, form controls, focus states and status language.
- Every service page starts with a clear task title and primary action; avoid generic text-only pages.
- Use service-specific forms and progressive disclosure rather than one oversized universal form.
- Show prices, fees, availability, processing times and status only when backed by current operational data; otherwise label them as estimates or awaiting confirmation.
- Guest browsing remains available; require verified identity only at the agreed request/booking step.
- Preserve existing routes, data, request submission and authentication behavior during visual refactors.
- Accessibility: keyboard focus, readable contrast, labels, touch targets and reduced-motion support.

## Implementation sequence
1. Establish shared color, typography, spacing, radius, shadow and focus tokens.
2. Rebuild the public home and service navigation around the unified design system.
3. Upgrade property discovery and detail pages first, then currency and travel, shipping, visas, universities, and Umrah.
4. Bring customer account and admin surfaces into the same visual system without weakening role-based access.
5. Run typecheck/build, review RTL and mobile breakpoints, then verify the deployed Vercel version.

## Source references
- Airbnb search filters and monthly-stay controls: https://www.airbnb.com/help/article/479
- Skyscanner flight search and comparison: https://www.skyscanner.com/
- Wise exchange-rate alerts and rate-tracking concepts: https://wise.com/us/tools/exchange-rate-alerts
- Common App application journey and requirements: https://www.commonapp.org/apply/
- Nusuk Umrah packages and service journey: https://umrah.nusuk.sa/
- Official Nusuk service catalogue: https://www.nusuk.sa/en/services/
- DHL shipment tracking reference: https://www.dhl.com/global-en/home/tracking.html
- VFS Global visa application tracking reference: https://www.vfsglobal.com/en/individuals/track-your-application.html

These are UX benchmarks, not claims of integration or affiliation. External sites and their current availability may change.
