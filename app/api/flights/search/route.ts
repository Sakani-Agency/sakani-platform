import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PassengerInput = { type?: string; age?: number };
type SliceInput = { origin: string; destination: string; departure_date: string };

const CABIN_CLASSES = new Set(["economy", "premium_economy", "business", "first"]);

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isIata(value: unknown): value is string {
  return typeof value === "string" && /^[A-Z]{3}$/.test(value);
}

export async function POST(request: NextRequest) {
  const token = process.env.DUFFEL_ACCESS_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "Flight search is not configured yet." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid search request." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid search request." }, { status: 400 });
  }

  const input = body as { slices?: unknown; passengers?: unknown; cabin_class?: unknown };
  const rawSlices = input.slices;
  const passengers = input.passengers as PassengerInput[] | undefined;
  const cabinClass = input.cabin_class;

  // Normalize harmless input differences before validation. Airport codes are
  // case-insensitive, and some clients may include surrounding whitespace.
  const slices: SliceInput[] = Array.isArray(rawSlices)
    ? rawSlices.map((slice: any) => ({
        origin: typeof slice?.origin === "string" ? slice.origin.trim().toUpperCase() : "",
        destination: typeof slice?.destination === "string" ? slice.destination.trim().toUpperCase() : "",
        departure_date: typeof slice?.departure_date === "string" ? slice.departure_date.trim() : ""
      }))
    : [];

  if (slices.length < 1 || slices.length > 5) {
    return NextResponse.json({ error: "Add between 1 and 5 flight segments before searching." }, { status: 400 });
  }

  const invalidSegment = slices.findIndex((slice) =>
    !isIata(slice.origin) || !isIata(slice.destination) ||
    slice.origin === slice.destination || !isDate(slice.departure_date)
  );
  if (invalidSegment !== -1) {
    const slice = slices[invalidSegment];
    const problems = [
      !isIata(slice.origin) ? "departure airport code" : "",
      !isIata(slice.destination) ? "arrival airport code" : "",
      isIata(slice.origin) && isIata(slice.destination) && slice.origin === slice.destination ? "different departure and arrival airports" : "",
      !isDate(slice.departure_date) ? "date in YYYY-MM-DD format" : ""
    ].filter(Boolean);
    return NextResponse.json({
      error: `Flight segment ${invalidSegment + 1}: check ${problems.join(", ")}.`,
      invalid_segment: invalidSegment + 1
    }, { status: 400 });
  }

  if (!Array.isArray(passengers) || passengers.length < 1 || passengers.length > 9 ||
      !passengers.every((passenger) => passenger && (
        passenger.type === "adult" ||
        (passenger.type === undefined && Number.isInteger(passenger.age) &&
          (passenger.age as number) >= 0 && (passenger.age as number) < 18)
      ))) {
    return NextResponse.json({ error: "Passenger details are incomplete. Add each child's age." }, { status: 400 });
  }

  if (typeof cabinClass !== "string" || !CABIN_CLASSES.has(cabinClass)) {
    return NextResponse.json({ error: "Choose a valid cabin class." }, { status: 400 });
  }

  if (slices.some((slice, index) =>
    index > 0 && slice.departure_date < slices[index - 1].departure_date
  )) {
    return NextResponse.json(
      { error: "Multi-city travel dates must be in chronological order." },
      { status: 400 }
    );
  }

  // This route is public for browsing, so read the manager-only pricing setting
  // with a server-only Supabase secret key. Never expose this client or key.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !supabaseSecretKey) {
    return NextResponse.json({ error: "Flight pricing is not configured yet." }, { status: 503 });
  }

  const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });

  const { data: organization, error: organizationError } = await supabaseAdmin
    .from("organizations")
    .select("id")
    .eq("slug", "sakani-agency")
    .maybeSingle();

  if (organizationError || !organization) {
    // Keep the detailed database failure in server logs only; never expose
    // Supabase internals or credentials to public flight-search visitors.
    console.error("Flight pricing organization lookup failed", {
      code: organizationError?.code ?? null,
      message: organizationError?.message ?? null,
      hasOrganization: Boolean(organization)
    });
    return NextResponse.json({ error: "Flight pricing is temporarily unavailable." }, { status: 503 });
  }

  const { data: pricing, error: pricingError } = await supabaseAdmin
    .from("flight_pricing_settings")
    .select("mode,value,currency")
    .eq("organization_id", organization.id)
    .maybeSingle();

  if (pricingError || !pricing || !["fixed", "percent"].includes(pricing.mode) ||
      !Number.isFinite(Number(pricing.value)) || Number(pricing.value) < 0) {
    return NextResponse.json(
      { error: "Flight pricing has not been saved by the Sakani team yet." },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(
      "https://api.duffel.com/air/offer_requests?return_offers=true&supplier_timeout=15000&view=offers",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          Accept: "application/json",
          "Content-Type": "application/json",
          "Duffel-Version": "v2"
        },
        body: JSON.stringify({
          data: { slices, passengers, cabin_class: cabinClass, max_connections: 2 }
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(25000)
      }
    );

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const message = typeof payload?.errors?.[0]?.message === "string"
        ? payload.errors[0].message
        : "Duffel could not complete this flight search.";
      return NextResponse.json({ error: message }, { status: response.status >= 500 ? 502 : 400 });
    }

    const data = payload?.data;
    const offers = Array.isArray(data?.offers) ? data.offers : [];
    const validOffers = offers.filter((offer: any) =>
      typeof offer.id === "string" &&
      typeof offer.total_amount === "string" &&
      Number.isFinite(Number(offer.total_amount)) &&
      Number(offer.total_amount) >= 0 &&
      typeof offer.total_currency === "string"
    );

    if (pricing.mode === "fixed" &&
        validOffers.some((offer: any) => offer.total_currency !== pricing.currency)) {
      return NextResponse.json(
        { error: "The saved fixed-margin currency does not match the airline fare currency. Change the margin currency or use percentage pricing." },
        { status: 409 }
      );
    }

    const passengerCount = passengers.length;
    const results = validOffers.map((offer: any) => {
      const supplierAmount = Number(offer.total_amount);
      const margin = pricing.mode === "percent"
        ? supplierAmount * Number(pricing.value) / 100
        : Number(pricing.value) * passengerCount;
      const finalAmount = (supplierAmount + margin).toFixed(2);

      return {
        id: offer.id,
        total_amount: finalAmount,
        total_currency: offer.total_currency,
        expires_at: offer.expires_at,
        owner: { name: offer.owner?.name ?? "Airline" },
        slices: Array.isArray(offer.slices) ? offer.slices.map((slice: any) => ({
          origin: { iata_code: slice.origin?.iata_code, name: slice.origin?.name },
          destination: { iata_code: slice.destination?.iata_code, name: slice.destination?.name },
          duration: slice.duration,
          segments: Array.isArray(slice.segments) ? slice.segments.map((segment: any) => ({
            departing_at: segment.departing_at,
            arriving_at: segment.arriving_at,
            operating_carrier: { name: segment.operating_carrier?.name },
            marketing_carrier: { name: segment.marketing_carrier?.name },
            marketing_carrier_flight_number: segment.marketing_carrier_flight_number,
            origin: { iata_code: segment.origin?.iata_code, name: segment.origin?.name },
            destination: { iata_code: segment.destination?.iata_code, name: segment.destination?.name }
          })) : []
        })) : []
      };
    });

    results.sort((a: any, b: any) => Number(a.total_amount) - Number(b.total_amount));

    return NextResponse.json({
      live_mode: data?.live_mode === true,
      offer_request_id: data?.id ?? null,
      count: results.length,
      offers: results
    });
  } catch {
    return NextResponse.json(
      { error: "The flight search timed out or Duffel is temporarily unavailable. Please try again." },
      { status: 504 }
    );
  }
}
