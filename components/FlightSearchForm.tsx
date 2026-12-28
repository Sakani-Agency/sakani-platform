"use client";

import SakaniLogo from "@/components/SakaniLogo";
import { useEffect, useMemo, useState } from "react";

type Airport = { city: string; cityAr: string; airport: string; airportAr: string; code: string; country: string; countryAr: string };
type TripType = "round" | "oneway" | "multi";
type Segment = { origin: string; destination: string; date: string };
type FlightOffer = { id: string; total_amount: string; total_currency: string; owner: { name: string }; slices: { segments: { departing_at: string; arriving_at: string; operating_carrier: { name?: string }; marketing_carrier_flight_number?: string; origin: { iata_code?: string }; destination: { iata_code?: string } }[] }[] };

const airports: Airport[] = [
  {city:"Addis Ababa",cityAr:"أديس أبابا",airport:"Bole International Airport",airportAr:"مطار بولي الدولي",code:"ADD",country:"Ethiopia",countryAr:"إثيوبيا"},
  {city:"Khartoum",cityAr:"الخرطوم",airport:"Khartoum International Airport",airportAr:"مطار الخرطوم الدولي",code:"KRT",country:"Sudan",countryAr:"السودان"},
  {city:"Port Sudan",cityAr:"بورتسودان",airport:"Port Sudan New International Airport",airportAr:"مطار بورتسودان الدولي",code:"PZU",country:"Sudan",countryAr:"السودان"},
  {city:"Dubai",cityAr:"دبي",airport:"Dubai International Airport",airportAr:"مطار دبي الدولي",code:"DXB",country:"United Arab Emirates",countryAr:"الإمارات"},
  {city:"Abu Dhabi",cityAr:"أبوظبي",airport:"Zayed International Airport",airportAr:"مطار زايد الدولي",code:"AUH",country:"United Arab Emirates",countryAr:"الإمارات"},
  {city:"Jeddah",cityAr:"جدة",airport:"King Abdulaziz International Airport",airportAr:"مطار الملك عبدالعزيز الدولي",code:"JED",country:"Saudi Arabia",countryAr:"السعودية"},
  {city:"Riyadh",cityAr:"الرياض",airport:"King Khalid International Airport",airportAr:"مطار الملك خالد الدولي",code:"RUH",country:"Saudi Arabia",countryAr:"السعودية"},
  {city:"Madinah",cityAr:"المدينة المنورة",airport:"Prince Mohammad bin Abdulaziz Airport",airportAr:"مطار الأمير محمد بن عبدالعزيز",code:"MED",country:"Saudi Arabia",countryAr:"السعودية"},
  {city:"Cairo",cityAr:"القاهرة",airport:"Cairo International Airport",airportAr:"مطار القاهرة الدولي",code:"CAI",country:"Egypt",countryAr:"مصر"},
  {city:"Istanbul",cityAr:"إسطنبول",airport:"Istanbul Airport",airportAr:"مطار إسطنبول",code:"IST",country:"Türkiye",countryAr:"تركيا"},
  {city:"Doha",cityAr:"الدوحة",airport:"Hamad International Airport",airportAr:"مطار حمد الدولي",code:"DOH",country:"Qatar",countryAr:"قطر"},
  {city:"Nairobi",cityAr:"نيروبي",airport:"Jomo Kenyatta International Airport",airportAr:"مطار جومو كينياتا الدولي",code:"NBO",country:"Kenya",countryAr:"كينيا"},
  {city:"Djibouti",cityAr:"جيبوتي",airport:"Djibouti–Ambouli International Airport",airportAr:"مطار جيبوتي أمبولي الدولي",code:"JIB",country:"Djibouti",countryAr:"جيبوتي"},
  {city:"Asmara",cityAr:"أسمرة",airport:"Asmara International Airport",airportAr:"مطار أسمرة الدولي",code:"ASM",country:"Eritrea",countryAr:"إريتريا"},
  {city:"Entebbe",cityAr:"عنتيبي",airport:"Entebbe International Airport",airportAr:"مطار عنتيبي الدولي",code:"EBB",country:"Uganda",countryAr:"أوغندا"},
  {city:"Kigali",cityAr:"كيغالي",airport:"Kigali International Airport",airportAr:"مطار كيغالي الدولي",code:"KGL",country:"Rwanda",countryAr:"رواندا"},
  {city:"London",cityAr:"لندن",airport:"Heathrow Airport",airportAr:"مطار هيثرو",code:"LHR",country:"United Kingdom",countryAr:"المملكة المتحدة"},
  {city:"Paris",cityAr:"باريس",airport:"Charles de Gaulle Airport",airportAr:"مطار شارل ديغول",code:"CDG",country:"France",countryAr:"فرنسا"},
  {city:"Frankfurt",cityAr:"فرانكفورت",airport:"Frankfurt Airport",airportAr:"مطار فرانكفورت",code:"FRA",country:"Germany",countryAr:"ألمانيا"},
  {city:"New York",cityAr:"نيويورك",airport:"John F. Kennedy International Airport",airportAr:"مطار جون كينيدي الدولي",code:"JFK",country:"United States",countryAr:"الولايات المتحدة"},
  {city:"Mumbai",cityAr:"مومباي",airport:"Chhatrapati Shivaji Maharaj International Airport",airportAr:"مطار شاتراباتي شيفاجي",code:"BOM",country:"India",countryAr:"الهند"},
  {city:"Beijing",cityAr:"بكين",airport:"Beijing Capital International Airport",airportAr:"مطار العاصمة بكين",code:"PEK",country:"China",countryAr:"الصين"},
  {city:"Guangzhou",cityAr:"قوانغتشو",airport:"Guangzhou Baiyun International Airport",airportAr:"مطار قوانغتشو بايون",code:"CAN",country:"China",countryAr:"الصين"}
];

