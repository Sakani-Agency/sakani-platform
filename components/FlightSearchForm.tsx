"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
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
  children?: number;
  infants?: number;
};

type Props = { locale?: Locale; onSearch?: (payload: SearchPayload) => void };
type Place = { city: string; airport: string; code: string; country?: string };
type Offer = { id: string; total_amount: string; total_currency: string; owner: { name: string }; slices: unknown[] };

type StoredSearch = {
  offers: Offer[];
  liveMode: boolean;
  search: {
    slices: { origin: string; destination: string; departure_date: string }[];
    passengers: { type: "adult" | "child" | "infant_without_seat" }[];
    cabin_class: string;
  };
  summary: {
    origin: string;
    destination: string;
    depart: string;
    returnDate: string;
    tripType: string;
    adults: number;
    children: number;
    infants: number;
    cabin: string;
  };
};

const BLUE = "#1e56a0";
const NAVY = "#0f172a";
const MUTED = "#64748b";
const LINE = "#e2e8f0";

const DESTINATIONS = [
  { code: "DXB", ar: "دبي", en: "Dubai", am: "ዱባይ", tagAr: "الأكثر طلباً", tagEn: "Popular", tagAm: "ታዋቂ", from: "#0284c7", to: "#0369a1" },
  { code: "JED", ar: "جدة", en: "Jeddah", am: "ጅዳ", tagAr: "رحلات مباشرة", tagEn: "Direct", tagAm: "ቀጥታ", from: "#d97706", to: "#9a3412" },
  { code: "IST", ar: "إسطنبول", en: "Istanbul", am: "ኢስታንቡል", tagAr: "عروض مميزة", tagEn: "Best Deals", tagAm: "ምርጥ ቅናሽ", from: "#dc2626", to: "#7f1d1d" },
  { code: "CAI", ar: "القاهرة", en: "Cairo", am: "ካይሮ", tagAr: "وجهة مميزة", tagEn: "Trending", tagAm: "ተመራጭ", from: "#059669", to: "#064e3b" },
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
  { city: "Abu Dhabi", ar: "أبوظبي", airport: "Zayed International", code: "AUH", country: "United Arab Emirates" },
  { city: "Kuwait", ar: "الكويت", airport: "Kuwait International", code: "KWI", country: "Kuwait" },
];

function matchLocal(query: string): Place[] {
  const q = query.trim().toLowerCase();
  if (!q) return LOCAL_PLACES.slice(0, 6);
  return LOCAL_PLACES
    .filter((p) => [p.city, p.ar, p.country, p.code, p.airport].some((v) => v?.toLowerCase().includes(q)))
    .slice(0, 12);
}

