"use client";

import { useTransition } from "react";
import { submitBookingRequest } from "@/app/[locale]/requests/actions";

import { useEffect, useMemo, useState } from "react";

type Segment = { departing_at: string; arriving_at: string; operating_carrier?: { name?: string }; origin?: { iata_code?: string }; destination?: { iata_code?: string } };
type Offer = { id: string; total_amount: string; total_currency: string; owner: { name: string }; slices: { segments: Segment[] }[] };
type SearchState = { offers: Offer[]; liveMode: boolean; search: { slices: { origin: string; destination: string; departure_date: string }[]; passengers: { type?: string; age?: number }[]; cabin_class: string }; summary: { origin: string; destination: string; depart: string; returnDate: string; tripType: string; adults: number; children: number; infants: number; cabin: string } };
type Traveller = { firstName: string; middleName: string; lastName: string; dateOfBirth: string; gender: string; nationality: string; passportNumber: string; passportCountry: string; passportExpiry: string; email: string; phone: string; frequentFlyer: string; assistance: string };

const blank = (): Traveller => ({ firstName: "", middleName: "", lastName: "", dateOfBirth: "", gender: "", nationality: "", passportNumber: "", passportCountry: "", passportExpiry: "", email: "", phone: "", frequentFlyer: "", assistance: "" });

