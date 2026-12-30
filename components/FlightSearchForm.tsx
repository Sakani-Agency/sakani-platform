"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import SakaniLogo from "@/components/SakaniLogo";

type Locale = "ar" | "en" | "am";
type TripType = "round" | "oneway";
export type SearchPayload = {
  tripType: TripType;
  origin: string;
  destination: string;
  departDate: string;
  returnDate: string;
  cabin: string;
  adults: number;
};
type Props = { locale?: Locale; onSearch?: (payload: SearchPayload) => void };
type Place = { city: string; airport: string; code: string; country?: string };
type Offer = { id: string; total_amount: string; total_currency: string; owner: { name: string }; slices: unknown[] };
type StoredSearch = {
  offers: Offer[];
  liveMode: boolean;
  search: {
    slices: { origin: string; destination: string; departure_date: string }[];
    passengers: { type: "adult" }[];
    cabin_class: string;
  };
  summary: {
    origin: string; destination: string; depart: string; returnDate: string;
    tripType: string; adults: number; children: number; infants: number; cabin: string;
  };
};

const BLUE = "#2f64b0";
const NAVY = "#172554";
const MUTED = "#6b7a94";
const LINE = "#e6eaf2";
const destinations = [
  { code: "DXB", ar: "دبي", en: "Dubai", am: "ዱባይ", from: "#7fc0e8", to: "#1d5c8f" },
  { code: "JED", ar: "جدة", en: "Jeddah", am: "ጅዳ", from: "#f3b56b", to: "#a84f24" },
];

type LocalPlace = Place & { ar?: string };

const LOCAL_PLACES: LocalPlace[] = [
  { city: "Addis Ababa", ar: "أديس أبابا", airport: "Bole International", code: "ADD", country: "Ethiopia" },
  { city: "Dubai", ar: "دبي", airport: "Dubai International", code: "DXB", country: "United Arab Emirates" },
  { city: "Jeddah", ar: "جدة", airport: "King Abdulaziz International", code: "JED", country: "Saudi Arabia" },
  { city: "Riyadh", ar: "الرياض", airport: "King Khalid International", code: "RUH", country: "Saudi Arabia" },
  { city: "Doha", ar: "الدوحة", airport: "Hamad International", code: "DOH", country: "Qatar" },
  { city: "Cairo", ar: "القاهرة", airport: "Cairo International", code: "CAI", country: "Egypt" },
  { city: "Khartoum", ar: "الخرطوم", airport: "Khartoum International", code: "KRT", country: "Sudan" },
  { city: "Nairobi", ar: "نيروبي", airport: "Jomo Kenyatta International", code: "NBO", country: "Kenya" },
  { city: "Istanbul", ar: "إسطنبول", airport: "Istanbul Airport", code: "IST", country: "Turkey" },
  { city: "London", ar: "لندن", airport: "Heathrow", code: "LHR", country: "United Kingdom" },
];

function matchLocal(query: string): Place[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return LOCAL_PLACES
    .filter((p) => [p.city, p.ar, p.country, p.code, p.airport].some((v) => v?.toLowerCase().includes(q)))
    .slice(0, 12);
}

function resolvePlaceCode(value: string): string {
  const query = value.trim().toLowerCase();
  if (!query) return "";
  const explicitCode = query.match(/(?:·|\\s)\\s*([a-z]{3})$/i)?.[1]?.toUpperCase();
  if (explicitCode && LOCAL_PLACES.some((place) => place.code === explicitCode)) return explicitCode;
  const match = LOCAL_PLACES.find((place) =>
    [place.code, place.city, place.ar, place.airport].some((candidate) =>
      candidate?.trim().toLowerCase() === query
    )
  );
  return match?.code ?? "";
}