function resolvePlaceCode(value: string): string {
  const query = value.trim().toLowerCase();
  if (!query) return "";
  const explicitCode = query.match(/(?:·|\s)\s*([a-z]{3})$/i)?.[1]?.toUpperCase();
  if (explicitCode && LOCAL_PLACES.some((place) => place.code === explicitCode)) return explicitCode;
  if (/^[a-z]{3}$/i.test(query)) return query.toUpperCase();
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
  const [origin, setOrigin] = useState("Addis Ababa · ADD");
  const [destination, setDestination] = useState("");
  const [originCode, setOriginCode] = useState("ADD");
  const [destinationCode, setDestinationCode] = useState("");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [cabin, setCabin] = useState("economy");

  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [showTravellersMenu, setShowTravellersMenu] = useState(false);

  const [originPlaces, setOriginPlaces] = useState<Place[]>([]);
  const [destinationPlaces, setDestinationPlaces] = useState<Place[]>([]);
  const [activeField, setActiveField] = useState<"origin" | "destination" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (formRef.current && !formRef.current.contains(event.target as Node)) {
        setActiveField(null);
        setShowTravellersMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!activeField) return;
    const query = (activeField === "origin" ? origin : destination).trim();
    const setList = activeField === "origin" ? setOriginPlaces : setDestinationPlaces;
    const local = matchLocal(query);
    setList(local);

    if (query.length < 2) return;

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
    width: "100%",
    minWidth: 0,
    border: "none",
    outline: "none",
    background: "transparent",
    color: NAVY,
    fontSize: 15,
    fontWeight: 700,
    padding: 0,
  };

  function choosePlace(field: "origin" | "destination", place: Place) {
    const label = (ar && (place as LocalPlace).ar ? (place as LocalPlace).ar : place.city) || place.airport || place.code;
    if (field === "origin") {
      setOrigin(`${label} · ${place.code}`);
      setOriginCode(place.code);
      setOriginPlaces([]);
    } else {
      setDestination(`${label} · ${place.code}`);
      setDestinationCode(place.code);
      setDestinationPlaces([]);
    }
    setActiveField(null);
    setError("");
  }

  function handleSwap() {
    const prevOrigin = origin;
    const prevOriginCode = originCode;
    setOrigin(destination);
    setOriginCode(destinationCode);
    setDestination(prevOrigin);
    setDestinationCode(prevOriginCode);
    setError("");
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    if (!origin.trim() || !destination.trim() || !departDate) {
      setError(t("يرجى إدخال مدينة المغادرة والوصول وتاريخ السفر.", "Please enter origin, destination, and departure date.", "መነሻ፣ መድረሻና የመነሻ ቀን ያስገቡ።"));
      return;
    }

    const resolvedOrigin = originCode || resolvePlaceCode(origin);
    const resolvedDest = destinationCode || resolvePlaceCode(destination);

    if (resolvedOrigin) setOriginCode(resolvedOrigin);
    if (resolvedDest) setDestinationCode(resolvedDest);

    if (!resolvedOrigin || !resolvedDest) {
      setError(t("يرجى اختيار المطار من القائمة المنسدلة لكلا الحقلين.", "Please select an airport from the dropdown list for both fields.", "ለሁለቱም መስኮች ከዝርዝሩ ውስጥ አየር ማረፊያ ይምረጡ።"));
      return;
    }

    if (resolvedOrigin === resolvedDest) {
      setError(t("يجب أن يختلف مطار الوصول عن مطار المغادرة.", "Origin and destination airports must be different.", "መነሻና መድረሻ የተለያዩ መሆን አለባቸው።"));
      return;
    }

    if (departDate < today) {
      setError(t("اختر تاريخ مغادرة اليوم أو تاريخاً مستقبلياً.", "Choose today or a future departure date.", "ዛሬን ወይም ወደፊት ያለ ቀን ይምረጡ።"));
      return;
    }

    if (tripType === "round" && !returnDate) {
      setError(t("يرجى اختيار تاريخ العودة.", "Please select a return date.", "የመመለሻ ቀን ይምረጡ።"));
      return;
    }

    if (tripType === "round" && returnDate < departDate) {
      setError(t("يجب أن يكون تاريخ العودة في نفس يوم المغادرة أو بعده.", "Return date must be on or after departure date.", "የመመለሻ ቀን ከመነሻ ቀን በኋላ መሆን አለበት።"));
      return;
    }

    setError("");
    const payload: SearchPayload = {
      tripType,
      origin: resolvedOrigin,
      destination: resolvedDest,
      departDate,
      returnDate: tripType === "round" ? returnDate : "",
      cabin,
      adults,
      children,
      infants,
    };

    if (onSearch) {
      onSearch(payload);
      return;
    }

    setLoading(true);
    try {
      const slices = [{ origin: resolvedOrigin, destination: resolvedDest, departure_date: departDate }];
      if (tripType === "round") {
        slices.push({ origin: resolvedDest, destination: resolvedOrigin, departure_date: returnDate });
      }

      const passengers: { type: "adult" | "child" | "infant_without_seat" }[] = [
        ...Array.from({ length: adults }, () => ({ type: "adult" as const })),
        ...Array.from({ length: children }, () => ({ type: "child" as const })),
        ...Array.from({ length: infants }, () => ({ type: "infant_without_seat" as const })),
      ];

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
          origin: resolvedOrigin,
          destination: resolvedDest,
          depart: departDate,
          returnDate: tripType === "round" ? returnDate : "",
          tripType,
          adults,
          children,
          infants,
          cabin: cabinClass,
        },
      };

      sessionStorage.setItem("sakani-flight-search", JSON.stringify(stored));
      sessionStorage.removeItem("sakani-flight-selected-offer");
      window.location.assign(`/${locale}/flights/results`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("حدث خطأ أثناء البحث. حاول مجدداً.", "Something went wrong. Please try again.", "ፍለጋው ላይ ስህተት ተፈጥሯል። እንደገና ይሞክሩ።"));
      setLoading(false);
    }
  }

  const placeOptions = (field: "origin" | "destination") => {
    const places = field === "origin" ? originPlaces : destinationPlaces;
    if (activeField !== field || places.length === 0) return null;
    return (
      <div
        role="listbox"
        className="absolute inset-x-0 top-full z-40 mt-2 max-h-64 overflow-y-auto rounded-2xl border bg-white p-1.5 shadow-2xl"
        style={{ borderColor: LINE }}
      >
        {places.map((place) => {
          const localMatch = place as LocalPlace;
          return (
            <button
              key={field + place.code + place.airport}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => choosePlace(field, place)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-start transition hover:bg-blue-50/70"
            >
              <div>
                <span className="block text-sm font-bold text-slate-900">
                  {ar && localMatch.ar ? `${localMatch.ar} (${place.city})` : place.city}
                </span>
                <span className="block text-xs text-slate-500">
                  {place.airport} {place.country ? `· ${place.country}` : ""}
                </span>
              </div>
              <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-extrabold text-slate-700">
                {place.code}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  const totalPassengers = adults + children + infants;
  const cabinLabels: Record<string, string> = {
    economy: t("اقتصادية", "Economy", "ኢኮኖሚ"),
    "premium-economy": t("اقتصادية مميزة", "Premium", "ፕሪሚየም"),
    business: t("رجال الأعمال", "Business", "ቢዝነስ"),
    first: t("الأولى", "First", "አንደኛ"),
  };

  return (
    <div dir={dir} className="min-h-screen w-full pb-16" style={{ background: "#f8fafc", color: NAVY }}>
      <section
        className="relative isolate overflow-hidden px-4 pb-28 pt-8 text-white sm:px-8"
        style={{ background: "linear-gradient(135deg, #09132c 0%, #163a70 55%, #1e56a0 100%)" }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -start-24 bottom-0 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 shadow-lg backdrop-blur-md">
              <SakaniLogo locale={locale} />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-sky-100 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>{t("حجوزات فورية · دعم 24/7", "Instant Booking · 24/7 Support", "ፈጣን ቦታ ማስያዝ")}</span>
            </div>
          </div>

          <div className="mt-10 max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-sky-300">
              {t("منصة سكني للطيران والسفر", "SAKANI FLIGHTS & TRAVEL", "ሳካኒ በረራዎች")}
            </p>
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">
              {t("احجز رحلتك القادمة بأفضل الأسعار العالمية", "Compare and book flights worldwide with ease", "ቀጣዩን በረራዎን በምርጥ ዋጋ ያስይዙ")}
            </h1>
            <p className="mt-3 text-sm leading-6 text-blue-100/90 sm:text-base">
              {t(
                "قارن بين مئات شركات الطيران العالمية واحصل على تذكرتك فوراً عبر البريد الإلكتروني والواتساب.",
                "Compare hundreds of global airlines and receive your e-ticket instantly via email and WhatsApp.",
                "በመቶዎች የሚቆጠሩ ዓለም አቀፍ አየር መንገዶችን ያወዳድሩና ትኬትዎን ወዲያውኑ ያግኙ።"
              )}
            </p>
          </div>
        </div>
      </section>

      <form
        ref={formRef}
        onSubmit={submit}
        className="relative mx-auto -mt-16 max-w-5xl rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xl sm:p-6"
        style={{ boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.18)" }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full bg-slate-100 p-1">
            {(["round", "oneway"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={tripType === k}
                onClick={() => setTripType(k)}
                className="rounded-full px-4 py-1.5 text-xs font-bold transition sm:text-sm"
                style={
                  tripType === k
                    ? { background: NAVY, color: "#fff", boxShadow: "0 2px 6px rgba(15,23,42,0.2)" }
                    : { color: MUTED }
                }
              >
                {k === "round" ? t("ذهاب وعودة", "Round trip", "ደርሶ መልስ") : t("ذهاب فقط", "One way", "አንድ መንገድ")}
              </button>
            ))}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTravellersMenu((prev) => !prev)}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 sm:text-sm"
            >
              <span>
                {totalPassengers}{" "}
                {totalPassengers === 1
                  ? t("مسافر", "Traveller", "ተጓዥ")
                  : t("مسافرين", "Travellers", "ተጓዦች")}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-blue-700">{cabinLabels[cabin]}</span>
              <span className="text-[10px] text-slate-500">▼</span>
            </button>

            {showTravellersMenu && (
              <div
                className="absolute end-0 top-full z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl"
                style={{ minWidth: 280 }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{t("بالغون", "Adults", "ጎልማሶች")}</p>
                      <p className="text-xs text-slate-500">{t("+12 سنة", "12+ years", "12+ ዓመት")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAdults((v) => Math.max(1, v - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 font-bold hover:bg-slate-100"
                      >
                        -
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{adults}</span>
                      <button
                        type="button"
                        onClick={() => setAdults((v) => Math.min(9, v + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 font-bold hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{t("أطفال", "Children", "ልጆች")}</p>
                      <p className="text-xs text-slate-500">{t("2 - 11 سنة", "2 - 11 years", "2 - 11 ዓመት")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setChildren((v) => Math.max(0, v - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 font-bold hover:bg-slate-100"
                      >
                        -
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{children}</span>
                      <button
                        type="button"
                        onClick={() => setChildren((v) => Math.min(6, v + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 font-bold hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{t("رضع", "Infants", "ጨቅላ ሕፃናት")}</p>
                      <p className="text-xs text-slate-500">{t("أقل من سنتين", "Under 2 years", "ከ2 ዓመት በታች")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInfants((v) => Math.max(0, v - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 font-bold hover:bg-slate-100"
                      >
                        -
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{infants}</span>
                      <button
                        type="button"
                        onClick={() => setInfants((v) => Math.min(adults, v + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 font-bold hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="mb-2 text-xs font-bold text-slate-500">{t("درجة السفر", "Cabin Class", "የበረራ ክፍል")}</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.entries(cabinLabels).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setCabin(key)}
                          className={`rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                            cabin === key ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowTravellersMenu(false)}
                    className="mt-2 w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white"
                  >
                    {t("تأكيد", "Done", "ተጠናቋል")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative grid grid-cols-1 rounded-2xl border border-slate-200 bg-slate-50/40 sm:grid-cols-2 lg:col-span-6">
            <div className="relative px-4 py-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {t("مطار المغادرة", "From", "መነሻ")}
              </label>
              <input
                value={origin}
                onFocus={() => setActiveField("origin")}
                onChange={(e) => {
                  setOrigin(e.target.value);
                  setOriginCode("");
                  setActiveField("origin");
                }}
                placeholder={t("المدينة أو رمز المطار (مثال: ADD)", "City or airport (e.g. ADD)", "ከተማ ወይም አየር ማረፊያ")}
                autoComplete="off"
                style={inputStyle}
                className="mt-0.5"
              />
              {placeOptions("origin")}
            </div>

            <div className="relative border-t border-slate-200 px-4 py-3 sm:border-s sm:border-t-0">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {t("مطار الوصول", "To", "መድረሻ")}
              </label>
              <input
                value={destination}
                onFocus={() => setActiveField("destination")}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setDestinationCode("");
                  setActiveField("destination");
                }}
                placeholder={t("إلى أين تريد السفر؟", "Where to?", "ወዴት መሄድ ይፈልጋሉ?")}
                autoComplete="off"
                style={inputStyle}
                className="mt-0.5"
              />
              {placeOptions("destination")}
            </div>

            <button
              type="button"
              onClick={handleSwap}
              aria-label={t("تبديل الوجهات", "Swap origin and destination", "መነሻና መድረሻ ቀያይር")}
              className="absolute left-1/2 top-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-blue-700 shadow-md transition hover:scale-105 hover:bg-blue-50"
            >
              ⇄
            </button>
          </div>

          <div className="grid grid-cols-2 rounded-2xl border border-slate-200 bg-slate-50/40 lg:col-span-4">
            <div className="px-4 py-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {t("تاريخ المغادرة", "Departure", "የመነሻ ቀን")}
              </label>
              <input
                type="date"
                min={today}
                value={departDate}
                onChange={(e) => {
                  setDepartDate(e.target.value);
                  if (returnDate && e.target.value > returnDate) {
                    setReturnDate("");
                  }
                }}
                style={inputStyle}
                className="mt-0.5"
              />
            </div>

            <div className="border-s border-slate-200 px-4 py-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {t("تاريخ العودة", "Return", "የመመለሻ ቀን")}
              </label>
              {tripType === "round" ? (
                <input
                  type="date"
                  min={departDate || today}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  style={inputStyle}
                  className="mt-0.5"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setTripType("round")}
                  className="mt-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  {t("+ إضافة عودة", "+ Add return", "+ መመለሻ ጨምር")}
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="flex h-full min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-extrabold text-white shadow-lg transition hover:opacity-95 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
              style={{ background: `linear-gradient(135deg, #1d4ed8, ${BLUE})` }}
            >
              {loading ? (
                <span>{t("جارٍ البحث...", "Searching...", "በመፈለግ ላይ...")}</span>
              ) : (
                <>
                  <span>{t("بحث", "Search", "ፈልግ")}</span>
                  <span>✈</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}
      </form>

      <section className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-4 px-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-600">⚡</span>
          <div>
            <p className="text-sm font-bold text-slate-900">{t("حجز سريع بدون تعقيد", "Fast & Seamless Booking", "ፈጣን ቦታ ማስያዝ")}</p>
            <p className="text-xs text-slate-500">{t("احجز رحلتك كضيف أو بحسابك في دقائق", "Book as a guest or member in minutes", "በደቂቃዎች ውስጥ ያስይዙ")}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">✓</span>
          <div>
            <p className="text-sm font-bold text-slate-900">{t("أسعار شفافة ومباشرة", "Transparent Live Fares", "ግልጽ የቀጥታ ዋጋዎች")}</p>
            <p className="text-xs text-slate-500">{t("مقارنة شاملة لأفضل خطوط الطيران", "Compare top international airlines", "ምርጥ አየር መንገዶችን ያወዳድሩ")}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">✉</span>
          <div>
            <p className="text-sm font-bold text-slate-900">{t("تأكيد فوري عبر الواتساب", "Instant WhatsApp & Email", "ወዲያውኑ በዋትሳአፕ")}</p>
            <p className="text-xs text-slate-500">{t("استلم تفاصيل حجزك وتذكرتك مباشرة", "Receive booking details directly", "ዝርዝሮችን በቀጥታ ይቀበሉ")}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-5xl px-4">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
              {t("وجهات رائجة من أديس أبابا", "Popular Destinations", "ታዋቂ መዳረሻዎች")}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {t("اختر وجهتك المفضلة لبدء البحث فوراً", "Click a destination to fill your search", "ፍለጋ ለመጀመር መዳረሻ ይምረጡ")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((d) => (
            <button
              key={d.code}
              type="button"
              onClick={() => {
                const label = ar ? d.ar : am ? d.am : d.en;
                setDestination(`${label} · ${d.code}`);
                setDestinationCode(d.code);
                setDestinationPlaces([]);
                setActiveField(null);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group relative flex h-52 flex-col justify-between overflow-hidden rounded-3xl p-5 text-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
              style={{
                background: `linear-gradient(160deg, ${d.from}, ${d.to})`,
                textAlign: ar ? "right" : "left",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold backdrop-blur-sm">
                  {t(d.tagAr, d.tagEn, d.tagAm)}
                </span>
                <span className="text-xs font-extrabold tracking-widest opacity-80">{d.code}</span>
              </div>

              <div>
                <h3 className="text-2xl font-black">{t(d.ar, d.en, d.am)}</h3>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold backdrop-blur-sm transition group-hover:bg-white group-hover:text-slate-900">
                  <span>{t("استكشف الرحلات", "Explore flights", "በረራዎችን ይመልከቱ")}</span>
                  <span>{ar ? "←" : "→"}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}