"use client";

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
  const [stopsFilter, setStopsFilter] = useState<"any" | "direct" | "one">("any");
  const [maxPrice, setMaxPrice] = useState("");
  const visibleOffers = sortedOffers.filter((offer) => {
    const stops = Math.max(0, (offer.slices[0]?.segments.length ?? 1) - 1);
    const matchesStops = stopsFilter === "any" || (stopsFilter === "direct" ? stops === 0 : stops <= 1);
    const matchesPrice = !maxPrice || Number(offer.total_amount) <= Number(maxPrice);
    return matchesStops && matchesPrice;
  });
  const formatDate = (value: string) => value ? new Date(value + "T12:00:00").toLocaleDateString(ar ? "ar-EG" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
  const formatTime = (value: string) => new Date(value).toLocaleTimeString(ar ? "ar-EG" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  return <div className="w-full overflow-hidden bg-[#eaf4fb] pb-14 text-[#202725]">
    <section className="relative isolate min-h-[340px] overflow-hidden bg-[#287fbd] text-white sm:min-h-[470px]">
      <img aria-hidden="true" alt="" src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2000&q=90" className="absolute inset-0 h-full w-full object-cover object-center"/>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#075184]/75 via-[#1478ad]/35 to-[#1b86bd]/10"/>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#eaf4fb] via-[#eaf4fb]/45 to-transparent"/>
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-center px-5 pb-32 pt-12 sm:min-h-[470px] sm:px-8 sm:pb-40">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold tracking-[.22em] text-white drop-shadow">SAKANI · FLIGHTS</p>
          <h2 className="mt-3 max-w-xl text-3xl font-black leading-[1.12] tracking-tight drop-shadow sm:text-5xl">{ar ? "إلى أين تريد السفر؟" : "Where will you fly today?"}</h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-white drop-shadow sm:text-base">{ar ? "رحلتك تبدأ من هنا. اكتشف وجهتك القادمة مع سكني." : "Your next journey starts here. Discover the world with Sakani."}</p>
          <span className="mt-5 inline-flex rounded-full border border-white/60 bg-white/20 px-4 py-2 text-xs font-bold text-white backdrop-blur">{ar ? "ابحث وقارن الرحلات بسهولة" : "Search and compare flights with ease"}</span>
        </div>
      </div>
    </section>
    <section className="relative z-10 mx-auto -mt-24 max-w-7xl px-3 sm:-mt-32 sm:px-6">
      <section className="overflow-visible rounded-[24px] border border-[#e0eaf0] bg-white shadow-[0_24px_60px_-30px_rgba(17,73,111,.38)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0f1] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label={ar ? "نوع الرحلة" : "Trip type"}>
            {([["round",ar?"ذهاب وعودة":"Round trip"],["oneway",ar?"ذهاب فقط":"One way"],["multi",ar?"متعدد المدن":"Multi-city"]] as [TripType,string][]).map(([value,label])=><button key={value} type="button" role="tab" aria-selected={tripType===value} onClick={()=>setTripType(value)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${tripType===value?"bg-[#26372f] text-white shadow-sm":"text-[#65716a] hover:bg-[#f2f4f2]"}`}>{label}</button>)}
          </div>
          <span className="text-xs text-[#7b8580]">{ar ? "أسعار وتوفر مبدئيان حتى تأكيد سكني" : "Fares and availability are preliminary until confirmed"}</span>
        </div>

        <form onSubmit={searchFlights} className="p-4 sm:p-6">
          <input type="hidden" name="service" value="travel"/><input type="hidden" name="tripType" value={tripType}/>
          <div className="grid grid-cols-[minmax(0,1fr)_34px_minmax(0,1fr)] items-end gap-2 sm:grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] sm:gap-3">
            <div className="min-w-0">{field("origin",origin,setOrigin,ar?"مدينة المغادرة":"Leaving from",originMatches)}</div>
            <button type="button" aria-label={ar?"تبديل مدينتي المغادرة والوصول":"Swap departure and arrival"} onClick={()=>{setOrigin(destination);setDestination(origin);}} className="mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-full border border-[#dfe4e3] bg-[#f5f9fc] text-lg text-[#287fbd] shadow-sm transition hover:border-[#8ebbd8] hover:bg-[#edf6fc] sm:h-10 sm:w-10 sm:text-xl">⇄</button>
            <div className="min-w-0">{field("destination",destination,setDestination,ar?"مدينة الوصول":"Going to",destinationMatches)}</div>
          </div>

          {tripType !== "multi" ? <div className={`mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-3 ${tripType==="round"?"lg:grid-cols-3":"sm:grid-cols-2"}`}>
            <label className="grid gap-2 text-xs font-bold text-[#59655e]">{ar?"تاريخ المغادرة":"DEPARTURE"}<span className="relative flex min-h-[54px] items-center justify-between rounded-xl border border-[#dfe4e3] bg-white px-3.5"><span className="text-sm font-medium text-[#27342d]">{depart ? formatDate(depart) : (ar?"اختر تاريخ المغادرة":"Select departure date")}</span><span className="text-lg text-[#718078]">▦</span><input name="depart" required type="date" dir="ltr" lang="en" min={today} value={depart} onChange={e=>setDepart(e.target.value)} aria-label={ar?"تاريخ المغادرة":"Departure date"} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/></span></label>
            {tripType==="round" && <label className="grid gap-2 text-xs font-bold text-[#59655e]">{ar?"تاريخ العودة":"RETURN"}<span className="relative flex min-h-[54px] items-center justify-between rounded-xl border border-[#dfe4e3] bg-white px-3.5"><span className="text-sm font-medium text-[#27342d]">{returnDate ? formatDate(returnDate) : (ar?"اختر تاريخ العودة":"Select return date")}</span><span className="text-lg text-[#718078]">▦</span><input name="return" required type="date" dir="ltr" lang="en" min={depart || today} value={returnDate} onChange={e=>setReturnDate(e.target.value)} aria-label={ar?"تاريخ العودة":"Return date"} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/></span></label>}
            <details className="group relative">
              <summary className="grid min-h-[54px] cursor-pointer list-none content-center gap-1 rounded-xl border border-[#dfe4e3] bg-white px-3.5 text-xs font-bold text-[#59655e]"><span>{ar?"المسافرون ودرجة السفر":"TRAVELLERS & CLASS"}</span><span className="text-sm font-semibold text-[#27342d]">{totalPassengers} {ar?"مسافر":"travellers"} · {cabin==="economy"?(ar?"اقتصادية":"Economy"):cabin==="business"?(ar?"رجال الأعمال":"Business"):cabin==="first"?(ar?"الأولى":"First"): (ar?"اقتصادية مميزة":"Premium economy")} <span className="float-end text-[#8a958e]">⌄</span></span></summary>
              <div className="absolute end-0 top-full z-40 mt-2 w-[min(340px,calc(100vw-40px))] rounded-2xl border border-[#e1e5e7] bg-white p-4 shadow-2xl">
                <div className="divide-y divide-[#edf0f1]">
                  {counter(ar?"بالغون":"Adults",ar?"12 سنة فأكثر":"12 years and above",adults,setAdults,1,9)}
                  {counter(ar?"أطفال":"Children",ar?"من 2 إلى 11 سنة":"Ages 2–11",children,(n)=>{setChildren(n);setChildAges(old=>Array.from({length:n},(_,i)=>old[i]??0));},0,8)}
                  {counter(ar?"رضع":"Infants",ar?"أقل من سنتين":"Under 2 years",infants,(n)=>{setInfants(n);setInfantAges(old=>Array.from({length:n},(_,i)=>old[i]??-1));},0,adults)}
                </div>
                <label className="mt-3 grid gap-2 border-t border-[#edf0f1] pt-3 text-xs font-bold text-[#59655e]">{ar?"درجة السفر":"CABIN CLASS"}<select value={cabin} onChange={e=>setCabin(e.target.value)} className="rounded-lg border border-[#dfe4e3] bg-white p-3 text-sm font-normal"><option value="economy">{ar?"اقتصادية":"Economy"}</option><option value="premium-economy">{ar?"اقتصادية مميزة":"Premium economy"}</option><option value="business">{ar?"رجال الأعمال":"Business"}</option><option value="first">{ar?"الأولى":"First class"}</option></select></label>
                <button type="button" onClick={e=>{const details=e.currentTarget.closest("details");details?.removeAttribute("open");}} className="mt-3 w-full rounded-lg bg-[#26372f] py-2.5 text-sm font-bold text-white">{ar?"تم":"Done"}</button>
              </div>
              <input type="hidden" name="passengers" value={totalPassengers}/><input type="hidden" name="adults" value={adults}/><input type="hidden" name="children" value={children}/><input type="hidden" name="infants" value={infants}/>
            </details>
          </div> : <div className="mt-4 grid gap-3">
            <label className="grid gap-2 text-xs font-bold text-[#59655e]">{ar?"تاريخ الرحلة الأولى":"FIRST FLIGHT DATE"}<input required type="date" min={today} name="depart" value={depart} onChange={e=>setDepart(e.target.value)} className="rounded-xl border border-[#dfe4e3] bg-white p-3.5 text-sm font-normal"/></label>
            {segments.map((segment,i)=><div key={i} className="grid gap-3 rounded-xl border border-[#e7ebea] bg-[#fafbfa] p-3 sm:grid-cols-[1fr_1fr_180px]">
              <label className="grid gap-2 text-xs font-bold text-[#59655e]">{ar?`المغادرة — الرحلة ${i+2}`:`FROM — FLIGHT ${i+2}`}<input required name={`origin_${i+2}`} value={segment.origin} onChange={e=>setSegments(old=>old.map((s,j)=>j===i?{...s,origin:e.target.value}:s))} placeholder={ar?"مدينة المغادرة":"Departure city"} className="rounded-lg border border-[#dfe4e3] bg-white p-3 text-sm font-normal"/></label>
              <label className="grid gap-2 text-xs font-bold text-[#59655e]">{ar?"مدينة الوصول":"TO"}<input required name={`destination_${i+2}`} value={segment.destination} onChange={e=>setSegments(old=>old.map((s,j)=>j===i?{...s,destination:e.target.value}:s))} placeholder={ar?"مدينة الوصول":"Arrival city"} className="rounded-lg border border-[#dfe4e3] bg-white p-3 text-sm font-normal"/></label>
              <label className="grid gap-2 text-xs font-bold text-[#59655e]">{ar?"التاريخ":"DATE"}<input required type="date" min={today} name={`depart_${i+2}`} value={segment.date} onChange={e=>setSegments(old=>old.map((s,j)=>j===i?{...s,date:e.target.value}:s))} className="rounded-lg border border-[#dfe4e3] bg-white p-3 text-sm font-normal"/></label>
            </div>)}
            <button type="button" disabled={segments.length>=4} onClick={()=>setSegments(old=>[...old,{origin:"",destination:"",date:""}])} className="justify-self-start rounded-lg border border-[#c6a45b] px-4 py-2 text-sm font-bold text-[#26372f] disabled:opacity-40">＋ {ar?"إضافة رحلة":"Add another flight"}</button>
            <div className="grid gap-3 sm:grid-cols-2">
              <details className="group rounded-xl border border-[#dfe4e3] bg-white p-3">
                <summary className="cursor-pointer list-none text-xs font-bold text-[#59655e]">{ar?"المسافرون":"TRAVELLERS"} · <span className="text-sm text-[#27342d]">{totalPassengers}</span> <span className="float-end">⌄</span></summary>
                <div className="mt-2 divide-y divide-[#edf0f1]">{counter(ar?"بالغون":"Adults",ar?"12 سنة فأكثر":"12 years and above",adults,setAdults,1,9)}{counter(ar?"أطفال":"Children",ar?"من 2 إلى 11 سنة":"Ages 2–11",children,(n)=>{setChildren(n);setChildAges(old=>Array.from({length:n},(_,i)=>old[i]??0));},0,8)}{counter(ar?"رضع":"Infants",ar?"أقل من سنتين":"Under 2 years",infants,(n)=>{setInfants(n);setInfantAges(old=>Array.from({length:n},(_,i)=>old[i]??-1));},0,adults)}</div>
              </details>
              <label className="grid gap-2 rounded-xl border border-[#dfe4e3] bg-white p-3 text-xs font-bold text-[#59655e]">{ar?"درجة السفر":"CABIN CLASS"}<select name="cabin" value={cabin} onChange={e=>setCabin(e.target.value)} className="rounded-lg border border-[#dfe4e3] bg-white p-2.5 text-sm font-normal"><option value="economy">{ar?"اقتصادية":"Economy"}</option><option value="premium-economy">{ar?"اقتصادية مميزة":"Premium economy"}</option><option value="business">{ar?"رجال الأعمال":"Business"}</option><option value="first">{ar?"الأولى":"First class"}</option></select></label>
            </div>
          </div>}

          {(children > 0 || infants > 0) && <div className="mt-4 grid gap-3 rounded-xl border border-[#e6dfd1] bg-[#faf9f5] p-4 sm:grid-cols-2">
            {childAges.map((age,i)=><label key={"child-"+i} className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"عمر الطفل":"Child age"} {i+1}<select required value={age || ""} onChange={e=>setChildAges(old=>old.map((v,j)=>j===i?Number(e.target.value):v))} className="rounded-lg border border-[#ded8ca] bg-white p-3 text-sm"><option value="">{ar?"اختر العمر":"Select age"}</option>{Array.from({length:10},(_,j)=>j+2).map(n=><option key={n} value={n}>{n}</option>)}</select></label>)}
            {infantAges.map((age,i)=><label key={"infant-"+i} className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"عمر الرضيع":"Infant age"} {i+1}<select required value={age < 0 ? "" : age} onChange={e=>setInfantAges(old=>old.map((v,j)=>j===i?Number(e.target.value):v))} className="rounded-lg border border-[#ded8ca] bg-white p-3 text-sm"><option value="">{ar?"اختر العمر":"Select age"}</option><option value="0">{ar?"أقل من سنة":"Under 1 year"}</option><option value="1">1</option></select></label>)}
          </div>}

          <div className="mt-5 flex flex-col items-stretch gap-3 border-t border-[#edf0f1] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-[#7a8580]">{ar?"لا تحتاج إلى تسجيل الدخول للبحث عن الرحلات.":"No sign-in is required to search flights."}</p>
            <button type="submit" disabled={searching||!origin.trim()||!destination.trim()||!depart||tripType==="round"&&!returnDate||totalPassengers>9} className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#287fbd] px-9 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#176da9] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">{searching ? (ar?"جارٍ البحث...":"Searching...") : (ar?"ابحث عن الرحلات":"Search flights")} <span aria-hidden="true">⌕</span></button>
          </div>
          {searchError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{searchError}</p>}
        </form>
      </section>

      <section className="mx-auto mt-8 max-w-7xl px-3 sm:px-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><p className="text-[11px] font-extrabold tracking-[.18em] text-[#9b7938]">EXPLORE WITH SAKANI</p><h3 className="mt-1 text-xl font-extrabold text-[#25332b]">{ar ? "وجهات قد تعجبك" : "Popular destinations"}</h3></div>
          <span className="text-xs text-[#7b8580]">{ar ? "ابدأ باختيار وجهتك" : "Find your next escape"}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {code:"DXB",city:ar?"دبي":"Dubai",country:ar?"الإمارات":"United Arab Emirates",image:"https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=85"},
            {code:"JED",city:ar?"جدة":"Jeddah",country:ar?"السعودية":"Saudi Arabia",image:"https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=800&q=85"},
            {code:"IST",city:ar?"إسطنبول":"Istanbul",country:ar?"تركيا":"Türkiye",image:"https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=85"},
            {code:"CAI",city:ar?"القاهرة":"Cairo",country:ar?"مصر":"Egypt",image:"https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=800&q=85"}
          ].map(place=><button key={place.code} type="button" onClick={()=>{setDestination(place.city+" ("+place.code+")");window.scrollTo({top:0,behavior:"smooth"});}} className="group relative min-h-40 overflow-hidden rounded-2xl bg-[#26372f] text-start shadow-sm sm:min-h-52">
            <img src={place.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
            <span className="absolute inset-0 bg-gradient-to-t from-[#14251e]/90 via-[#14251e]/10 to-transparent"/>
            <span className="absolute bottom-0 start-0 p-4 text-white"><span className="block text-lg font-extrabold">{place.city}</span><span className="mt-1 block text-xs text-white/80">{place.country} · {place.code}</span></span>
          </button>)}
        </div>
      </section>

      {offers.length > 0 && <section id="flight-results" className="mt-8 scroll-mt-6" aria-live="polite">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-bold tracking-widest text-[#9b7938]">{ar?"نتائج البحث":"SEARCH RESULTS"}</p><h3 className="mt-1 text-xl font-extrabold">{ar?"الرحلات المتاحة":"Available flights"} <span className="text-base font-semibold text-[#7b8580]">({visibleOffers.length})</span></h3><p className="mt-1 text-sm text-[#718078]">{origin.split("(")[0].trim()} → {destination.split("(")[0].trim()} · {formatDate(depart)} {tripType==="round" ? "· "+formatDate(returnDate) : ""}</p></div>
          <label className="flex items-center gap-2 text-xs font-bold text-[#59655e]">{ar?"ترتيب حسب":"Sort by"}<select value={sortBy} onChange={e=>setSortBy(e.target.value as "price" | "departure")} className="rounded-lg border border-[#dfe4e3] bg-white px-3 py-2.5 text-sm"><option value="price">{ar?"أقل سعر":"Lowest price"}</option><option value="departure">{ar?"وقت المغادرة":"Departure time"}</option></select></label>
        </div>
        <div className="grid gap-4 lg:grid-cols-[230px_1fr]">
          <aside className="h-fit rounded-xl border border-[#e1e5e7] bg-white p-4">
            <h4 className="font-extrabold">{ar?"تصفية النتائج":"Filter results"}</h4>
            <div className="mt-4 border-t border-[#edf0f1] pt-4">
              <p className="mb-3 text-sm font-bold">{ar?"عدد التوقفات":"Stops"}</p>
              <div className="grid gap-2 text-sm">
                {([["any",ar?"كل الرحلات":"Any"],["direct",ar?"مباشرة فقط":"Nonstop only"],["one",ar?"توقف واحد كحد أقصى":"Up to 1 stop"]] as ["any"|"direct"|"one",string][]).map(([value,label])=><label key={value} className="flex cursor-pointer items-center gap-2"><input type="radio" name="stops" checked={stopsFilter===value} onChange={()=>setStopsFilter(value)} className="accent-[#26372f]"/>{label}</label>)}
              </div>
            </div>
            <div className="mt-4 border-t border-[#edf0f1] pt-4">
              <label className="grid gap-2 text-sm font-bold">{ar?"أقصى سعر":"Maximum price"}<input type="number" min="0" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder={ar?"بلا حد":"No limit"} className="w-full rounded-lg border border-[#dfe4e3] p-2.5 text-sm font-normal"/></label>
            </div>
            <button type="button" onClick={()=>{setStopsFilter("any");setMaxPrice("");}} className="mt-4 text-xs font-bold text-[#80652f] underline">{ar?"مسح الفلاتر":"Clear filters"}</button>
          </aside>
          <div className="grid content-start gap-3">
            {testMode && <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">{ar?"هذه نتائج بيئة الاختبار وليست أسعار حجز مباشرة.":"These are test-environment results, not live booking fares."}</p>}
            {visibleOffers.map(offer=><article key={offer.id} className="overflow-hidden rounded-2xl border border-[#e7e1d5] bg-white shadow-[0_12px_34px_-24px_rgba(38,55,47,.35)] transition hover:border-[#b8c4b9] hover:shadow-[0_16px_38px_-24px_rgba(38,55,47,.35)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0f1] px-4 py-3">
                <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f3ead4] text-sm font-extrabold text-[#26372f]">{offer.owner.name.slice(0,2).toUpperCase()}</span><div><p className="text-sm font-extrabold">{offer.owner.name}</p><p className="text-xs text-[#7b8580]">{ar?"شركة الطيران":"Airline"}</p></div></div>
                <span className="rounded-full bg-[#f5f7f5] px-3 py-1.5 text-xs font-semibold text-[#5d6b62]">{Math.max(0,(offer.slices[0]?.segments.length ?? 1)-1)===0?(ar?"مباشرة":"Nonstop"):(ar?"توقف":"Stopover")}</span>
              </div>
              <div className="grid gap-4 p-4 sm:grid-cols-[1fr_190px] sm:items-center">
                <div className="grid gap-3 sm:grid-cols-[1fr_1.2fr_1fr] sm:items-center">
                  {offer.slices[0]?.segments.length ? <>
                    <div><p className="text-2xl font-extrabold tabular-nums">{formatTime(offer.slices[0].segments[0].departing_at)}</p><p className="mt-1 text-sm font-bold">{offer.slices[0].segments[0].origin.iata_code || origin.match(/[A-Z]{3}/)?.[0]}</p><p className="text-xs text-[#7b8580]">{formatDate(offer.slices[0].segments[0].departing_at.slice(0,10))}</p></div>
                    <div className="px-2 text-center"><p className="text-xs text-[#7b8580]">{offer.slices[0].segments.length===1?(ar?"رحلة مباشرة":"Direct flight"):(ar?`${offer.slices[0].segments.length-1} توقف`:`${offer.slices[0].segments.length-1} stop(s)`)}</p><div className="relative my-2 h-px bg-[#cbd4ce]"><span className="absolute start-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#87988c] bg-white"/></div><p className="text-xs text-[#7b8580]">{ar?"تفاصيل المدة حسب المقاطع":"Segment details below"}</p></div>
                    <div className="sm:text-end"><p className="text-2xl font-extrabold tabular-nums">{formatTime(offer.slices[0].segments[offer.slices[0].segments.length-1].arriving_at)}</p><p className="mt-1 text-sm font-bold">{offer.slices[0].segments[offer.slices[0].segments.length-1].destination.iata_code || destination.match(/[A-Z]{3}/)?.[0]}</p><p className="text-xs text-[#7b8580]">{formatDate(offer.slices[0].segments[offer.slices[0].segments.length-1].arriving_at.slice(0,10))}</p></div>
                  </> : <p className="text-sm text-[#7b8580]">{ar?"تفاصيل الرحلة غير متاحة":"Flight details unavailable"}</p>}
                </div>
                <div className="border-t border-[#edf0f1] pt-3 sm:border-s sm:border-t-0 sm:pt-0 sm:ps-4">
                  <p className="text-xs text-[#7b8580]">{ar?"السعر الإجمالي":"Total price"}</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#26372f]">{Number(offer.total_amount).toLocaleString(ar?"ar-EG":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} <span className="text-sm">{offer.total_currency}</span></p>
                  <p className="mt-1 text-[11px] text-[#9b7938]">{ar?"السعر المبدئي من سكني":"Preliminary Sakani fare"}</p>
                  <button type="button" onClick={() => { sessionStorage.setItem("sakani-flight-selected-offer", offer.id); window.location.assign("/" + locale + "/flights/passengers"); }} className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-[#26372f] px-4 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#3c5146]">{ar?"اختيار الرحلة":"Select flight"} →</button>
                </div>
              </div>
              <details className="border-t border-[#edf0f1] px-4 py-3">
                <summary className="cursor-pointer text-xs font-bold text-[#5f6d64]">{ar?"عرض تفاصيل الرحلة":"View flight details"}</summary>
                <div className="mt-3 grid gap-2">
                  {offer.slices.map((slice,i)=><div key={i} className="rounded-lg bg-[#f7f8f7] p-3">{slice.segments.map((seg,j)=><div key={j} className="flex flex-wrap items-center justify-between gap-2 py-1 text-xs text-[#59655e]"><span>{seg.operating_carrier?.name||offer.owner.name} · {seg.marketing_carrier_flight_number||""}</span><span>{formatTime(seg.departing_at)} → {formatTime(seg.arriving_at)}</span></div>)}</div>)}
                </div>
              </details>
            </article>)}
            {visibleOffers.length===0 && <div className="rounded-xl border border-dashed border-[#cbd4ce] bg-white p-8 text-center"><p className="font-bold">{ar?"لا توجد نتائج تطابق الفلاتر":"No flights match these filters"}</p><button type="button" onClick={()=>{setStopsFilter("any");setMaxPrice("");}} className="mt-2 text-sm font-bold text-[#80652f] underline">{ar?"إظهار كل الرحلات":"Show all flights"}</button></div>}
          </div>
        </div>
      </section>}

      <div className="mt-6 grid gap-3 rounded-xl border border-[#e1e5e7] bg-white p-4 sm:grid-cols-3">
        {[{n:"01",a:"أرسل تفاصيل الرحلة",e:"Send your itinerary",d:"المسار والتواريخ وعدد المسافرين"},{n:"02",a:"نراجع السعر والتوفر",e:"We verify fare and availability",d:"يتحقق فريق سكني من العرض قبل التأكيد"},{n:"03",a:"أكد وادفع لسكني",e:"Confirm and pay Sakani",d:"تستلم عرض السعر النهائي قبل التحويل"}].map((s)=><div key={s.n} className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3ead4] text-xs font-extrabold text-[#26372f]">{s.n}</span><div><p className="text-sm font-bold">{ar?s.a:s.e}</p><p className="mt-1 text-xs leading-5 text-[#7b8580]">{s.d}</p></div></div>)}
      </div>
      <p className="mt-4 text-center text-xs leading-6 text-[#7b8580]">{ar?"لا يتم إصدار التذكرة تلقائياً. يراجع فريق سكني الطلب ويؤكد السعر والتوفر، ثم يرسل تعليمات الدفع وإصدار التذكرة.":"Tickets are not issued automatically. Sakani reviews the request, confirms fare and availability, then provides payment and ticketing instructions."}</p>
    </section>
  </div>;
}