export default function FlightSearchForm({ locale = "ar", onSearch }: Props) {
  const ar = locale === "ar";
  const am = locale === "am";
  const t = (a: string, e: string, m: string) => (ar ? a : am ? m : e);
  const dir = ar ? "rtl" : "ltr";
  const [tripType, setTripType] = useState<TripType>("round");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [originCode, setOriginCode] = useState("");
  const [destinationCode, setDestinationCode] = useState("");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [cabin, setCabin] = useState("economy");
  const [adults, setAdults] = useState(1);
  const [originPlaces, setOriginPlaces] = useState<Place[]>([]);
  const [destinationPlaces, setDestinationPlaces] = useState<Place[]>([]);
  const [activeField, setActiveField] = useState<"origin" | "destination" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!activeField) return;
    const query = (activeField === "origin" ? origin : destination).trim();
    const setList = activeField === "origin" ? setOriginPlaces : setDestinationPlaces;
    if (query.length < 1) {
      setList([]);
      return;
    }
    const local = matchLocal(query);
    setList(local);

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/flights/places?q=" + encodeURIComponent(query), {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await response.json();
        const remote = Array.isArray(data.places) ? (data.places as Place[]) : [];
        const merged = [...local];
        for (const p of remote) {
          if (!merged.some((m) => m.code === p.code)) merged.push(p);
        }
        setList(merged.slice(0, 12));
      } catch (cause) {
        if (!(cause instanceof DOMException && cause.name === "AbortError")) setList(local);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [origin, destination, activeField]);

  const today = new Date().toISOString().slice(0, 10);
  const inputStyle: CSSProperties = {
    width: "100%", minWidth: 0, border: "none", outline: "none",
    background: "transparent", color: NAVY, fontSize: 16, fontWeight: 700,
    textAlign: ar ? "right" : "left", padding: 0,
  };

  function choosePlace(field: "origin" | "destination", place: Place) {
    const label = place.city || place.airport || place.code;
    if (field === "origin") {
      setOrigin(label + " · " + place.code);
      setOriginCode(place.code);
      setOriginPlaces([]);
    } else {
      setDestination(label + " · " + place.code);
      setDestinationCode(place.code);
      setDestinationPlaces([]);
    }
    setActiveField(null);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    if (!origin.trim() || !destination.trim() || !departDate) {
      setError(t("اكتب مدينة الانطلاق والوصول وتاريخ المغادرة.", "Enter origin, destination and departure date.", "መነሻ፣ መድረሻና የመነሻ ቀን ያስገቡ።"));
      return;
    }
    // Recover a valid airport code when a user typed an exact known city,
    // airport name, or IATA code but the suggestion click did not commit it.
    const resolvedOriginCode = originCode || resolvePlaceCode(origin);
    const resolvedDestinationCode = destinationCode || resolvePlaceCode(destination);
    if (resolvedOriginCode) setOriginCode(resolvedOriginCode);
    if (resolvedDestinationCode) setDestinationCode(resolvedDestinationCode);
    if (!resolvedOriginCode || !resolvedDestinationCode) {
      setError(t("اختر مطاراً أو مدينة من قائمة الاقتراحات لكلا الحقلين، أو اكتب اسم مدينة معروفاً بالكامل.", "Select a city or airport suggestion for both fields, or enter a complete recognized city name.", "ለሁለቱም መስኮች ከጥቆማ ይምረጡ ወይም ሙሉ የከተማ ስም ያስገቡ።"));
      return;
    }
    if (resolvedOriginCode === resolvedDestinationCode) {
      setError(t("يجب أن يكون مطار الوصول مختلفاً عن مطار المغادرة.", "Origin and destination must be different.", "መነሻና መድረሻ የተለያዩ መሆን አለባቸው።"));
      return;
    }
    if (departDate < today) {
      setError(t("اختر تاريخ مغادرة اليوم أو تاريخاً لاحقاً.", "Choose today or a future departure date.", "ዛሬን ወይም ወደፊት ያለ ቀን ይምረጡ።"));
      return;
    }
    if (tripType === "round" && !returnDate) {
      setError(t("اختر تاريخ العودة.", "Choose a return date.", "የመመለሻ ቀን ይምረጡ።"));
      return;
    }
    if (tripType === "round" && returnDate <= departDate) {
      setError(t("يجب أن يكون تاريخ العودة بعد تاريخ المغادرة.", "Return date must be after departure.", "የመመለሻ ቀን ከመነሻ ቀን በኋላ መሆን አለበት።"));
      return;
    }
    setError("");
    const payload: SearchPayload = {
      tripType, origin: resolvedOriginCode, destination: resolvedDestinationCode,
      departDate, returnDate: tripType === "round" ? returnDate : "",
      cabin, adults,
    };
    if (onSearch) {
      onSearch(payload);
      return;
    }

    setLoading(true);
    try {
      const slices = [{ origin: originCode, destination: destinationCode, departure_date: departDate }];
      if (tripType === "round") {
        slices.push({ origin: destinationCode, destination: originCode, departure_date: returnDate });
      }
      const passengers = Array.from({ length: adults }, () => ({ type: "adult" as const }));
      const cabinClass = cabin.replace("-", "_");
      const response = await fetch("/api/flights/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slices, passengers, cabin_class: cabinClass }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : t("تعذر البحث عن الرحلات حالياً.", "Flight search is unavailable right now.", "በአሁኑ ጊዜ በረራ መፈለግ አልተቻለም።"));
      }
      const stored: StoredSearch = {
        offers: Array.isArray(data.offers) ? data.offers : [],
        liveMode: data.live_mode === true,
        search: { slices, passengers, cabin_class: cabinClass },
        summary: {
          origin: originCode, destination: destinationCode, depart: departDate,
          returnDate: tripType === "round" ? returnDate : "",
          tripType, adults, children: 0, infants: 0, cabin: cabinClass,
        },
      };
      sessionStorage.setItem("sakani-flight-search", JSON.stringify(stored));
      sessionStorage.removeItem("sakani-flight-selected-offer");
      window.location.assign("/" + locale + "/flights/results");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("حدث خطأ أثناء البحث. حاول مجدداً.", "Something went wrong. Please try again.", "ፍለጋው ላይ ስህተት ተፈጥሯል። እንደገና ይሞክሩ።"));
      setLoading(false);
    }
  }

  const placeOptions = (field: "origin" | "destination") => {
    const places = field === "origin" ? originPlaces : destinationPlaces;
    if (activeField !== field || places.length === 0) return null;
    return (
      <div role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border bg-white p-1 shadow-xl" style={{ borderColor: LINE }}>
        {places.map((place) => (
          <button key={field + place.code + place.airport} type="button" role="option" aria-selected={false}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choosePlace(field, place)}
            className="block w-full rounded-lg px-3 py-2 text-start text-sm hover:bg-slate-50">
            <span className="block font-bold text-slate-800">{place.city}</span>
            <span className="block text-xs text-slate-500">{place.airport} · {place.code}{place.country ? " · " + place.country : ""}</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div dir={dir} className="w-full pb-12" style={{ background: "#f4f6fb", color: NAVY }}>
      <section className="relative isolate overflow-hidden px-5 pb-24 pt-7 text-white" style={{ background: "linear-gradient(128deg, #101b3c 0%, #183b70 54%, #2868a8 100%)" }}>
        <div aria-hidden="true" className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -end-10 -top-14 h-44 w-44 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -start-20 bottom-0 h-48 w-48 rounded-full bg-sky-300/10 blur-2xl" />
        <div className="relative mx-auto max-w-md">
          <div className="flex items-center justify-between gap-3">
            <div className="rounded-2xl border border-white/20 bg-white/10 px-3 py-2 shadow-lg backdrop-blur-md">
              <SakaniLogo locale={locale} />
            </div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[11px] font-bold tracking-wide text-white/90 backdrop-blur-md">
              {t("رحلتك تبدأ من هنا", "YOUR JOURNEY STARTS HERE", "ጉዞዎ እዚህ ይጀምራል")}
            </span>
          </div>
          <div className="mt-8 max-w-sm">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-sky-200">{t("اكتشف العالم مع سكني", "EXPLORE THE WORLD WITH SAKANI", "ዓለምን ከሳካኒ ጋር ያግኙ")}</p>
            <h2 className="text-[30px] font-black leading-[1.25] tracking-tight">{t("إلى أين ستأخذك رحلتك القادمة؟", "Where will your next journey take you?", "ቀጣዩ ጉዞዎ ወዴት ይወስድዎታል?")}</h2>
            <p className="mt-3 max-w-xs text-sm leading-6 text-blue-100/90">{t("اكتشف وجهتك القادمة وقارن خيارات السفر بسهولة.", "Discover your next destination and compare flights with ease.", "ቀጣዩን መዳረሻዎን ያግኙና በረራዎችን በቀላሉ ያወዳድሩ።")}</p>
          </div>
        </div>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute bottom-7 end-5 h-28 w-28 rotate-[-18deg] text-white/10" fill="currentColor">
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
        </svg>
      </section>
      <form onSubmit={submit} className="relative mx-auto -mt-14 max-w-md rounded-3xl bg-white p-4" style={{ boxShadow: "0 20px 45px rgba(23,37,84,0.16)" }}>
        <div className="mb-4 flex gap-2">
          {(["round", "oneway"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={tripType === k} onClick={() => setTripType(k)}
              className="flex-1 rounded-full py-2 text-sm font-bold transition"
              style={tripType === k ? { background: NAVY, color: "#fff" } : { background: "#f0f3f9", color: MUTED }}>
              {k === "round" ? t("ذهاب وعودة", "Round trip", "ደርሶ መልስ") : t("ذهاب فقط", "One way", "አንድ መንገድ")}
            </button>
          ))}
        </div>
        <div className="relative rounded-2xl border" style={{ borderColor: LINE }}>
          <div className="relative px-4 py-3">
            <p className="text-xs font-semibold" style={{ color: MUTED }}>{t("من", "From", "ከ")}</p>
            <input dir="ltr" style={{ ...inputStyle, direction: "ltr", textAlign: "left", unicodeBidi: "plaintext" }} value={origin} onFocus={() => setActiveField("origin")}
              onChange={(e) => { setOrigin(e.target.value); setOriginCode(""); setActiveField("origin"); }}
              placeholder={t("المدينة أو المطار", "City or airport", "ከተማ ወይም አየር ማረፊያ")} autoComplete="off" />
            {placeOptions("origin")}
          </div>
          <div className="mx-4 border-t" style={{ borderColor: LINE }} />
          <div className="relative px-4 py-3">
            <p className="text-xs font-semibold" style={{ color: MUTED }}>{t("إلى", "To", "ወደ")}</p>
            <input dir="ltr" style={{ ...inputStyle, direction: "ltr", textAlign: "left", unicodeBidi: "plaintext" }} value={destination} onFocus={() => setActiveField("destination")}
              onChange={(e) => { setDestination(e.target.value); setDestinationCode(""); setActiveField("destination"); }}
              placeholder={t("المدينة أو المطار", "City or airport", "ከተማ ወይም አየር ማረፊያ")} autoComplete="off" />
            {placeOptions("destination")}
          </div>
          <button type="button" aria-label={t("تبديل المدن", "Swap cities", "ከተሞችን ቀያይር")}
            onClick={() => { const text = origin; const code = originCode; setOrigin(destination); setOriginCode(destinationCode); setDestination(text); setDestinationCode(code); }}
            className="absolute top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-base font-bold"
            style={{ insetInlineEnd: 14, border: `1px solid ${LINE}`, color: BLUE, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>⇅</button>
        </div>
        <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-2xl border" style={{ borderColor: LINE }}>
          <div className="px-4 py-3">
            <p className="text-xs font-semibold" style={{ color: MUTED }}>{t("المغادرة", "Departure", "መነሻ")}</p>
            <input type="date" lang="en-GB" dir="ltr" min={today} value={departDate} onChange={(e) => setDepartDate(e.target.value)} style={{ ...inputStyle, direction: "ltr", textAlign: "left" }} />
          </div>
          {tripType === "round" ? <div className="border-s px-4 py-3" style={{ borderColor: LINE }}>
            <p className="text-xs font-semibold" style={{ color: MUTED }}>{t("العودة", "Return", "መመለሻ")}</p>
            <input type="date" lang="en-GB" dir="ltr" min={departDate || today} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} style={{ ...inputStyle, direction: "ltr", textAlign: "left" }} />
          </div> : <div />}
        </div>
        <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-2xl border" style={{ borderColor: LINE }}>
          <div className="px-4 py-3">
            <p className="text-xs font-semibold" style={{ color: MUTED }}>{t("المسافرون", "Travellers", "ተጓዦች")}</p>
            <select value={adults} onChange={(e) => setAdults(Number(e.target.value))} style={{ ...inputStyle, appearance: "auto" }}>
              {[1,2,3,4,5,6,7,8,9].map((n) => <option key={n} value={n}>{n} {t("بالغ", "adult", "ጎልማሳ")}</option>)}
            </select>
          </div>
          <div className="border-s px-4 py-3" style={{ borderColor: LINE }}>
            <p className="text-xs font-semibold" style={{ color: MUTED }}>{t("الدرجة", "Class", "ክፍል")}</p>
            <select value={cabin} onChange={(e) => setCabin(e.target.value)} style={{ ...inputStyle, appearance: "auto" }}>
              <option value="economy">{t("اقتصادية", "Economy", "ኢኮኖሚ")}</option>
              <option value="premium-economy">{t("اقتصادية مميزة", "Premium economy", "ፕሪሚየም")}</option>
              <option value="business">{t("رجال الأعمال", "Business", "ቢዝነስ")}</option>
              <option value="first">{t("الأولى", "First", "አንደኛ")}</option>
            </select>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        <button type="submit" disabled={loading}
          className="mt-4 w-full rounded-2xl py-4 text-base font-extrabold text-white transition active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
          style={{ background: `linear-gradient(90deg, #3b4a9f, ${BLUE})`, boxShadow: "0 10px 22px rgba(59,74,159,0.3)" }}>
          {loading ? t("جارٍ البحث...", "Searching...", "በመፈለግ ላይ...") : t("ابحث عن رحلات", "Search flights", "በረራ ፈልግ")}
        </button>
      </form>
      <section className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2 px-4 text-center text-xs font-semibold" style={{ color: MUTED }}>
        <p>{t("بدون تسجيل", "No sign-up", "ያለ ምዝገባ")}</p>
        <p>{t("مقارنة فورية", "Live search", "ፈጣን ንጽጽር")}</p>
        <p>{t("تذكرة بالإيميل والواتساب", "Ticket by email & WhatsApp", "ትኬት በኢሜልና በዋትሳአፕ")}</p>
      </section>
      <section className="mx-auto mt-8 max-w-md px-4">
        <h3 className="mb-3 text-lg font-extrabold">{t("وجهات رائجة", "Popular destinations", "ታዋቂ መዳረሻዎች")}</h3>
        <div className="grid grid-cols-2 gap-3">
          {destinations.map((d) => (
            <button key={d.code} type="button" onClick={() => { setDestination(d.code); setDestinationCode(d.code); setDestinationPlaces([]); setActiveField(null); }}
              className="flex h-48 flex-col justify-between overflow-hidden rounded-2xl p-4 text-white"
              style={{ background: `linear-gradient(170deg, ${d.from}, ${d.to})`, textAlign: ar ? "right" : "left", boxShadow: "0 10px 24px rgba(23,37,84,0.15)" }}>
              <span className="text-xl font-extrabold">{t(d.ar, d.en, d.am)}<small className="block text-xs font-semibold opacity-90">{d.code}</small></span>
              <span className="rounded-xl py-2 text-center text-xs font-bold" style={{ background: "rgba(255,255,255,0.18)" }}>{t("احجز رحلة", "Book flight", "በረራ ያስይዙ")}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