export default function FlightPassengerDetails({ locale }: { locale: string }) {
  const ar = locale === "ar";
  const am = locale === "am";
  const [state, setState] = useState<SearchState | null>(null);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [travellers, setTravellers] = useState<Traveller[]>([]);
  const [contactName, setContactName] = useState("");
  const [countryCode, setCountryCode] = useState("+251");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState(true);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const t = (a: string, e: string, m: string) => ar ? a : am ? m : e;
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("sakani-flight-search");
      const selected = sessionStorage.getItem("sakani-flight-selected-offer");
      if (!saved || !selected) return;
      const parsed = JSON.parse(saved) as SearchState;
      const chosen = parsed.offers.find(item => item.id === selected);
      if (!chosen) return;
      setState(parsed);
      setOffer(chosen);
      setTravellers(parsed.search.passengers.map(() => blank()));
    } catch { setError(t("تعذر استعادة تفاصيل الرحلة. ارجع إلى النتائج واختر الرحلة مجدداً.", "Could not restore the flight details. Return to results and select the flight again.", "የጉዞ መረጃውን ማምጣት አልተቻለም። ወደ ውጤቶች ይመለሱና እንደገና ይምረጡ።")); }
  }, [locale]);

  const updateTraveller = (index: number, key: keyof Traveller, value: string) => {
    setTravellers(current => current.map((item, i) => i === index ? { ...item, [key]: value } : item));
  };
  const flightRoute = useMemo(() => state?.search.slices.map(slice => slice.origin + " → " + slice.destination + " · " + slice.departure_date).join(" / ") ?? "", [state]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    if (!state || !offer) { setError(t("بيانات الرحلة غير موجودة. أعد البحث.", "Flight details are missing. Please search again.", "የበረራ መረጃ የለም። እንደገና ይፈልጉ።")); return; }
    const travelDate = new Date(state.search.slices[0].departure_date + "T00:00:00");
    const lastTravelDate = new Date(state.search.slices[state.search.slices.length - 1].departure_date + "T00:00:00");
    for (let i = 0; i < travellers.length; i++) {
      const birth = new Date(travellers[i].dateOfBirth + "T00:00:00");
      let ageAtTravel = travelDate.getFullYear() - birth.getFullYear();
      const beforeBirthday = travelDate.getMonth() < birth.getMonth() ||
        (travelDate.getMonth() === birth.getMonth() && travelDate.getDate() < birth.getDate());
      if (beforeBirthday) ageAtTravel--;
      const passenger = state.search.passengers[i];
      if (!Number.isFinite(birth.getTime()) || birth > travelDate ||
          (passenger.type === "adult" && ageAtTravel < 12) ||
          (passenger.age !== undefined && ageAtTravel !== passenger.age)) {
        setError(t("تاريخ الميلاد لا يطابق فئة المسافر المختارة عند البحث. راجع أعمار البالغين والأطفال والرضع.", "The date of birth does not match the passenger category used for the search. Check adult, child and infant ages.", "የልደት ቀን ከተመረጠው የተጓዥ ምድብ ጋር አይዛመድም።"));
        return;
      }
      const expiry = new Date(travellers[i].passportExpiry + "T00:00:00");
      if (!Number.isFinite(expiry.getTime()) || expiry < lastTravelDate) {
        setError(t("يجب أن يكون جواز السفر سارياً حتى تاريخ آخر رحلة على الأقل.", "The passport must remain valid through at least the final travel date.", "ፓስፖርቱ እስከ መጨረሻው የጉዞ ቀን ድረስ ትክክለኛ መሆን አለበት።"));
        return;
      }
    }
    const passengerText = travellers.map((p, i) => [
      (state.search.passengers[i]?.type === "adult"
        ? t("بالغ", "Adult", "አዋቂ")
        : (state.search.passengers[i]?.age ?? 99) <= 1
          ? t("رضيع", "Infant", "ጨቅላ")
          : t("طفل", "Child", "ልጅ")) + " " + (i + 1),
      "First name: " + p.firstName, "Middle name: " + p.middleName, "Last name: " + p.lastName,
      "Date of birth: " + p.dateOfBirth, "Gender: " + p.gender, "Nationality: " + p.nationality,
      "Passport number: " + p.passportNumber, "Passport issuing country: " + p.passportCountry,
      "Passport expiry: " + p.passportExpiry, "Email: " + p.email, "Phone: " + p.phone,
      "Frequent flyer: " + p.frequentFlyer, "Special assistance: " + p.assistance
    ].join("\n")).join("\n\n");
    // Passport data is posted in the request body, never placed in the URL.
    const details = [offer.owner.name, offer.total_amount + " " + offer.total_currency, flightRoute, "Offer: " + offer.id, "Cabin: " + state.search.cabin_class, "Contact email: " + contactEmail, passengerText].join("\n");
    if (details.length > 5000) { setError(t("البيانات طويلة جداً. اختصر الملاحظات أو قسّم المسافرين على طلبين.", "Too much data. Shorten notes or split into two requests.", "መረጃው በጣም ረጅም ነው።")); return; }
    const data = new FormData();
    Object.entries({ locale, service_key: "travel", contact_name: contactName, phone_country_code: countryCode, phone_number: contactPhone, whatsapp_available: whatsapp ? "on" : "", details }).forEach(([k, v]) => data.set(k, v));
    startTransition(() => submitBookingRequest(data));
  };

  const inputClass = "w-full rounded-xl border border-[#e5dfd3] bg-[#fffefa] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#9aa198] focus:border-[#9b7938] focus:ring-4 focus:ring-[#9b7938]/10";
  const labelClass = "grid gap-2 text-xs font-bold text-[#4b574f]";
  if (!state || !offer) return <main dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-[#f5f3ed] px-4 py-10"><div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-extrabold">{t("بيانات المسافرين", "Passenger details", "የተጓዦች መረጃ")}</h1><p className="mt-3 text-sm text-[#6e7770]">{error || t("لا توجد رحلة مختارة. ارجع إلى صفحة النتائج.", "No selected flight was found. Return to the results page.", "የተመረጠ በረራ የለም።")}</p><a href={"/" + locale + "/services/travel"} className="mt-6 inline-flex rounded-xl bg-[#26372f] px-5 py-3 text-sm font-bold text-white">{t("العودة للنتائج", "Back to results", "ወደ ውጤቶች ተመለስ")}</a></div></main>;

  return <main dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-[#f7f5ef] pb-16 text-[#202925]">
    <header className="border-b border-[#e7e1d5] bg-white shadow-sm"><div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4"><a href={"/" + locale + "/services/travel"} className="text-sm font-bold text-[#53645a]">← {t("العودة للرحلات", "Back to flights", "ወደ በረራዎች ተመለስ")}</a><span className="text-xs font-extrabold tracking-widest text-[#8c713c]">SAKANI · FLIGHTS</span></div></header>
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <div className="mb-6"><p className="text-xs font-extrabold tracking-[.18em] text-[#9b7938]">{t("الخطوة الأخيرة قبل إرسال الطلب", "FINAL STEP BEFORE REQUEST", "ከመላክዎ በፊት የመጨረሻ ደረጃ")}</p><h1 className="mt-2 text-3xl font-extrabold">{t("بيانات المسافرين", "Passenger information", "የተጓዦች መረጃ")}</h1><p className="mt-2 text-sm leading-6 text-[#68736b]">{t("أدخل البيانات كما تظهر في جواز السفر. يجب مطابقة الاسم وتاريخ الميلاد ورقم الجواز قبل متابعة طلب الحجز.", "Enter details exactly as shown on each passport. Names, dates of birth and passport numbers must match the travel document.", "መረጃውን በፓስፖርት ላይ እንዳለ ያስገቡ።")}</p></div>
      <nav aria-label={t("مراحل الحجز","Booking steps","የቦታ ማስያዣ ደረጃዎች")} className="mb-7 rounded-2xl border border-[#e7e1d5] bg-white px-4 py-4 shadow-sm"><ol className="grid grid-cols-3 gap-2 text-center text-xs font-bold sm:gap-4">{[{n:"01",a:"البحث",e:"Search",m:"ፍለጋ"},{n:"02",a:"اختيار الرحلة",e:"Choose flight",m:"በረራ ይምረጡ"},{n:"03",a:"بيانات المسافرين",e:"Passenger details",m:"የተጓዥ መረጃ"}].map((step,index)=><li key={step.n} className={index===2?"text-[#26372f]":"text-[#9a9f98]"}><span className={"mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full "+(index===2?"bg-[#26372f] text-white":"bg-[#f1eee6] text-[#7c827b]")}>{step.n}</span>{ar?step.a:am?step.m:step.e}</li>)}</ol></nav>
      <section className="mb-6 rounded-3xl border border-[#e7e1d5] bg-white p-6 shadow-[0_12px_34px_-24px_rgba(38,55,47,.3)]"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-[#788179]">{t("الرحلة المختارة", "SELECTED FLIGHT", "የተመረጠ በረራ")}</p><h2 className="mt-1 text-lg font-extrabold">{offer.owner.name}</h2><p className="mt-1 text-sm text-[#657168]">{flightRoute}</p></div><p className="text-xl font-extrabold text-[#26372f]">{Number(offer.total_amount).toLocaleString()} {offer.total_currency}</p></div></section>
      <form onSubmit={submit} className="grid gap-6">
        {travellers.map((p, i) => <section key={i} className="rounded-3xl border border-[#e7e1d5] bg-white p-6 shadow-[0_12px_34px_-24px_rgba(38,55,47,.3)] sm:p-8"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-extrabold">{t("المسافر", "Traveller", "ተጓዥ")} {i + 1}</h2><span className="rounded-full bg-[#f3f0e8] px-3 py-1 text-xs font-bold text-[#80652f]">{state.search.passengers[i]?.type === "adult" ? t("بالغ", "Adult", "አዋቂ") : t("طفل / رضيع", "Child / infant", "ሕፃን")}</span></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelClass}>{t("الاسم الأول (حسب الجواز)", "First / given name", "የመጀመሪያ ስም")}<input required autoComplete="given-name" className={inputClass} value={p.firstName} onChange={e=>updateTraveller(i,"firstName",e.target.value)} /></label>
            <label className={labelClass}>{t("الاسم الأوسط", "Middle name", "የአባት ስም")}<input className={inputClass} value={p.middleName} onChange={e=>updateTraveller(i,"middleName",e.target.value)} /></label>
            <label className={labelClass}>{t("اسم العائلة", "Surname / family name", "የአያት ስም")}<input required autoComplete="family-name" className={inputClass} value={p.lastName} onChange={e=>updateTraveller(i,"lastName",e.target.value)} /></label>
            <label className={labelClass}>{t("تاريخ الميلاد", "Date of birth", "የትውልድ ቀን")}<input required type="date" className={inputClass} value={p.dateOfBirth} onChange={e=>updateTraveller(i,"dateOfBirth",e.target.value)} /></label>
            <label className={labelClass}>{t("الجنس", "Gender", "ፆታ")}<select required className={inputClass} value={p.gender} onChange={e=>updateTraveller(i,"gender",e.target.value)}><option value="">{t("اختر", "Select", "ይምረጡ")}</option><option value="male">{t("ذكر", "Male", "ወንድ")}</option><option value="female">{t("أنثى", "Female", "ሴት")}</option><option value="unspecified">{t("أفضل عدم التحديد", "Prefer not to say", "መግለጽ አልፈልግም")}</option></select></label>
            <label className={labelClass}>{t("الجنسية", "Nationality", "ዜግነት")}<input required autoComplete="country-name" className={inputClass} value={p.nationality} onChange={e=>updateTraveller(i,"nationality",e.target.value)} /></label>
            <label className={labelClass}>{t("رقم جواز السفر", "Passport number", "የፓስፖርት ቁጥር")}<input required autoComplete="off" className={inputClass} value={p.passportNumber} onChange={e=>updateTraveller(i,"passportNumber",e.target.value.toUpperCase())} /></label>
            <label className={labelClass}>{t("بلد إصدار الجواز", "Passport issuing country", "ፓስፖርት የተሰጠበት አገር")}<input required className={inputClass} value={p.passportCountry} onChange={e=>updateTraveller(i,"passportCountry",e.target.value)} /></label>
            <label className={labelClass}>{t("تاريخ انتهاء الجواز", "Passport expiry date", "የፓስፖርት ማብቂያ ቀን")}<input required type="date" min={new Date().toISOString().slice(0,10)} className={inputClass} min={state.search.slices[state.search.slices.length - 1]?.departure_date} value={p.passportExpiry} onChange={e=>updateTraveller(i,"passportExpiry",e.target.value)} /></label>
            <label className={labelClass}>{t("البريد الإلكتروني (اختياري)", "Email (optional)", "ኢሜይል (አማራጭ)")}<input type="email" autoComplete="email" className={inputClass} value={p.email} onChange={e=>updateTraveller(i,"email",e.target.value)} /></label>
            <label className={labelClass}>{t("هاتف المسافر (اختياري)", "Passenger phone (optional)", "ስልክ (አማራጭ)")}<input type="tel" className={inputClass} value={p.phone} onChange={e=>updateTraveller(i,"phone",e.target.value)} /></label>
            <label className={labelClass}>{t("رقم برنامج الولاء (اختياري)", "Frequent-flyer number (optional)", "የተደጋጋሚ ተጓዥ ቁጥር (አማራጭ)")}<input className={inputClass} value={p.frequentFlyer} onChange={e=>updateTraveller(i,"frequentFlyer",e.target.value)} /></label>
            <label className={labelClass + " sm:col-span-2 lg:col-span-3"}>{t("مساعدة خاصة أو ملاحظات (اختياري)", "Special assistance or notes (optional)", "ልዩ እገዛ ወይም ማስታወሻ (አማራጭ)")}<textarea rows={2} className={inputClass} value={p.assistance} onChange={e=>updateTraveller(i,"assistance",e.target.value)} /></label>
          </div>
        </section>)}
        <section className="rounded-3xl border border-[#e7e1d5] bg-white p-6 shadow-[0_12px_34px_-24px_rgba(38,55,47,.3)] sm:p-8"><h2 className="mb-4 text-lg font-extrabold">{t("بيانات التواصل الأساسية", "Primary contact details", "ዋና የመገናኛ መረጃ")}</h2><div className="grid gap-4 sm:grid-cols-2"><label className={labelClass}>{t("اسم المسؤول عن الطلب", "Booking contact name", "የቦታ ማስያዣ ተጠሪ ስም")}<input required className={inputClass} value={contactName} onChange={e=>setContactName(e.target.value)} /></label><label className={labelClass}>{t("البريد الإلكتروني للتواصل", "Contact email", "የመገናኛ ኢሜይል")}<input type="email" required className={inputClass} value={contactEmail} onChange={e=>setContactEmail(e.target.value)} /></label><label className={labelClass}>{t("مفتاح الدولة", "Country calling code", "የአገር መደወያ ኮድ")}<input required pattern="\+[1-9][0-9]{0,3}" className={inputClass} value={countryCode} onChange={e=>setCountryCode(e.target.value)} /></label><label className={labelClass}>{t("رقم الهاتف", "Phone number", "ስልክ ቁጥር")}<input required minLength={6} maxLength={15} pattern="[0-9]{6,15}" className={inputClass} value={contactPhone} onChange={e=>setContactPhone(e.target.value)} /></label></div><label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={whatsapp} onChange={e=>setWhatsapp(e.target.checked)} className="h-4 w-4 accent-[#26372f]" />{t("يمكن التواصل معي عبر واتساب", "This number is available on WhatsApp", "በዚህ ቁጥር WhatsApp ማግኘት ይቻላል")}</label></section>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={isPending} className="min-h-14 rounded-2xl bg-[#26372f] px-7 py-4 text-sm font-extrabold text-white shadow-[0_12px_26px_-14px_rgba(38,55,47,.65)] transition hover:bg-[#3b5145] disabled:cursor-wait disabled:opacity-60">{isPending ? t("جارٍ إرسال الطلب…", "Sending request…", "ጥያቄው በመላክ ላይ…") : t("متابعة وإرسال طلب الحجز إلى سكني", "Continue and send booking request to Sakani", "የቦታ ማስያዣ ጥያቄን ወደ ሳካኒ ይላኩ")} →</button>
        <p className="text-center text-xs leading-6 text-[#778078]">{t("إرسال البيانات لا يعني إصدار التذكرة. يراجع فريق سكني السعر والتوفر والوثائق ثم يتواصل معك.", "Submitting details does not issue a ticket. Sakani reviews the fare, availability and documents before contacting you.", "መረጃ መላክ ትኬት ማውጣት አይደለም። ሳካኒ ቡድን ዋጋንና ሰነዶችን ያረጋግጣል።")}</p>
      </form>
    </div>
  </main>;
}
