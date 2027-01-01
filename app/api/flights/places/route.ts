import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (query.length < 2 || query.length > 80) {
    return NextResponse.json({ places: [] });
  }

  const token = process.env.DUFFEL_ACCESS_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "Airport search is temporarily unavailable." }, { status: 503 });
  }

  try {
    const url = new URL("https://api.duffel.com/places/suggestions");
    url.searchParams.set("query", query);
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Duffel-Version": "v2",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const payload = await response.json();
    if (!response.ok) {
      return NextResponse.json({ error: "Could not search airports right now." }, { status: 502 });
    }

    const places = Array.isArray(payload.data) ? payload.data
      .filter((place: any) => place && (place.type === "airport" || place.type === "city") &&
        typeof place.iata_code === "string" && /^[A-Z]{3}$/.test(place.iata_code))
      .slice(0, 12)
      .map((place: any) => ({
        city: String(place.city_name || place.name || place.iata_code),
        cityAr: String(place.city_name || place.name || place.iata_code),
        airport: String(place.name || place.city_name || place.iata_code),
        airportAr: String(place.name || place.city_name || place.iata_code),
        code: place.iata_code,
        country: String(place.iata_country_code || ""),
        countryAr: String(place.iata_country_code || ""),
      })) : [];

    return NextResponse.json({ places });
  } catch {
    return NextResponse.json({ error: "Airport search timed out. Please try again." }, { status: 504 });
  }
}
