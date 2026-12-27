"use client";

import Link from "next/link";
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
    if (!active || query.length < 2 || /\\([A-Z]{3}\\)\\s*$/.test(query)) {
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
    if (slices.some((slice, i) => !slice.origin || !slice.destination || slice.origin === slice.destination || !/^\\d{4}-\\d{2}-\\d{2}$/.test(slice.departure_date) || slice.departure_date < today || (i > 0 && slice.departure_date < slices[i - 1].departure_date))) {
      setSearchError(ar ? "راجع رموز المطارات وتواريخ جميع الرحلات؛ يجب أن تكون الرموز صحيحة والتواريخ متتابعة." : "Check every airport code and travel date; airport codes must be valid and dates must be chronological.");
      return;
    }
    const passengers = [...Array.from({ length: adults }, () => ({ type: "adult" as const })), ...childAges.map(age => ({ age })), ...infantAges.map(age => ({ age }))];
    setSearching(true);
    try {
      const response = await fetch("/api/flights/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slices, passengers, cabin_class: cabin === "premium-economy" ? "premium_economy" : cabin }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Flight search failed.");
      setOffers(payload.offers ?? []);
      setTestMode(payload.live_mode !== true);
      if (!payload.offers?.length) setSearchError(ar ? "لم تُرجع Duffel رحلات متاحة لهذا البحث. جرّب تاريخاً أو مساراً آخر." : "Duffel returned no available offers. Try another date or route.");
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
  return <section className="overflow-visible rounded-[28px] border border-[#e6dfd1] bg-white shadow-[0_24px_70px_-42px_rgba(38,55,47,.30)]">
    <div className="rounded-t-[28px] bg-[#26372f] px-5 py-6 text-white sm:px-8 sm:py-8">
      <p className="text-[11px] font-extrabold tracking-[.2em] text-[#e4c77f]">SAKANI · FLIGHTS</p>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{ar ? "احجز رحلتك القادمة بكل سهولة" : "Book your next trip with ease"}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">{ar ? "قارن خيارات الرحلات، اختر الأنسب، ثم أرسل طلب الحجز إلى فريق سكني لتأكيد السعر والتوفر." : "Compare flight options, choose what suits you, and send your booking request to Sakani for fare and availability confirmation."}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-[#f3e8c9]"><span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">✓ {ar ? "بحث قبل تسجيل الدخول" : "Search without sign-in"}</span><span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">✓ {ar ? "وجهات حول العالم" : "Worldwide destinations"}</span><span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">✓ {ar ? "الدفع إلى سكني بعد التأكيد" : "Pay Sakani after confirmation"}</span></div>
    </div>
    <div className="border-b border-[#e9e2d5] bg-[#f7f5ef] px-5 pt-4 sm:px-7">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={ar?"نوع الرحلة":"Trip type"}>
        {([["round",ar?"ذهاب وعودة":"Round trip"],["oneway",ar?"ذهاب فقط":"One way"],["multi",ar?"متعدد المدن":"Multi-city"]] as [TripType,string][]).map(([value,label])=><button key={value} type="button" role="tab" aria-selected={tripType===value} onClick={()=>setTripType(value)} className={`rounded-lg border-b-[3px] px-4 py-3 text-sm font-bold transition ${tripType===value?"border-[#26372f] bg-white text-[#26372f]":"border-transparent text-[#777d75] hover:text-[#26372f]"}`}>{label}</button>)}
      </div>
    </div>
    <form onSubmit={searchFlights} className="grid gap-5 bg-[#fffefa] p-5 sm:gap-6 sm:p-8">
      <input type="hidden" name="service" value="travel"/><input type="hidden" name="tripType" value={tripType}/>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("origin",origin,setOrigin,ar?"مدينة المغادرة":"From",originMatches)}
        {field("destination",destination,setDestination,ar?"مدينة الوصول":"To",destinationMatches)}
      </div>
      {tripType !== "multi" ? <div className={`grid gap-4 ${tripType==="round"?"sm:grid-cols-2":"sm:grid-cols-1"}`}>
        <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"تاريخ المغادرة":"DEPARTURE"}<span className="relative flex min-h-[58px] w-full items-center justify-between rounded-xl border border-[#e2e4de] bg-white px-3.5"><span dir={ar?"rtl":"ltr"} style={{ direction: ar ? "rtl" : "ltr", unicodeBidi: "isolate", writingMode: "horizontal-tb" }} className="text-sm font-normal text-[#58625c]">{depart ? (ar ? depart.split("-").reverse().join(" / ") : depart) : (ar ? "يوم / شهر / سنة" : "DD / MM / YYYY")}</span><svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#202725]" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg><input name="depart" required type="date" dir="ltr" lang="en" min={today} value={depart} onChange={e=>setDepart(e.target.value)} aria-label={ar?"تاريخ المغادرة":"Departure date"} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/></span></label>
        {tripType==="round" && <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"تاريخ العودة":"RETURN"}<span className="relative flex min-h-[58px] w-full items-center justify-between rounded-xl border border-[#e2e4de] bg-white px-3.5"><span dir={ar?"rtl":"ltr"} style={{ direction: ar ? "rtl" : "ltr", unicodeBidi: "isolate", writingMode: "horizontal-tb" }} className="text-sm font-normal text-[#58625c]">{returnDate ? (ar ? returnDate.split("-").reverse().join(" / ") : returnDate) : (ar ? "يوم / شهر / سنة" : "DD / MM / YYYY")}</span><svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#202725]" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg><input name="return" required type="date" dir="ltr" lang="en" min={depart || today} value={returnDate} onChange={e=>setReturnDate(e.target.value)} aria-label={ar?"تاريخ العودة":"Return date"} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/></span></label>}
      </div> : <div className="grid gap-3">
        <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"تاريخ الرحلة الأولى":"FIRST FLIGHT DATE"}<input required type="date" min={today} name="depart" value={depart} onChange={e=>setDepart(e.target.value)} className="w-full rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal"/></label>
        {segments.map((segment,i)=><div key={i} className="grid gap-3 rounded-2xl border border-[#e8e4dc] bg-[#fbfaf7] p-4 sm:grid-cols-[1fr_1fr_180px]">
          <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?`المغادرة — الرحلة ${i+1}`:`FROM — FLIGHT ${i+1}`}<input required name={`origin_${i+2}`} value={segment.origin} onChange={e=>setSegments(old=>old.map((s,j)=>j===i?{...s,origin:e.target.value}:s))} placeholder={ar?"مدينة المغادرة":"Departure city"} className="w-full rounded-xl border border-[#e2e4de] bg-white p-3 text-sm"/></label>
          <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"مدينة الوصول":"TO"}<input required name={`destination_${i+2}`} value={segment.destination} onChange={e=>setSegments(old=>old.map((s,j)=>j===i?{...s,destination:e.target.value}:s))} placeholder={ar?"مدينة الوصول":"Arrival city"} className="w-full rounded-xl border border-[#e2e4de] bg-white p-3 text-sm"/></label>
          <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"تاريخ الرحلة":"DATE"}<input required type="date" min={today} name={`depart_${i+2}`} value={segment.date} onChange={e=>setSegments(old=>old.map((s,j)=>j===i?{...s,date:e.target.value}:s))} className="w-full rounded-xl border border-[#e2e4de] bg-white p-3 text-sm"/></label>
        </div>)}
        <button type="button" disabled={segments.length>=5} onClick={()=>setSegments(old=>[...old,{origin:"",destination:"",date:""}])} className="justify-self-start rounded-full border border-[#c6a45b] px-4 py-2 text-sm font-bold text-[#26372f] disabled:opacity-40">＋ {ar?"إضافة رحلة":"Add another flight"}</button>
      </div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#d7e0eb] bg-white p-4">
          <p className="mb-1 text-xs font-bold text-[#58625c]">{ar?"المسافرون":"TRAVELLERS"}</p>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-bold text-[#27342d]"><span>{totalPassengers} {ar?"مسافر":"traveller(s)"}</span><span className="text-[#9a7a3d]">⌄</span></summary>
            <div className="divide-y divide-[#eeeae2] border-t border-[#eeeae2] pt-1">
              {counter(ar?"بالغون":"Adults",ar?"12 سنة فأكثر":"12 years and above",adults,setAdults,1,9)}
              {counter(ar?"أطفال":"Children",ar?"من 2 إلى 11 سنة":"Ages 2–11",children,(n)=>{setChildren(n);setChildAges(old=>Array.from({length:n},(_,i)=>old[i]??0));},0,8)}
              {counter(ar?"رضع":"Infants",ar?"أقل من سنتين":"Under 2 years",infants,(n)=>{setInfants(n);setInfantAges(old=>Array.from({length:n},(_,i)=>old[i]??-1));},0,adults)}
            </div>
          </details>
          <input type="hidden" name="passengers" value={totalPassengers}/><input type="hidden" name="adults" value={adults}/><input type="hidden" name="children" value={children}/><input type="hidden" name="infants" value={infants}/>
        </div>
        <label className="grid content-start gap-2 rounded-2xl border border-[#e2e4de] bg-white p-4 text-xs font-bold text-[#58625c]">{ar?"درجة السفر":"CABIN CLASS"}<select name="cabin" value={cabin} onChange={e=>setCabin(e.target.value)} className="w-full rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal text-[#27342d]"><option value="economy">{ar?"اقتصادية":"Economy"}</option><option value="premium-economy">{ar?"اقتصادية مميزة":"Premium economy"}</option><option value="business">{ar?"رجال الأعمال":"Business"}</option><option value="first">{ar?"الأولى":"First class"}</option></select></label>
      </div>
      {(children > 0 || infants > 0) && <div className="grid gap-3 rounded-xl border border-[#e6dfd1] bg-[#f7f5ef] p-4 sm:grid-cols-2">
        {childAges.map((age,i)=><label key={"child-"+i} className="grid gap-2 text-xs font-bold text-[#58625c]">{ar ? "عمر الطفل" : "Child age"} {i+1}<select required value={age || ""} onChange={e=>setChildAges(old=>old.map((v,j)=>j===i?Number(e.target.value):v))} className="rounded-lg border border-[#ded8ca] bg-white p-3 text-sm"><option value="">{ar ? "اختر العمر" : "Select age"}</option>{Array.from({length:10},(_,j)=>j+2).map(n=><option key={n} value={n}>{n}</option>)}</select></label>)}
        {infantAges.map((age,i)=><label key={"infant-"+i} className="grid gap-2 text-xs font-bold text-[#58625c]">{ar ? "عمر الرضيع بالأشهر/السنوات" : "Infant age"} {i+1}<select required value={age < 0 ? "" : age} onChange={e=>setInfantAges(old=>old.map((v,j)=>j===i?Number(e.target.value):v))} className="rounded-lg border border-[#ded8ca] bg-white p-3 text-sm"><option value="">{ar ? "اختر العمر" : "Select age"}</option><option value="0">{ar ? "أقل من سنة" : "Under 1 year"}</option><option value="1">1</option></select></label>)}
      </div>}
      <button type="submit" disabled={searching||!origin.trim()||!destination.trim()||!depart||tripType==="round"&&!returnDate||totalPassengers>9} className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#26372f] px-6 py-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#26372f] disabled:cursor-not-allowed disabled:opacity-50">{searching ? (ar?"جارٍ البحث عن الرحلات...":"Searching flights...") : (ar?"ابحث عن الرحلات المتاحة":"Search available flights")} <span aria-hidden="true">↗</span></button>
      {searchError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{searchError}</p>}
      {offers.length > 0 && <section className="grid gap-3" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-base font-extrabold text-[#202725]">{ar ? "اختر رحلتك" : "Choose your flight"} ({offers.length})</h3><p className="mt-1 text-xs text-[#777d75]">{ar ? "رتّب العروض حسب السعر أو وقت المغادرة." : "Sort available offers by price or departure time."}</p></div><div className="flex flex-wrap items-center gap-2"><label className="text-xs font-bold text-[#626a62]">{ar ? "ترتيب:" : "Sort:"}<select value={sortBy} onChange={e=>setSortBy(e.target.value as "price" | "departure")} className="ms-2 rounded-xl border border-[#ded8ca] bg-white px-3 py-2 text-xs font-semibold text-[#26372f]"><option value="price">{ar ? "الأقل سعراً" : "Lowest price"}</option><option value="departure">{ar ? "الأقرب مغادرة" : "Earliest departure"}</option></select></label>{testMode && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">{ar ? "نتائج اختبار Duffel" : "Duffel test results"}</span>}</div></div>
        {sortedOffers.map(offer=><article key={offer.id} className="rounded-2xl border border-[#e6dfd1] bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold text-[#202725]">{offer.owner.name}</p><p className="mt-1 text-xs text-[#777d75]">{offer.slices.map((s,i)=>s.segments.map(seg=>seg.origin.iata_code+" → "+seg.destination.iata_code).join(" · ")).join(" / ")}</p></div><div className="text-end"><p className="text-lg font-extrabold tabular-nums text-[#26372f]">{Number(offer.total_amount).toLocaleString(ar ? "ar-EG" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {offer.total_currency}</p><p className="mt-1 text-xs font-bold text-[#9a7839]">{ar ? "السعر النهائي المبدئي من سكني" : "Preliminary final Sakani price"}</p></div></div>
          {offer.slices.map((slice,i)=><div key={i} className="mt-3 border-t border-[#edf0f4] pt-3 text-xs text-[#626a62]">{slice.segments.map((seg,j)=><p key={j} className="py-1">{seg.operating_carrier?.name || offer.owner.name} · {seg.marketing_carrier_flight_number || ""} · {new Date(seg.departing_at).toLocaleString()} → {new Date(seg.arriving_at).toLocaleString()}</p>)}</div>)}
          <p className="mt-2 text-[11px] text-[#8a918c]">{ar ? "السعر والتوفر قابلان للتغيير قبل التأكيد النهائي." : "Fare and availability may change before final confirmation."}</p>
          <Link href={`/${locale}/requests/new?service=travel&flightOffer=${encodeURIComponent(offer.id)}&flightPrice=${encodeURIComponent(offer.total_amount + " " + offer.total_currency)}&airline=${encodeURIComponent(offer.owner.name)}&flightRoute=${encodeURIComponent(offer.slices.map(slice => slice.segments.map(segment => (segment.origin.iata_code || "") + " → " + (segment.destination.iata_code || "")).join(" · ")).join(" / "))}&passengers=${totalPassengers}&cabin=${encodeURIComponent(cabin)}`} className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#202725] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#39413d]">{ar ? "طلب حجز هذه الرحلة" : "Request this flight"}</Link>
        </article>)}
      </section>}
      <div className="rounded-xl bg-[#f2f7fc] px-4 py-3 text-xs leading-6 text-[#626a62]">{ar?"هذه الخطوة تجمع تفاصيل الرحلة لإرسال طلب حجز مبدئي إلى سكني. لا تظهر أسعار أو مقاعد غير مؤكدة؛ يراجع فريقنا الخيارات والتكلفة ثم يرسل لك عرض سكني النهائي قبل الدفع.":"This step collects your itinerary for a preliminary Sakani booking request. No unverified fares or seats are shown. Our team checks options and sends Sakani's final quote before payment."}</div>
      <div className="grid gap-3 border-t border-[#e9e2d5] pt-5 sm:grid-cols-3">
        {[{n:"01",a:"أرسل تفاصيل الرحلة",e:"Send your itinerary",d:"المسار والتواريخ وعدد المسافرين"},{n:"02",a:"نراجع الخيارات",e:"We review options",d:"يتحقق فريق سكني من السعر والتوفر"},{n:"03",a:"أكد وادفع لسكني",e:"Confirm with Sakani",d:"تستلم عرض السعر النهائي قبل التحويل"}].map((s,i)=><div key={s.n} className="flex gap-3 rounded-xl bg-[#f7f5ef] p-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f3ead4] text-xs font-extrabold text-[#26372f]">{s.n}</span><div><p className="text-sm font-bold text-[#26372f]">{ar?s.a:s.e}</p><p className="mt-1 text-xs leading-5 text-[#72786f]">{s.d}</p></div></div>)}
      </div>
    </form>
  </section>;
}
