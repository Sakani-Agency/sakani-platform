"use client";

import SakaniLogo from "@/components/SakaniLogo";
import { useEffect, useState } from "react";

type Segment = { departing_at: string; arriving_at: string; operating_carrier?: { name?: string }; marketing_carrier?: { name?: string }; marketing_carrier_flight_number?: string; origin?: { iata_code?: string }; destination?: { iata_code?: string } };
type Offer = { id: string; total_amount: string; total_currency: string; owner: { name: string }; slices: { duration?: string; segments: Segment[] }[] };
type SearchState = { offers: Offer[]; liveMode: boolean; search: { slices: { origin: string; destination: string; departure_date: string }[]; passengers: { type?: string; age?: number }[]; cabin_class: string }; summary: { origin: string; destination: string; depart: string; returnDate: string; tripType: string; adults: number; children: number; infants: number; cabin: string } };

export default function FlightResults({ locale }: { locale: string }) {
  const ar = locale === "ar", am = locale === "am";
  const t = (a: string, e: string, m: string) => ar ? a : am ? m : e;
  const [state, setState] = useState<SearchState | null>(null);
  const [sort, setSort] = useState<"best" | "price" | "fast">("best");
  const [direct, setDirect] = useState(false);
  const [airlines, setAirlines] = useState<string[]>([]);
  const [slot, setSlot] = useState<number | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    try { const raw = sessionStorage.getItem("sakani-flight-search"); if (raw) setState(JSON.parse(raw) as SearchState); }
    catch { setError(t("تعذر تحميل نتائج البحث.", "Could not load flight results.", "የበረራ ውጤቶችን ማምጣት አልተቻለም።")); }
  }, [locale]);

  // Duffel returns ISO 8601 durations such as P1DT2H30M
  const minutes = (o: Offer) => o.slices.reduce((sum, s) => {
    const m = s.duration?.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/);
    return sum + (m ? Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0);
  }, 0);
  const all = state?.offers ?? [];
  const minPrice = Math.min(...all.map(o => Number(o.total_amount)));
  const minTime = Math.min(...all.map(minutes));
  const score = (o: Offer) => Number(o.total_amount) / (minPrice || 1) + minutes(o) / (minTime || 1);
  const by = { best: score, price: (o: Offer) => Number(o.total_amount), fast: minutes };
  const offers = all.filter(o =>
    (!direct || o.slices.every(s => s.segments.length === 1)) &&
    (!airlines.length || airlines.includes(o.owner.name)) &&
    (slot === null || Math.floor(Number(o.slices[0]?.segments[0]?.departing_at.slice(11, 13)) / 6) === slot)
  ).sort((a, b) => by[sort](a) - by[sort](b));

  const lang = ar ? "ar-EG" : am ? "am-ET" : "en-GB";
  const date = (v: string) => new Date(v.slice(0, 10) + "T12:00:00").toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" });
  const clock = (v: string) => v.slice(11, 16);
  const length = (n: number) => n ? Math.floor(n / 60) + t("س ", "h ", "ሰ ") + (n % 60) + t("د", "m", "ደ") : "";
  const money = (o: Offer) => Number(o.total_amount).toLocaleString("en-US") + " " + o.total_currency;
  const selectFlight = (offer: Offer) => { sessionStorage.setItem("sakani-flight-selected-offer", offer.id); window.location.assign("/" + locale + "/flights/passengers"); };
  const back = "/" + locale + "/services/travel";
  const chip = (on: boolean) => "shrink-0 rounded-full border px-4 py-2 text-xs font-bold " + (on ? "border-[#3b4a9f] bg-[#ebf0ff] text-[#3b4a9f]" : "border-[#dadfe6] bg-white text-[#455873]");

  if (!state) return <main dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-[#f5f7fa] px-4 py-12 text-center"><p>{error || t("لا توجد نتائج محفوظة. ابدأ بحثاً جديداً.", "No saved search. Start a new one.", "የተቀመጠ ፍለጋ የለም።")}</p><a href={back} className="mt-5 inline-block rounded-lg bg-[#3b4a9f] px-6 py-3 font-bold text-white">{t("العودة للبحث", "Back to search", "ወደ ፍለጋ ተመለስ")}</a></main>;

  const first = state.search.slices[0];
  return <main dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-[#f5f7fa] pb-12 text-[#0f294d]">
    <header className="sticky top-0 z-10 border-b border-[#dadfe6] bg-[#dce8f8]">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        <div>
          <SakaniLogo locale={locale} compact />
          <h1 className="text-lg font-extrabold"><bdi>{first.origin}</bdi> {ar ? "←" : "→"} <bdi>{first.destination}</bdi></h1>
          <p className="text-xs text-[#8592a6]">{state.search.slices.map(s => date(s.departure_date)).join("، ")} | {state.search.passengers.length} {t("مسافر", "travellers", "ተጓዦች")}</p>
        </div>
        <a href={back} className="rounded-lg bg-[#ebf0ff] px-4 py-2 text-sm font-bold text-[#3b4a9f]">{t("تعديل البحث", "Change", "ቀይር")}</a>
      </div>
      <div className="mx-auto grid max-w-4xl grid-cols-3">
        {([["best", t("الموصى بها", "Recommended", "የሚመከር")], ["price", t("الأرخص", "Cheapest", "ርካሽ")], ["fast", t("الأسرع", "Fastest", "ፈጣን")]] as const).map(([key, label]) =>
          <button key={key} aria-pressed={sort === key} onClick={() => setSort(key)} className={"border-b-[3px] py-3 text-sm font-bold " + (sort === key ? "border-[#3b4a9f] text-[#3b4a9f]" : "border-transparent")}>{label}</button>)}
      </div>
    </header>
    <div className="mx-auto max-w-4xl px-3">
      <div className="flex gap-2 overflow-x-auto py-3">
        <button aria-pressed={direct} onClick={() => setDirect(!direct)} className={chip(direct)}>{t("مباشرة فقط", "Nonstop", "ቀጥታ")}</button>
        {["00–06", "06–12", "12–18", "18–24"].map((h, i) => <button key={h} aria-pressed={slot === i} onClick={() => setSlot(slot === i ? null : i)} className={chip(slot === i)}><bdi>{h}</bdi></button>)}
        {Array.from(new Set(all.map(o => o.owner.name))).map(n => <button key={n} aria-pressed={airlines.includes(n)} onClick={() => setAirlines(airlines.includes(n) ? airlines.filter(x => x !== n) : [...airlines, n])} className={chip(airlines.includes(n))}>{n}</button>)}
      </div>
      {state.liveMode !== true && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-xs font-semibold text-amber-800">{t("نتائج تجريبية وليست أسعاراً قابلة للحجز.", "Test results, not bookable fares.", "የሙከራ ውጤቶች ናቸው።")}</p>}
      <p className="mb-2 text-xs text-[#8592a6]">{offers.length} {t("رحلة. السعر الإجمالي لكل المسافرين ويؤكده فريق سكني.", "flights. Total for all travellers, to be confirmed by Sakani.", "በረራዎች። ዋጋው በሰካኒ ይረጋገጣል።")}</p>
      <div className="grid gap-3">
        {offers.map(o => <article key={o.id} className="relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
            <div className="min-w-0"><span className="block text-sm">{o.owner.name}</span><span className="mt-1 block text-[11px] font-medium text-[#68778c]">{Array.from(new Set(o.slices.flatMap(s => s.segments.map(g => g.operating_carrier?.name || g.marketing_carrier?.name).filter((name): name is string => Boolean(name))))).join(" · ")}</span></div><bdi className="ms-auto text-xl font-extrabold">{money(o)}</bdi>
            {Number(o.total_amount) === minPrice && <span className="rounded bg-[#e6f7f0] px-2 py-0.5 text-[#06805a]">{t("الأرخص", "Cheapest", "ርካሽ")}</span>}
            {minutes(o) > 0 && minutes(o) === minTime && <span className="rounded bg-[#fff1e5] px-2 py-0.5 text-[#c45a00]">{t("الأسرع", "Fastest", "ፈጣን")}</span>}
          </div>
          <div className="relative -mx-4 my-3 border-t-2 border-dashed border-[#e3e8f3]"><span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#f5f7fa]" /><span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#f5f7fa]" /></div>
          {o.slices.map((s, i) => { const a = s.segments[0], z = s.segments[s.segments.length - 1]; if (!a || !z) return null; const stops = s.segments.length - 1; return <div key={i} dir="ltr" className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-2 text-center">
            <div><p className="text-xl font-extrabold tabular-nums">{clock(a.departing_at)}</p><p className="text-xs text-[#8592a6]">{a.origin?.iata_code}</p></div>
            <div className="text-xs text-[#8592a6]"><p>{length(minutes({ ...o, slices: [s] }))}</p><div className="my-1 h-px bg-[#c3cbd8]" /><p dir="auto">{stops ? stops + " " + t("توقف", "stop", "ማቆሚያ") + " " + s.segments.slice(0, -1).map(x => x.destination?.iata_code).join(", ") : t("مباشرة", "Nonstop", "ቀጥታ")}</p></div>
            <div><p className="text-xl font-extrabold tabular-nums">{clock(z.arriving_at)}</p><p className="text-xs text-[#8592a6]">{z.destination?.iata_code}</p></div>
          </div>; })}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#f0f2f5] pt-3">
            <span />
            <button onClick={() => selectFlight(o)} className="rounded-lg bg-[#3b4a9f] px-8 py-2.5 text-sm font-extrabold text-white">{t("اختيار", "Select", "ምረጥ")}</button>
          </div>
          <details className="mt-2 text-xs text-[#455873]"><summary className="cursor-pointer font-bold">{t("تفاصيل الرحلة", "Flight details", "የበረራ ዝርዝር")}</summary>
            {o.slices.flatMap(s => s.segments).map((g, j) => <p key={j} className="mt-2">{g.operating_carrier?.name ?? o.owner.name} {g.marketing_carrier_flight_number} | {date(g.departing_at)} | <bdi dir="ltr">{g.origin?.iata_code} {clock(g.departing_at)} → {g.destination?.iata_code} {clock(g.arriving_at)}</bdi></p>)}
          </details>
        </article>)}
        {!offers.length && <p className="rounded-xl bg-white p-8 text-center font-bold">{t("لا توجد رحلات بهذه الفلاتر. ألغِ أحدها.", "No matches. Remove a filter.", "ከማጣሪያዎቹ ጋር የሚስማማ የለም።")}</p>}
      </div>
    </div>
  </main>;
}
