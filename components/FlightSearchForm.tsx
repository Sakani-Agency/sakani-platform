"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import SakaniLogo from "@/components/SakaniLogo";

type Locale = "ar" | "en" | "am";
type TripType = "round" | "oneway";

type SearchPayload = {
  tripType: TripType;
  origin: string;
  destination: string;
  departDate: string;
  returnDate: string;
  cabin: string;
  adults: number;
};

type Props = {
  locale?: Locale;
  onSearch?: (payload: SearchPayload) => void;
};

const C = {
  navy: "#172554",
  blue: "#3b4a9f",
  sky: "#2f64b0",
  skyLight: "#6f9fd8",
  muted: "#7b879c",
  line: "#e3e8f3",
  bg: "#eef1fa",
};

const heroBg: CSSProperties = {
  background: `linear-gradient(180deg, ${C.sky} 0%, ${C.skyLight} 100%)`,
};

const destinations = [
  { code: "DXB", ar: "دبي", en: "Dubai", am: "ዱባይ", bg: "linear-gradient(160deg,#7fc0e8,#1d5c8f)" },
  { code: "JED", ar: "جدة", en: "Jeddah", am: "ጅዳ", bg: "linear-gradient(160deg,#f3b56b,#a84f24)" },
];

export default function FlightSearchForm({ locale = "ar", onSearch }: Props) {
  const ar = locale === "ar";
  const am = locale === "am";
  const t = (a: string, e: string, m: string) => (ar ? a : am ? m : e);
  const dir = ar ? "rtl" : "ltr";

  const [tripType, setTripType] = useState<TripType>("round");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [cabin, setCabin] = useState("economy");
  const [adults, setAdults] = useState(1);
  const [error, setError] = useState("");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!origin.trim() || !destination.trim() || !departDate) {
      setError(t("اكتب مدينة الانطلاق والوصول وتاريخ المغادرة.", "Enter origin, destination and departure date.", "መነሻ፣ መድረሻና የመነሻ ቀን ያስገቡ።"));
      return;
    }
    if (tripType === "round" && !returnDate) {
      setError(t("اختر تاريخ العودة.", "Choose a return date.", "የመመለሻ ቀን ይምረጡ።"));
      return;
    }
    setError("");
    const payload = { tripType, origin: origin.trim(), destination: destination.trim(), departDate, returnDate, cabin, adults };
    if (onSearch) onSearch(payload);
    else window.location.assign(`/${locale}/flights/results`);
  }

  const field = "w-full min-w-0 bg-transparent text-base font-bold outline-none placeholder:text-[#a6b0c2]";
  const card: CSSProperties = { border: `1px solid ${C.line}`, borderRadius: 16, background: "#f7f9fd", padding: "10px 14px" };
  const label = "block text-xs font-semibold text-[#7b879c]";

  return (
    <div dir={dir} className="w-full pb-10" style={{ background: C.bg, color: C.navy }}>
      {/* Hero */}
      <section className="px-5 pb-24 pt-6 text-white" style={heroBg}>
        <div className="mx-auto max-w-md">
          <SakaniLogo locale={locale} />
          <h2 className="mt-6 text-3xl font-extrabold leading-tight">
            {t("إلى أين ستسافر اليوم؟", "Where will you fly today?", "ዛሬ ወዴት ይበራሉ?")}
          </h2>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto mt-4 h-24 w-24 -rotate-45 opacity-95" fill="#ffffff">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
          </svg>
        </div>
      </section>

      {/* Search card */}
      <form onSubmit={submit} className="relative mx-auto -mt-16 max-w-md rounded-3xl bg-white p-4 shadow-xl" style={{ boxShadow: "0 18px 40px rgba(23,37,84,0.18)" }}>
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl p-1" style={{ background: C.bg }}>
          {(["round", "oneway"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTripType(k)}
              aria-pressed={tripType === k}
              className="rounded-lg py-2.5 text-sm font-bold transition"
              style={tripType === k ? { background: "#fff", color: C.blue, boxShadow: "0 2px 6px rgba(0,0,0,0.08)" } : { color: C.muted }}
            >
              {k === "round" ? t("ذهاب وعودة", "Round trip", "ደርሶ መልስ") : t("ذهاب فقط", "One way", "አንድ መንገድ")}
            </button>
          ))}
        </div>

        {/* From / To with swap */}
        <div className="relative grid gap-3">
          <label style={card}>
            <span className={label}>{t("من", "From", "ከ")}</span>
            <input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder={t("المدينة أو المطار", "City or airport", "ከተማ ወይም አየር ማረፊያ")} className={field} style={{ color: C.navy }} />
          </label>
          <button
            type="button"
            aria-label={t("تبديل", "Swap", "ቀያይር")}
            onClick={() => { const o = origin; setOrigin(destination); setDestination(o); }}
            className="absolute left-1/2 top-1/2 z-10 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white text-lg font-bold shadow"
            style={{ border: `1px solid ${C.line}`, color: C.blue }}
          >
            ⇅
          </button>
          <label style={card}>
            <span className={label}>{t("إلى", "To", "ወደ")}</span>
            <input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder={t("المدينة أو المطار", "City or airport", "ከተማ ወይም አየር ማረፊያ")} className={field} style={{ color: C.navy }} />
          </label>
        </div>

        {/* Dates and class */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label style={card}>
            <span className={label}>{t("المغادرة", "Departure", "መነሻ")}</span>
            <input type="date" value={departDate} onChange={(e) => setDepartDate(e.target.value)} className={field} style={{ color: C.navy }} />
          </label>
          {tripType === "round" ? (
            <label style={card}>
              <span className={label}>{t("العودة", "Return", "መመለሻ")}</span>
              <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={field} style={{ color: C.navy }} />
            </label>
          ) : <div />}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <label style={card}>
            <span className={label}>{t("الدرجة", "Class", "ክፍል")}</span>
            <select value={cabin} onChange={(e) => setCabin(e.target.value)} className={field} style={{ color: C.navy }}>
              <option value="economy">{t("اقتصادية", "Economy", "ኢኮኖሚ")}</option>
              <option value="premium-economy">{t("اقتصادية مميزة", "Premium economy", "ፕሪሚየም")}</option>
              <option value="business">{t("رجال الأعمال", "Business", "ቢዝነስ")}</option>
              <option value="first">{t("الأولى", "First", "አንደኛ")}</option>
            </select>
          </label>
          <label style={card}>
            <span className={label}>{t("المسافرون", "Travellers", "ተጓዦች")}</span>
            <select value={adults} onChange={(e) => setAdults(Number(e.target.value))} className={field} style={{ color: C.navy }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n} {t("بالغ", "adult", "ጎልማሳ")}</option>)}
            </select>
          </label>
        </div>

        {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}

        <button
          type="submit"
          className="mt-4 w-full rounded-2xl py-4 text-base font-extrabold text-white transition active:scale-[0.99]"
          style={{ background: `linear-gradient(90deg, ${C.blue}, ${C.sky})`, boxShadow: "0 10px 22px rgba(59,74,159,0.35)" }}
        >
          {t("ابحث عن رحلات", "Search flights", "በረራ ፈልግ")}
        </button>
      </form>

      {/* Popular destinations */}
      <section className="mx-auto mt-8 max-w-md px-4">
        <h3 className="mb-3 text-lg font-extrabold">{t("وجهات رائجة", "Popular destinations", "ታዋቂ መዳረሻዎች")}</h3>
        <div className="grid grid-cols-2 gap-3">
          {destinations.map((d) => (
            <button
              key={d.code}
              type="button"
              onClick={() => setDestination(d.code)}
              className="flex h-44 flex-col justify-between rounded-2xl p-3 text-white shadow-md"
              style={{ background: d.bg, textAlign: ar ? "right" : "left" }}
            >
              <span className="text-lg font-extrabold">
                {t(d.ar, d.en, d.am)}
                <small className="block text-xs font-semibold opacity-90">{d.code}</small>
              </span>
              <span className="rounded-lg py-2 text-center text-xs font-bold" style={{ background: C.blue }}>
                {t("احجز رحلة", "Book flight", "በረራ ያስይዙ")}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
