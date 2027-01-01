"use client";

import SakaniLogo from "@/components/SakaniLogo";
import { useEffect, useState } from "react";

type Segment = {
  departing_at: string;
  arriving_at: string;
  operating_carrier?: { name?: string };
  marketing_carrier?: { name?: string };
  marketing_carrier_flight_number?: string;
  origin?: { iata_code?: string; name?: string; city_name?: string };
  destination?: { iata_code?: string; name?: string; city_name?: string };
};

type Offer = {
  id: string;
  total_amount: string;
  total_currency: string;
  owner: { name: string };
  slices: { duration?: string; segments: Segment[] }[];
};

type SearchState = {
  offers: Offer[];
  liveMode: boolean;
  search: {
    slices: { origin: string; destination: string; departure_date: string }[];
    passengers: { type?: string; age?: number }[];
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

export default function FlightResults({ locale = "ar" }: { locale?: string }) {
  const ar = locale === "ar";
  const am = locale === "am";
  const t = (a: string, e: string, m: string) => (ar ? a : am ? m : e);
  const dir = ar ? "rtl" : "ltr";

  const [state, setState] = useState<SearchState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [sort, setSort] = useState<"best" | "price" | "fast">("best");
  const [stopsFilter, setStopsFilter] = useState<"all" | "direct" | "one">("all");
  const [airlines, setAirlines] = useState<string[]>([]);
  const [slot, setSlot] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("sakani-flight-search");
      if (raw) {
        setState(JSON.parse(raw) as SearchState);
      }
    } catch {
      setError(t("تعذر تحميل نتائج البحث.", "Could not load flight results.", "የበረራ ውጤቶችን ማምጣት አልተቻለም።"));
    } finally {
      setLoaded(true);
    }
  }, [locale]);

  const minutes = (o: Offer) =>
    (o.slices ?? []).reduce((sum, s) => {
      const m = s.duration?.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/);
      return sum + (m ? Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0);
    }, 0);

  const all = Array.isArray(state?.offers) ? state!.offers : [];
  const validAmounts = all.map((o) => Number(o.total_amount)).filter((n) => !Number.isNaN(n) && n > 0);
  const minPrice = validAmounts.length ? Math.min(...validAmounts) : 0;

  const validDurations = all.map(minutes).filter((n) => n > 0);
  const minTime = validDurations.length ? Math.min(...validDurations) : 0;

  const score = (o: Offer) => Number(o.total_amount) / (minPrice || 1) + minutes(o) / (minTime || 1);
  const by = {
    best: score,
    price: (o: Offer) => Number(o.total_amount),
    fast: minutes,
  };

  const offers = all
    .filter((o) => {
      if (stopsFilter === "direct" && !o.slices.every((s) => s.segments.length === 1)) return false;
      if (stopsFilter === "one" && !o.slices.every((s) => s.segments.length <= 2)) return false;
      if (airlines.length && !airlines.includes(o.owner?.name)) return false;
      if (slot !== null) {
        const depTime = o.slices[0]?.segments[0]?.departing_at;
        if (!depTime || Math.floor(Number(depTime.slice(11, 13)) / 6) !== slot) return false;
      }
      return true;
    })
    .sort((a, b) => by[sort](a) - by[sort](b));

  const lang = ar ? "ar-EG" : am ? "am-ET" : "en-GB";
  const formatDate = (v: string) => {
    if (!v) return "";
    const parsed = new Date(v.slice(0, 10) + "T12:00:00");
    if (Number.isNaN(parsed.getTime())) return v;
    return parsed.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" });
  };

  const clock = (v?: string) => (v && v.length >= 16 ? v.slice(11, 16) : "--:--");
  const formatLength = (n: number) =>
    n ? `${Math.floor(n / 60)}${t("س ", "h ", "ሰ ")}${n % 60}${t("د", "m", "ደ")}` : "";
  const money = (o: Offer) => `${Number(o.total_amount).toLocaleString("en-US")} ${o.total_currency}`;

  const selectFlight = (offer: Offer) => {
    sessionStorage.setItem("sakani-flight-selected-offer", offer.id);
    window.location.assign(`/${locale}/flights/passengers`);
  };

  const backUrl = `/${locale}/services/travel`;

  const resetFilters = () => {
    setStopsFilter("all");
    setAirlines([]);
    setSlot(null);
  };

  if (!loaded) {
    return (
      <main dir={dir} className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-12 text-center text-slate-600">
        <p className="text-sm font-bold">{t("جارٍ تحميل الرحلات المتاحة...", "Loading available flights...", "በረራዎችን በመጫን ላይ...")}</p>
      </main>
    );
  }

  if (!state || !state.search?.slices?.length) {
    return (
      <main dir={dir} className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-12 text-center">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-base font-bold text-slate-800">
            {error || t("لا توجد نتائج محفوظة حالياً. ابدأ بحثاً جديداً لاكتشاف الرحلات.", "No saved search found. Start a new search to find flights.", "የተቀመጠ ፍለጋ የለም። አዲስ ፍለጋ ይጀምሩ።")}
          </p>
          <a
            href={backUrl}
            className="mt-6 inline-block rounded-2xl bg-[#1e56a0] px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:opacity-95"
          >
            {t("العودة إلى صفحة البحث", "Back to Flight Search", "ወደ ፍለጋ ተመለስ")}
          </a>
        </div>
      </main>
    );
  }

  const firstSlice = state.search.slices[0];
  const totalPassengers = state.search.passengers?.length || 1;
  const cabinMap: Record<string, string> = {
    economy: t("اقتصادية", "Economy", "ኢኮኖሚ"),
    premium_economy: t("اقتصادية مميزة", "Premium", "ፕሪሚየም"),
    business: t("رجال الأعمال", "Business", "ቢዝነስ"),
    first: t("الأولى", "First", "አንደኛ"),
  };

  const bestOffer = all.length ? [...all].sort((a, b) => score(a) - score(b))[0] : null;
  const cheapestOffer = all.length ? [...all].sort((a, b) => Number(a.total_amount) - Number(b.total_amount))[0] : null;
  const fastestOffer = all.length ? [...all].sort((a, b) => minutes(a) - minutes(b))[0] : null;

  const uniqueAirlines = Array.from(new Set(all.map((o) => o.owner?.name).filter(Boolean)));
  const hasActiveFilters = stopsFilter !== "all" || airlines.length > 0 || slot !== null;

  return (
    <main dir={dir} className="min-h-screen bg-[#f4f7fb] pb-16 text-[#0f172a]">
      {/* شريط علوي ثابت */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <SakaniLogo locale={locale} compact />
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <h1 className="flex items-center gap-2 text-base font-black text-slate-900 sm:text-lg">
                <bdi>{firstSlice.origin}</bdi>
                <span className="text-blue-600">{ar ? "←" : "→"}</span>
                <bdi>{firstSlice.destination}</bdi>
              </h1>
              <p className="text-xs font-medium text-slate-500">
                {state.search.slices.map((s) => formatDate(s.departure_date)).join(" · ")} •{" "}
                {totalPassengers}{" "}
                {totalPassengers === 1 ? t("مسافر", "traveller", "ተጓዥ") : t("مسافرين", "travellers", "ተጓዦች")} •{" "}
                {cabinMap[state.search.cabin_class] || state.search.cabin_class}
              </p>
            </div>
          </div>

          <a
            href={backUrl}
            className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-extrabold text-[#1e56a0] transition hover:bg-blue-100 sm:text-sm"
          >
            {t("تعديل البحث", "Modify Search", "ፍለጋ ቀይር")}
          </a>
        </div>
      </header>

      <div className="mx-auto mt-6 max-w-6xl px-4">
        {state.liveMode !== true && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-800">
            <span>ℹ</span>
            <span>
              {t(
                "هذه نتائج تجريبية للمعاينة، وسيقوم فريق سكني بتأكيد السعر النهائي وتوفر المقاعد فور إرسال الطلب.",
                "Preview fares shown. Sakani team will confirm final availability and pricing upon request.",
                "የሙከራ ዋጋዎች ናቸው። የመጨረሻው ዋጋ በሰካኒ ቡድን ይረጋገጣል።"
              )}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* العمود الجانبي للفلاتر */}
          <aside className="space-y-4 lg:col-span-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900">{t("تصفية النتائج", "Filters", "ማጣሪያዎች")}</h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    {t("إعادة ضبط", "Reset", "ዳግም አስጀምር")}
                  </button>
                )}
              </div>

              {/* فلتر التوقفات */}
              <div className="border-t border-slate-100 py-3">
                <p className="mb-2 text-xs font-bold text-slate-500">{t("التوقفات", "Stops", "ማቆሚያዎች")}</p>
                <div className="space-y-1.5">
                  {[
                    { id: "all", label: t("جميع الرحلات", "Any stops", "ሁሉም በረራዎች") },
                    { id: "direct", label: t("رحلة مباشرة فقط", "Nonstop only", "ቀጥታ በረራ ብቻ") },
                    { id: "one", label: t("توقف واحد كحد أقصى", "Up to 1 stop", "እስከ 1 ማቆሚያ") },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStopsFilter(item.id as "all" | "direct" | "one")}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                        stopsFilter === item.id
                          ? "bg-blue-50 text-[#1e56a0]"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span>{item.label}</span>
                      {stopsFilter === item.id && <span>✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* فلتر وقت الإقلاع */}
              <div className="border-t border-slate-100 py-3">
                <p className="mb-2 text-xs font-bold text-slate-500">{t("وقت الإقلاع", "Departure Time", "የመነሻ ሰዓት")}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { idx: 0, label: "00:00 - 06:00", sub: t("فجراً", "Night", "ሌሊት") },
                    { idx: 1, label: "06:00 - 12:00", sub: t("صباحاً", "Morning", "ጠዋት") },
                    { idx: 2, label: "12:00 - 18:00", sub: t("ظهراً", "Afternoon", "ከሰዓት") },
                    { idx: 3, label: "18:00 - 24:00", sub: t("مساءً", "Evening", "ምሽት") },
                  ].map((s) => (
                    <button
                      key={s.idx}
                      type="button"
                      onClick={() => setSlot(slot === s.idx ? null : s.idx)}
                      className={`rounded-xl border p-2 text-center transition ${
                        slot === s.idx
                          ? "border-[#1e56a0] bg-blue-50 text-[#1e56a0]"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="block text-[11px] font-extrabold" dir="ltr">{s.label}</span>
                      <span className="block text-[10px] text-slate-500">{s.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* فلتر شركات الطيران */}
              {uniqueAirlines.length > 0 && (
                <div className="border-t border-slate-100 pt-3">
                  <p className="mb-2 text-xs font-bold text-slate-500">{t("شركات الطيران", "Airlines", "አየር መንገዶች")}</p>
                  <div className="space-y-1.5">
                    {uniqueAirlines.map((name) => {
                      const active = airlines.includes(name);
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() =>
                            setAirlines(active ? airlines.filter((x) => x !== name) : [...airlines, name])
                          }
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                            active ? "bg-blue-50 text-[#1e56a0]" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="truncate">{name}</span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                              active ? "border-[#1e56a0] bg-[#1e56a0] text-white" : "border-slate-300"
                            }`}
                          >
                            {active ? "✓" : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* عمود النتائج الرئيسي */}
          <div className="space-y-4 lg:col-span-9">
            {/* شريط الترتيب العالمي (الموصى بها / الأرخص / الأسرع) */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm">
              {[
                {
                  key: "best",
                  label: t("الموصى بها", "Recommended", "የሚመከር"),
                  price: bestOffer ? money(bestOffer) : "",
                },
                {
                  key: "price",
                  label: t("الأرخص", "Cheapest", "ርካሽ"),
                  price: cheapestOffer ? money(cheapestOffer) : "",
                },
                {
                  key: "fast",
                  label: t("الأسرع", "Fastest", "ፈጣን"),
                  price: fastestOffer ? formatLength(minutes(fastestOffer)) : "",
                },
              ].map((tab) => {
                const isSelected = sort === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSort(tab.key as "best" | "price" | "fast")}
                    className={`rounded-xl px-3 py-2.5 text-start transition ${
                      isSelected ? "bg-[#0f172a] text-white shadow-sm" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="block text-xs font-extrabold sm:text-sm">{tab.label}</span>
                    {tab.price && (
                      <span className={`mt-0.5 block text-[11px] font-semibold ${isSelected ? "text-sky-300" : "text-slate-500"}`}>
                        <bdi>{tab.price}</bdi>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between px-1 text-xs font-semibold text-slate-500">
              <span>
                {t(`تم العثور على ${offers.length} رحلة`, `${offers.length} flights found`, `${offers.length} በረራዎች ተገኝተዋል`)}
              </span>
              <span>{t("الأسعار تشمل جميع المسافرين", "Total price for all passengers", "ጠቅላላ ዋጋ ለሁሉም ተጓዦች")}</span>
            </div>

            {/* بطاقات الرحلات */}
            <div className="space-y-3">
              {offers.map((o) => {
                const isCheapest = minPrice > 0 && Number(o.total_amount) === minPrice;
                const isFastest = minTime > 0 && minutes(o) === minTime;
                const carriers = Array.from(
                  new Set(
                    o.slices
                      .flatMap((s) =>
                        s.segments.map((g) => g.operating_carrier?.name || g.marketing_carrier?.name)
                      )
                      .filter((name): name is string => Boolean(name))
                  )
                );

                return (
                  <article
                    key={o.id}
                    className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:border-blue-300 hover:shadow-md"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12">
                      {/* تفاصيل المسار */}
                      <div className="p-4 sm:p-5 md:col-span-8">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-xs font-black text-[#1e56a0]">
                              ✈
                            </span>
                            <div>
                              <h3 className="text-sm font-black text-slate-900">{o.owner?.name}</h3>
                              {carriers.length > 0 && (
                                <p className="text-[11px] font-medium text-slate-500">{carriers.join(" · ")}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isCheapest && (
                              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700">
                                {t("الأرخص", "Cheapest", "ርካሽ")}
                              </span>
                            )}
                            {isFastest && (
                              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-700">
                                {t("الأسرع", "Fastest", "ፈጣን")}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-4">
                          {o.slices.map((s, idx) => {
                            const firstSeg = s.segments[0];
                            const lastSeg = s.segments[s.segments.length - 1];
                            if (!firstSeg || !lastSeg) return null;
                            const stops = s.segments.length - 1;
                            const stopCodes = s.segments
                              .slice(0, -1)
                              .map((x) => x.destination?.iata_code)
                              .filter(Boolean)
                              .join(", ");

                            return (
                              <div
                                key={idx}
                                dir="ltr"
                                className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl bg-slate-50/70 px-3.5 py-3"
                              >
                                <div className="text-start">
                                  <p className="text-lg font-black tabular-nums text-slate-900 sm:text-xl">
                                    {clock(firstSeg.departing_at)}
                                  </p>
                                  <p className="text-xs font-bold text-slate-500">{firstSeg.origin?.iata_code}</p>
                                </div>

                                <div className="text-center">
                                  <p className="text-[11px] font-bold text-slate-500">
                                    {formatLength(minutes({ ...o, slices: [s] }))}
                                  </p>
                                  <div className="relative my-1.5 flex items-center justify-center">
                                    <div className="h-[2px] w-full bg-slate-300" />
                                    <span
                                      className={`absolute rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                        stops === 0
                                          ? "bg-emerald-100 text-emerald-800"
                                          : "bg-amber-100 text-amber-800"
                                      }`}
                                    >
                                      {stops === 0
                                        ? t("مباشرة", "Direct", "ቀጥታ")
                                        : `${stops} ${t("توقف", "stop", "ማቆሚያ")} (${stopCodes})`}
                                    </span>
                                  </div>
                                </div>

                                <div className="text-end">
                                  <p className="text-lg font-black tabular-nums text-slate-900 sm:text-xl">
                                    {clock(lastSeg.arriving_at)}
                                  </p>
                                  <p className="text-xs font-bold text-slate-500">{lastSeg.destination?.iata_code}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* تفاصيل الشرائح القابلة للطي */}
                        <details className="mt-3 text-xs text-slate-600">
                          <summary className="cursor-pointer font-bold text-[#1e56a0] hover:underline">
                            {t("عرض تفاصيل المسار وأرقام الرحلات", "View flight segments & details", "የበረራ ዝርዝሮችን ይመልከቱ")}
                          </summary>
                          <div className="mt-2.5 space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-3">
                            {o.slices.flatMap((s) => s.segments).map((seg, j) => (
                              <div key={j} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-2 last:border-none last:pb-0">
                                <span className="font-bold text-slate-800">
                                  {seg.operating_carrier?.name ?? seg.marketing_carrier?.name ?? o.owner?.name}{" "}
                                  {seg.marketing_carrier_flight_number ? `(${seg.marketing_carrier_flight_number})` : ""}
                                </span>
                                <span className="text-slate-500">{formatDate(seg.departing_at)}</span>
                                <bdi dir="ltr" className="font-bold text-slate-900">
                                  {seg.origin?.iata_code} {clock(seg.departing_at)} → {seg.destination?.iata_code}{" "}
                                  {clock(seg.arriving_at)}
                                </bdi>
                              </div>
                            ))}
                          </div>
                        </details>
                      </div>

                      {/* عمود السعر وزر الاختيار */}
                      <div className="flex flex-row items-center justify-between border-t border-slate-100 bg-slate-50/50 p-4 sm:p-5 md:col-span-4 md:flex-col md:justify-center md:border-s md:border-t-0">
                        <div className="md:text-center">
                          <p className="text-[11px] font-bold text-slate-400">
                            {t("السعر الإجمالي", "Total fare", "ጠቅላላ ዋጋ")}
                          </p>
                          <p className="text-xl font-black text-slate-900 sm:text-2xl">
                            <bdi>{money(o)}</bdi>
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                            {t("شامل الضرائب والرسوم", "Includes taxes & fees", "ግብርን ያካትታል")}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => selectFlight(o)}
                          className="rounded-2xl bg-[#1e56a0] px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-blue-800 active:scale-[0.98] md:mt-4 md:w-full"
                        >
                          {t("اختيار الرحلة", "Select Flight", "በረራ ምረጥ")}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {!offers.length && (
                <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                  <p className="text-base font-extrabold text-slate-800">
                    {t("لا توجد رحلات مطابقة للفلاتر المحددة.", "No flights match your selected filters.", "ከተመረጡት ማጣሪያዎች ጋር የሚስማማ በረራ የለም።")}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
                  >
                    {t("إظهار جميع الرحلات", "Show all flights", "ሁሉንም በረራዎች አሳይ")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}