export default function FlightSearchForm({ locale }: { locale: string }) {
  const ar = locale === "ar";
  const [tripType, setTripType] = useState<TripType>("round");
  const [origin, setOrigin] = useState(""), [destination, setDestination] = useState("");
  const [active, setActive] = useState<"origin" | "destination" | null>(null);
  const [remotePlaces, setRemotePlaces] = useState<Airport[]>([]);
  const [depart, setDepart] = useState(""), [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(1), [children, setChildren] = useState(0), [infants, setInfants] = useState(0);
  const [childAges, setChildAges] = useState<number[]>([]), [infantAges, setInfantAges] = useState<number[]>([]);
  const [searching, setSearching] = useState(false), [searchError, setSearchError] = useState(""), [offers, setOffers] = useState<FlightOffer[]>([]), [testMode, setTestMode] = useState(false);
  const [cabin, setCabin] = useState("economy");
  const [sortBy, setSortBy] = useState<"price" | "departure">("price");
  const [segments, setSegments] = useState<Segment[]>([{origin:"",destination:"",date:""}]);
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  const activeQuery = active === "origin" ? origin : active === "destination" ? destination : "";
  useEffect(() => {
    const query = activeQuery.trim();
    if (!active || query.length < 2 || /\([A-Z]{3}\)\s*$/.test(query)) {
      setRemotePlaces([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/flights/places?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!response.ok) return;
        const payload = await response.json();
        if (!controller.signal.aborted) setRemotePlaces(Array.isArray(payload.places) ? payload.places : []);
      } catch {
        if (!controller.signal.aborted) setRemotePlaces([]);
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [active, activeQuery]);
  const totalPassengers = adults + children + infants;
  const sortedOffers = useMemo(() => [...offers].sort((a, b) => {
    if (sortBy === "price") return Number(a.total_amount) - Number(b.total_amount);
    const aTime = a.slices[0]?.segments[0]?.departing_at ?? "";
    const bTime = b.slices[0]?.segments[0]?.departing_at ?? "";
    return new Date(aTime).getTime() - new Date(bTime).getTime();
  }), [offers, sortBy]);
  const searchFlights = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchError("");
    setOffers([]);
    if (childAges.length !== children || childAges.some(age => age < 2 || age > 11) ||
        infantAges.length !== infants || infantAges.some(age => age < 0 || age > 1)) {
      setSearchError(ar ? "أدخل عمر كل طفل وكل رضيع قبل البحث." : "Enter the age of every child and infant before searching.");
      return;
    }
    const code = (value: string) => {
      const text = value.trim();
      const selected = text.match(/\(([A-Za-z]{3})\)\s*$/)?.[1];
      if (selected) return selected.toUpperCase();
      const known = airports.find(a => [a.city, a.cityAr, a.code].some(v => v.toLocaleLowerCase() === text.toLocaleLowerCase()));
      if (known) return known.code;
      return /^[A-Za-z]{3}$/.test(text) ? text.toUpperCase() : "";
    };
    const originCode = code(origin);
    const destinationCode = code(destination);
    if (!originCode || !destinationCode || originCode === destinationCode) {
      setSearchError(ar ? "اختر مطار المغادرة والوصول من الاقتراحات، أو أدخل رمز IATA صحيحاً من 3 أحرف." : "Choose valid departure and arrival airports, or enter a valid 3-letter IATA code.");
      return;
    }
    if (depart < today || (tripType === "round" && (!returnDate || returnDate < depart))) {
      setSearchError(ar ? "تحقق من التواريخ: العودة يجب أن تكون في يوم المغادرة أو بعده، والمغادرة ليست في الماضي." : "Check your dates: return must be on or after departure, and departure cannot be in the past.");
      return;
    }
    const slices = tripType === "multi"
      ? [{ origin: originCode, destination: destinationCode, departure_date: depart }, ...segments.map(s => ({ origin: code(s.origin), destination: code(s.destination), departure_date: s.date }))]
      : [{ origin: originCode, destination: destinationCode, departure_date: depart }, ...(tripType === "round" ? [{ origin: destinationCode, destination: originCode, departure_date: returnDate }] : [])];
    if (slices.some((slice, i) => !slice.origin || !slice.destination || slice.origin === slice.destination || !/^\d{4}-\d{2}-\d{2}$/.test(slice.departure_date) || slice.departure_date < today || (i > 0 && slice.departure_date < slices[i - 1].departure_date))) {
      setSearchError(ar ? "راجع رموز المطارات وتواريخ جميع الرحلات؛ يجب أن تكون الرموز صحيحة والتواريخ متتابعة." : "Check every airport code and travel date; airport codes must be valid and dates must be chronological.");
      return;
    }
    const passengers = [...Array.from({ length: adults }, () => ({ type: "adult" as const })), ...childAges.map(age => ({ age })), ...infantAges.map(age => ({ age }))];
    setSearching(true);
    try {
      const response = await fetch("/api/flights/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slices, passengers, cabin_class: cabin === "premium-economy" ? "premium_economy" : cabin }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Flight search failed.");
      if (!Array.isArray(payload.offers) || payload.offers.length === 0) {
        setOffers([]);
        setSearchError(ar ? "لم تُرجع Duffel رحلات متاحة لهذا البحث. جرّب تاريخاً أو مساراً آخر." : "Duffel returned no available offers. Try another date or route.");
        return;
      }
      const searchState = {
        offers: payload.offers,
        liveMode: payload.live_mode === true,
        search: { slices, passengers, cabin_class: cabin === "premium-economy" ? "premium_economy" : cabin },
        summary: { origin, destination, depart, returnDate, tripType, adults, children, infants, cabin, childAges, infantAges }
      };
      sessionStorage.setItem("sakani-flight-search", JSON.stringify(searchState));
      setOffers(payload.offers);
      setTestMode(payload.live_mode !== true);
      setSearchError("");
      window.location.assign("/" + locale + "/flights/results");
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : (ar ? "تعذر البحث عن الرحلات." : "Unable to search flights."));
    } finally {
      setSearching(false);
    }
  };
  const matches = (query: string) => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return airports.slice(0,7);
    const local = airports.filter(a => [a.city,a.cityAr,a.airport,a.airportAr,a.code,a.country,a.countryAr].some(v => v.toLocaleLowerCase().includes(q)));
    const remote = remotePlaces.filter(a => [a.city,a.airport,a.code,a.country].some(v => v.toLocaleLowerCase().includes(q)));
    return [...new Map([...local, ...remote].map(a => [a.code, a])).values()].slice(0,12);
  };
  const originMatches = useMemo(() => matches(origin), [origin, remotePlaces]);
  const destinationMatches = useMemo(() => matches(destination), [destination, remotePlaces]);
  const choose = (which: "origin" | "destination", a: Airport) => {
    const value = ar ? `${a.cityAr} · ${a.airportAr} (${a.code})` : `${a.city} · ${a.airport} (${a.code})`;
    (which === "origin" ? setOrigin : setDestination)(value); setActive(null);
  };
  const field = (which: "origin" | "destination", value: string, setValue: (v:string)=>void, title: string, results: Airport[]) => (
    <div className="relative min-w-0">
      <label htmlFor={which} className="mb-2 block text-xs font-bold text-[#58625c]">{title}</label>
      <input id={which} name={which} required autoComplete="off" value={value} onFocus={() => setActive(which)} onChange={e => {setValue(e.target.value);setActive(which);}} placeholder={ar ? "اكتب المدينة أو المطار أو الرمز" : "City, airport or IATA code"} className="w-full min-w-0 rounded-xl border border-[#ded8ca] bg-white p-3.5 text-sm font-normal outline-none focus:border-[#26372f] focus:ring-2 focus:ring-[#26372f]/10" />
      {active === which && <div className="absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl border border-[#e5e0d6] bg-white p-2 shadow-xl">
        {results.length ? results.map(a => <button type="button" key={a.code} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(which,a)} className="flex w-full items-center gap-3 rounded-lg p-3 text-start hover:bg-[#f7f5ef]">
          <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f3ead4] text-xs font-extrabold text-[#26372f]">{a.code}</span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#202725]">{ar ? a.cityAr : a.city}</span><span className="block truncate text-xs text-[#737b75]">{ar ? a.airportAr : a.airport} · {ar ? a.countryAr : a.country}</span></span>
        </button>) : <p className="p-3 text-sm text-[#737b75]">{ar ? "اكتب اسم المدينة أو رمز المطار ثم اضغط بحث." : "Enter a city or airport code, then search."}</p>}
      </div>}
    </div>
  );
  const counter = (label: string, note: string, value: number, set: (n:number)=>void, min:number, max:number) => (
    <div className="flex items-center justify-between gap-4 py-3">
      <div><p className="text-sm font-bold text-[#27342d]">{label}</p><p className="mt-1 text-xs text-[#7b827d]">{note}</p></div>
      <div className="flex items-center gap-3"><button type="button" aria-label={ar?"تقليل":"Decrease"} disabled={value<=min} onClick={()=>set(Math.max(min,value-1))} className="h-9 w-9 rounded-full border border-[#dcded8] text-lg disabled:opacity-30">−</button><span className="w-4 text-center text-sm font-bold tabular-nums">{value}</span><button type="button" aria-label={ar?"زيادة":"Increase"} disabled={value>=max} onClick={()=>set(Math.min(max,value+1))} className="h-9 w-9 rounded-full border border-[#dcded8] text-lg disabled:opacity-30">+</button></div>
    </div>
  );
  const tx = (a: string, e: string, m: string) => ar ? a : locale === "am" ? m : e;
  const box = "min-w-0 rounded-xl border border-[#e3e8f3] bg-[#f7f9fd] p-3 text-xs text-[#7b879c]";
  const input = "mt-1 w-full min-w-0 bg-transparent text-sm font-bold text-[#172554] outline-none";
  const resize = (list: number[], n: number, fill: number) => Array.from({ length: n }, (_, i) => list[i] ?? fill);
  const ages = (list: number[], set: (v: number[]) => void, choices: number[], label: string) => list.map((age, i) =>
    <label key={label + i} className={box}>{label} {i + 1}<select className={input} value={age} onChange={e => set(list.map((v, j) => j === i ? Number(e.target.value) : v))}>{choices.map(c => <option key={c} value={c}>{c}</option>)}</select></label>);
  return <div dir={ar ? "rtl" : "ltr"} className="w-full bg-[#eef1fa] pb-8 text-[#172554]">
    <div className="bg-gradient-to-b from-[#2f64b0] to-[#6f9fd8] px-5 pb-20 pt-5 text-white">
      <div className="mx-auto max-w-md">
        <SakaniLogo locale={locale} />
        <h2 className="mt-4 text-3xl font-extrabold">{tx("إلى أين ستسافر اليوم؟", "Where will you fly today?", "ዛሬ ወዴት ይበራሉ?")}</h2>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto mt-3 h-28 w-28 -rotate-45 fill-white"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>
      </div>
    </div>
    <form onSubmit={searchFlights} className="relative mx-auto -mt-14 grid max-w-md gap-3 rounded-3xl bg-white p-4 shadow-lg">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#eef1fa] p-1">
        {([["round", tx("ذهاب وعودة", "Round trip", "ደርሶ መልስ")], ["oneway", tx("ذهاب", "One way", "አንድ መንገድ")], ["multi", tx("عدة مدن", "Multi-city", "ብዙ ከተሞች")]] as const).map(([k, l]) => <button type="button" key={k} onClick={() => setTripType(k as TripType)} className={"rounded-lg py-2 text-xs font-bold " + (tripType === k ? "bg-white shadow" : "")}>{l}</button>)}
      </div>
      {field("origin", origin, setOrigin, tx("من", "From", "ከ"), originMatches)}
      <button type="button" aria-label={tx("تبديل", "Swap", "ቀይር")} onClick={() => { setOrigin(destination); setDestination(origin); }} className="mx-auto -my-2 h-9 w-9 rounded-full bg-[#eef1fa] font-bold">⇅</button>
      {field("destination", destination, setDestination, tx("إلى", "To", "ወደ"), destinationMatches)}
      <div className="grid grid-cols-2 gap-3">
        <label className={box}>{tx("المغادرة", "Departure", "መነሻ")}<input required type="date" min={today} value={depart} onChange={e => setDepart(e.target.value)} className={input} /></label>
        {tripType === "round" && <label className={box}>{tx("العودة", "Return", "መመለሻ")}<input required type="date" min={depart || today} value={returnDate} onChange={e => setReturnDate(e.target.value)} className={input} /></label>}
        <label className={box}>{tx("الدرجة", "Class", "ክፍል")}<select value={cabin} onChange={e => setCabin(e.target.value)} className={input}><option value="economy">{tx("اقتصادية", "Economy", "ኢኮኖሚ")}</option><option value="premium-economy">{tx("اقتصادية مميزة", "Premium economy", "ፕሪሚየም")}</option><option value="business">{tx("رجال الأعمال", "Business", "ቢዝነስ")}</option><option value="first">{tx("الأولى", "First", "አንደኛ")}</option></select></label>
      </div>
      {tripType === "multi" && <>{segments.map((s, i) => <div key={i} className="grid grid-cols-3 gap-2">{(["origin", "destination", "date"] as const).map(k => <input key={k} required aria-label={k} type={k === "date" ? "date" : "text"} placeholder={k === "origin" ? tx("من (ADD)", "From (ADD)", "ከ") : tx("إلى (DXB)", "To (DXB)", "ወደ")} value={s[k]} onChange={e => setSegments(segments.map((x, j) => j === i ? { ...x, [k]: e.target.value } : x))} className={box} />)}</div>)}
        {segments.length < 4 && <button type="button" onClick={() => setSegments([...segments, { origin: "", destination: "", date: "" }])} className="text-xs font-bold">+ {tx("رحلة أخرى", "Add flight", "በረራ ጨምር")}</button>}</>}
      <details className={box}><summary className="cursor-pointer font-bold text-[#172554]">{totalPassengers} {tx("مسافر", "travellers", "ተጓዦች")}</summary>
        {counter(tx("بالغون", "Adults", "አዋቂዎች"), "12+", adults, setAdults, 1, 9 - children - infants)}
        {counter(tx("أطفال", "Children", "ልጆች"), "2-11", children, n => { setChildren(n); setChildAges(resize(childAges, n, 7)); }, 0, 9 - adults - infants)}
        {counter(tx("رضّع", "Infants", "ሕፃናት"), "0-1", infants, n => { setInfants(n); setInfantAges(resize(infantAges, n, 1)); }, 0, Math.min(adults, 9 - adults - children))}
        <div className="grid grid-cols-2 gap-2">{ages(childAges, setChildAges, [2,3,4,5,6,7,8,9,10,11], tx("عمر الطفل", "Child age", "የልጅ ዕድሜ"))}{ages(infantAges, setInfantAges, [0,1], tx("عمر الرضيع", "Infant age", "የሕፃን ዕድሜ"))}</div>
      </details>
      {searchError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{searchError}</p>}
      <button disabled={searching} className="rounded-2xl bg-[#3b4a9f] py-4 text-sm font-extrabold text-white disabled:opacity-60">{searching ? tx("جارٍ البحث…", "Searching…", "በመፈለግ ላይ…") : tx("ابحث عن رحلات", "Search flights", "በረራ ፈልግ")}</button>
    </form>
    <div className="mx-auto mt-6 max-w-md px-4"><h3 className="mb-3 font-extrabold">{tx("وجهات رائجة", "Popular destinations", "ታዋቂ መዳረሻዎች")}</h3>
      <div className="grid grid-cols-2 gap-3">{([["DXB", tx("دبي", "Dubai", "ዱባይ"), "from-[#7fc0e8] to-[#1d5c8f]"], ["JED", tx("جدة", "Jeddah", "ጅዳ"), "from-[#f3b56b] to-[#a84f24]"]] as const).map(([code, name, g]) => <button type="button" key={code} onClick={() => setDestination(code)} className={"flex h-40 flex-col justify-between rounded-2xl bg-gradient-to-b p-3 text-start text-white " + g}><span className="font-extrabold">{name}<small className="block">{code}</small></span><span className="rounded-lg bg-[#3b4a9f] py-2 text-center text-xs font-bold">{tx("احجز رحلة", "Book flight", "በረራ ያስይዙ")}</span></button>)}</div>
    </div>
  </div>;
}
