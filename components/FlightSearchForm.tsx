"use client";

import { useMemo, useState } from "react";

type Airport = { city: string; cityAr: string; airport: string; airportAr: string; code: string; country: string; countryAr: string };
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
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [active, setActive] = useState<"origin" | "destination" | null>(null);
  const [tripType, setTripType] = useState("round");
  const [passengers, setPassengers] = useState("1");
  const [cabin, setCabin] = useState("economy");
  const [depart, setDepart] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const today = new Date().toISOString().slice(0,10);
  const matches = (query: string) => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return airports.slice(0,7);
    return airports.filter(a => [a.city,a.cityAr,a.airport,a.airportAr,a.code,a.country,a.countryAr].some(v => v.toLocaleLowerCase().includes(q))).slice(0,7);
  };
  const originMatches = useMemo(() => matches(origin), [origin]);
  const destinationMatches = useMemo(() => matches(destination), [destination]);
  const choose = (which: "origin" | "destination", a: Airport) => {
    const value = ar ? `${a.cityAr} · ${a.airportAr} (${a.code})` : `${a.city} · ${a.airport} (${a.code})`;
    (which === "origin" ? setOrigin : setDestination)(value);
    setActive(null);
  };
  const field = (which: "origin" | "destination", value: string, setValue: (v:string)=>void, title: string, results: Airport[]) => (
    <div className="relative">
      <label className="mb-2 block text-xs font-bold text-[#58625c]">{title}</label>
      <input name={which} required autoComplete="off" value={value} onFocus={() => setActive(which)} onChange={e => {setValue(e.target.value);setActive(which);}} placeholder={ar ? "اكتب المدينة أو اسم المطار أو الرمز" : "City, airport name or IATA code"} className="w-full min-w-0 rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal outline-none focus:border-[#b99a55]" />
      {active === which && <div className="absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl border border-[#e5e0d6] bg-white p-2 shadow-xl">
        {results.length ? results.map(a => <button type="button" key={a.code} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(which,a)} className="flex w-full items-center gap-3 rounded-xl p-3 text-start hover:bg-[#f7f5ef]">
          <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg bg-[#26372f] text-xs font-extrabold text-[#e4c77f]">{a.code}</span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#202725]">{ar ? a.cityAr : a.city}</span><span className="block truncate text-xs text-[#737b75]">{ar ? a.airportAr : a.airport} · {ar ? a.countryAr : a.country}</span></span>
        </button>) : <p className="p-3 text-sm text-[#737b75]">{ar ? "لا توجد نتيجة في القائمة الحالية. جرّب اسم مدينة أو رمز مطار آخر." : "No match in the current airport list. Try another city or airport code."}</p>}
      </div>}
    </div>
  );
  return <div className="grid gap-4 rounded-3xl bg-[#f7f8f6] p-5 sm:p-7">
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm font-semibold text-[#354139]"><input type="radio" name="tripTypeChoice" checked={tripType==="round"} onChange={()=>setTripType("round")} />{ar?"ذهاب وعودة":"Round trip"}</label>
      <label className="flex items-center gap-2 text-sm font-semibold text-[#354139]"><input type="radio" name="tripTypeChoice" checked={tripType==="oneway"} onChange={()=>setTripType("oneway")} />{ar?"ذهاب فقط":"One way"}</label>
    </div>
    <form action={`/${locale}/requests/new`} method="get" className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="service" value="travel"/><input type="hidden" name="tripType" value={tripType}/>
      {field("origin",origin,setOrigin,ar?"مدينة المغادرة أو المطار":"Departure city or airport",originMatches)}
      {field("destination",destination,setDestination,ar?"مدينة الوصول أو المطار":"Arrival city or airport",destinationMatches)}
      <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"تاريخ المغادرة":"DEPARTURE"}<span className="relative flex min-h-[58px] w-full items-center justify-between rounded-xl border border-[#e2e4de] bg-white px-3.5"><span dir={ar?"rtl":"ltr"} style={{ direction: ar ? "rtl" : "ltr", unicodeBidi: "isolate", writingMode: "horizontal-tb" }} className="text-sm font-normal text-[#58625c]">{depart ? (ar ? depart.split("-").reverse().join(" / ") : depart) : (ar ? "يوم / شهر / سنة" : "DD / MM / YYYY")}</span><svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#202725]" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg><input name="depart" required type="date" dir="ltr" lang="en" min={today} value={depart} onChange={e=>setDepart(e.target.value)} aria-label={ar?"تاريخ المغادرة":"Departure date"} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/></span></label>
      {tripType==="round" && <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"تاريخ العودة":"RETURN"}<span className="relative flex min-h-[58px] w-full items-center justify-between rounded-xl border border-[#e2e4de] bg-white px-3.5"><span dir={ar?"rtl":"ltr"} style={{ direction: ar ? "rtl" : "ltr", unicodeBidi: "isolate", writingMode: "horizontal-tb" }} className="text-sm font-normal text-[#58625c]">{returnDate ? (ar ? returnDate.split("-").reverse().join(" / ") : returnDate) : (ar ? "يوم / شهر / سنة" : "DD / MM / YYYY")}</span><svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#202725]" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg><input name="return" required type="date" dir="ltr" lang="en" min={depart || today} value={returnDate} onChange={e=>setReturnDate(e.target.value)} aria-label={ar?"تاريخ العودة":"Return date"} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/></span></label>}
      <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"عدد المسافرين":"PASSENGERS"}<select name="passengers" value={passengers} onChange={e=>setPassengers(e.target.value)} className="rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm">{[1,2,3,4,5,6,7,8,9].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <label className="grid gap-2 text-xs font-bold text-[#58625c]">{ar?"درجة السفر":"CABIN CLASS"}<select name="cabin" value={cabin} onChange={e=>setCabin(e.target.value)} className="rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm"><option value="economy">{ar?"اقتصادية":"Economy"}</option><option value="premium-economy">{ar?"اقتصادية مميزة":"Premium economy"}</option><option value="business">{ar?"رجال الأعمال":"Business"}</option><option value="first">{ar?"الأولى":"First class"}</option></select></label>
      <button className="rounded-full bg-[#c6a45b] px-5 py-3.5 font-bold text-[#202725] sm:col-span-2">{ar?"ابحث عن الرحلات":"Search flights"} <span aria-hidden="true">↗</span></button>
    </form>
    <p className="text-xs leading-6 text-[#7a817c]">{ar?"اختر المدينة أو المطار من الاقتراحات التي تظهر أثناء الكتابة. قائمة المطارات الحالية أولية، ونتائج الرحلات الحية والحجز الإلكتروني غير متصلين بعد.":"Choose a city or airport from the suggestions. This starter airport directory is not exhaustive; live flight results and online booking are not connected yet."}</p>
  </div>;
}
