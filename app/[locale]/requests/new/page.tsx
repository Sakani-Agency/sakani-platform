import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { submitBookingRequest } from "../actions";
import SakaniLogo from "@/components/SakaniLogo";

const copy = {
  ar: {
    title: "إرسال طلب إلى سكني",
    intro: "اختر الخدمة وأدخل بيانات التواصل. يمكنك إرسال الطلب كضيف دون إنشاء حساب، أو تسجيل الدخول للاستفادة من نقاط سكني.",
    services: "الخدمة المطلوبة",
    name: "الاسم الكامل",
    code: "مفتاح الدولة (مثال: +251)",
    phone: "رقم الهاتف",
    whatsapp: "هذا الرقم متاح على واتساب",
    details: "تفاصيل الطلب",
    submit: "إرسال الطلب",
    login: "لإرسال طلب، سجّل الدخول أولاً ثم أكّد بريدك الإلكتروني.",
    loginLink: "تسجيل الدخول أو إنشاء حساب",
    success: "تم استلام طلبك بنجاح. سيقوم فريق سكني بمراجعته والتواصل معك.",
    invalid: "تحقق من البيانات المدخلة. تأكد من مفتاح الدولة ورقم الهاتف.",
    failed: "تعذر إرسال الطلب الآن. حاول مرة أخرى.",
    home: "الرئيسية",
    selectedProperty: "العقار الذي اخترته (عرض تجريبي)",
    sampleWarning: "هذا مثال توضيحي وليس عقاراً متاحاً للحجز. طلبك استفسار فقط.",
    accountLink: "متابعة طلباتي"
  },
  en: {
    title: "Send a request to Sakani",
    intro: "Choose a service and enter your contact details. Submit as a guest or sign in to earn Sakani points.",
    services: "Requested service",
    name: "Full name",
    code: "Country calling code (example: +251)",
    phone: "Phone number",
    whatsapp: "This number is available on WhatsApp",
    details: "Request details",
    submit: "Submit request",
    login: "Please sign in and confirm your email before submitting a request.",
    loginLink: "Sign in or create an account",
    success: "Your request was received successfully. The Sakani team will review it and contact you.",
    invalid: "Check your details, country code, and phone number.",
    failed: "We could not submit your request. Please try again.",
    home: "Home",
    selectedProperty: "Selected property (sample)",
    sampleWarning: "This is an illustrative sample, not a bookable property. Your submission is an enquiry only.",
    accountLink: "Track my requests"
  },
  am: {
    title: "ጥያቄ ወደ ሳካኒ ይላኩ",
    intro: "አገልግሎት ይምረጡና የመገናኛ መረጃዎን ያስገቡ። ያለ መለያ እንደ እንግዳ መላክ ወይም ነጥቦችን ለማግኘት መግባት ይችላሉ።",
    services: "የሚፈለገው አገልግሎት",
    name: "ሙሉ ስም",
    code: "የአገር መደወያ ኮድ (ምሳሌ: +251)",
    phone: "ስልክ ቁጥር",
    whatsapp: "ይህ ቁጥር በWhatsApp ይገኛል",
    details: "የጥያቄው ዝርዝር",
    submit: "ጥያቄ ላክ",
    login: "ጥያቄ ለመላክ መጀመሪያ ይግቡና ኢሜይልዎን ያረጋግጡ።",
    loginLink: "ግባ / መለያ ፍጠር",
    success: "ጥያቄዎ በተሳካ ሁኔታ ደርሶናል።",
    invalid: "የገቡትን መረጃ፣ የአገር ኮድና ስልክ ቁጥር ያረጋግጡ።",
    failed: "ጥያቄውን መላክ አልተቻለም። እንደገና ይሞክሩ።",
    home: "መነሻ",
    selectedProperty: "የመረጡት ቤት (የሙከራ ማሳያ)",
    sampleWarning: "ይህ ለማብራሪያ ብቻ ነው፤ ለቦታ ማስያዝ አይገኝም። ጥያቄዎ መረጃ ለመጠየቅ ብቻ ነው።",
    accountLink: "ጥያቄዎቼን ይከታተሉ"
  }
} as const;

const demoProperties = {
  "demo-01": { ar: "شقة عصرية بإضاءة طبيعية — بوليه — 75,000 بير شهرياً", en: "Bright modern apartment — Bole — 75,000 ETB/month", am: "ዘመናዊ አፓርታማ — ቦሌ — 75,000 ብር/ወር" },
  "demo-02": { ar: "فيلا عائلية بحديقة خاصة — قرجي — 180,000 بير شهرياً", en: "Family villa with private garden — Qurji — 180,000 ETB/month", am: "የቤተሰብ ቪላ — ቁርጂ — 180,000 ብር/ወር" },
  "demo-03": { ar: "شقة للإقامة القصيرة — هيا أرات — 3,500 بير يومياً", en: "Short-stay apartment — Haya Arat — 3,500 ETB/day", am: "ለአጭር ቆይታ አፓርታማ — ሃያ አራት — 3,500 ብር/ቀን" }
} as const;

const services = [
  ["realEstate", "الشقق والفلل", "Apartments and villas", "አፓርታማዎች እና ቪላዎች"],
  ["currency", "صرف العملات", "Currency exchange", "የገንዘብ ልውውጥ"],
  ["travel", "تذاكر السفر", "Travel tickets", "የጉዞ ትኬቶች"],
  ["shipping", "الشحن", "Shipping", "ጭነት"],
  ["universities", "التقديم الجامعي", "University applications", "የዩኒቨርሲቲ ማመልከቻ"],
  ["visas", "التأشيرات والمساعدة الإجرائية", "Visas and procedural assistance", "ቪዛዎች እና የሥርዓት እገዛ"],
  ["visitUmrah", "الزيارة والعمرة", "Visits and Umrah", "ጉብኝት እና ዑምራ"]
] as const;

export default async function NewRequestPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ submitted?: string; error?: string; service?: string; sample?: string; [key: string]: string | undefined }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const t = copy[locale];
  const query = await searchParams;
  const submitted = typeof query.submitted === "string" ? query.submitted : undefined;
  const error = typeof query.error === "string" ? query.error : undefined;
  const service = typeof query.service === "string" ? query.service : undefined;
  const sample = typeof query.sample === "string" ? query.sample : undefined;
  const selectedService = services.find(([key]) => key === service)?.[0] ?? "realEstate";
  const selectedSample = sample && sample in demoProperties ? sample as keyof typeof demoProperties : null;
  const selectedSampleTitle = selectedSample ? demoProperties[selectedSample][locale] : null;
  const fieldLabels: Record<string, [string, string, string]> = {
    origin: ["مدينة المغادرة", "Departure city", "የመነሻ ከተማ"],
    destination: ["مدينة الوصول / الوجهة", "Destination", "መድረሻ"],
    depart: ["تاريخ الذهاب", "Departure date", "የመነሻ ቀን"],
    return: ["تاريخ العودة", "Return date", "የመመለሻ ቀን"],
    passengers: ["عدد المسافرين", "Passengers", "ተጓዦች"],
    currencyFrom: ["العملة التي تملكها", "Currency to exchange", "የሚቀየር ምንዛሬ"],
    currencyTo: ["العملة المطلوبة", "Target currency", "የሚፈለግ ምንዛሬ"],
    amount: ["المبلغ", "Amount", "መጠን"],
    pickup: ["مكان الاستلام", "Collection location", "የመቀበያ ቦታ"],
    route: ["اتجاه الشحن", "Shipping route", "የጭነት አቅጣጫ"],
    parcelType: ["نوع الشحنة", "Parcel type", "የጭነት አይነት"],
    weight: ["الوزن التقريبي", "Approximate weight", "ግምታዊ ክብደት"],
    quantity: ["عدد الطرود", "Parcel quantity", "የጥቅል ብዛት"],
    tracking: ["رقم التتبع المطلوب الاستفسار عنه", "Tracking reference", "የመከታተያ ቁጥር"],
    nationality: ["الجنسية", "Nationality", "ዜግነት"],
    visaType: ["نوع التأشيرة", "Visa type", "የቪዛ አይነት"],
    travelDate: ["موعد السفر المتوقع", "Expected travel date", "የጉዞ ቀን"],
    country: ["بلد الدراسة", "Study destination", "የትምህርት መዳረሻ"],
    degree: ["الدرجة العلمية", "Degree", "ዲግሪ"],
    major: ["التخصص المطلوب", "Preferred major", "የትምህርት ዘርፍ"],
    tripType: ["نوع الرحلة", "Trip type", "የጉዞ አይነት"],
    cabin: ["درجة السفر", "Cabin class", "የጉዞ ክፍል"],
    adults: ["عدد البالغين", "Adults", "አዋቂዎች"],
    children: ["عدد الأطفال", "Children", "ልጆች"],
    infants: ["عدد الرضع", "Infants", "ጨቅላ ሕፃናት"],
    origin_2: ["مدينة مغادرة الرحلة الثانية", "Second flight origin", "የሁለተኛ ጉዞ መነሻ"],
    destination_2: ["مدينة وصول الرحلة الثانية", "Second flight destination", "የሁለተኛ ጉዞ መድረሻ"],
    destination_3: ["مدينة وصول الرحلة الثالثة", "Third flight destination", "የሶስተኛ ጉዞ መድረሻ"],
    depart_2: ["تاريخ الرحلة الثانية", "Second flight date", "የሁለተኛ ጉዞ ቀን"],
    origin_3: ["مدينة مغادرة الرحلة الثالثة", "Third flight origin", "የሶስተኛ ጉዞ መነሻ"],
    destination_3: ["مدينة وصول الرحلة الثالثة", "Third flight destination", "የሶስተኛ ጉዞ መድرحة"],
    depart_3: ["تاريخ الرحلة الثالثة", "Third flight date", "የሶስተኛ ጉዞ ቀን"],
    origin_4: ["مدينة مغادرة الرحلة الرابعة", "Fourth flight origin", "የአራተኛ ጉዞ መነሻ"],
    destination_4: ["مدينة وصول الرحلة الرابعة", "Fourth flight destination", "የአራተኛ ጉዞ መድረሻ"],
    depart_4: ["تاريخ الرحلة الرابعة", "Fourth flight date", "የአራተኛ ጉዞ ቀን"],
    origin_5: ["مدينة مغادرة الرحلة الخامسة", "Fifth flight origin", "የአምስተኛ ጉዞ መነሻ"],
    destination_5: ["مدينة وصول الرحلة الخامسة", "Fifth flight destination", "የአምስተኛ ጉዞ መድረሻ"],
    depart_5: ["تاريخ الرحلة الخامسة", "Fifth flight date", "የአምስተኛ ጉዞ ቀን"],
    origin_6: ["مدينة مغادرة الرحلة السادسة", "Sixth flight origin", "የስድስተኛ ጉዞ መነሻ"],
    destination_6: ["مدينة وصول الرحلة السادسة", "Sixth flight destination", "የስድስተኛ ጉዞ መድረሻ"],
    depart_6: ["تاريخ الرحلة السادسة", "Sixth flight date", "የስድስተኛ ጉዞ ቀን"],
    travellers: ["عدد المسافرين", "Travellers", "ተጓዦች"],
    departure: ["تاريخ المغادرة", "Departure date", "የመነሻ ቀን"],
    nights: ["عدد ليالي الإقامة", "Number of nights", "የምሽት ብዛት"],
    flightOffer: ["رقم عرض الرحلة", "Flight offer reference", "የበረራ ማጣቀሻ"],
    flightPrice: ["السعر المبدئي من سكني", "Preliminary Sakani price", "የሳካኒ ጊዜያዊ ዋጋ"],
    airline: ["شركة الطيران", "Airline", "አየር መንገድ"],
    flightRoute: ["مسار الرحلة", "Flight route", "የበረራ መንገድ"],
    passengerDetails: ["بيانات المسافرين", "Passenger details", "የተጓዦች መረጃ"],
    contactEmail: ["البريد الإلكتروني للتواصل", "Contact email", "የመገናኛ ኢሜይል"]
  };
  const prefilledDetails = Object.entries(query)
    .filter(([key, value]) => key in fieldLabels && value !== undefined)
    .map(([key, raw]) => {
      const value = (Array.isArray(raw) ? raw.join(", ") : raw ?? "").trim().slice(0, key === "passengerDetails" ? 3500 : 500);
      return value ? `${fieldLabels[key][locale === "ar" ? 0 : locale === "en" ? 1 : 2]}: ${value}` : "";
    })
    .filter(Boolean)
    .join("\n")
    .slice(0, 5000);
  const nextParams = new URLSearchParams();
  nextParams.set("service", selectedService);
  if (selectedSample) nextParams.set("sample", selectedSample);
  for (const [key, value] of Object.entries(query)) {
    if (value && !["service", "sample", "submitted", "error"].includes(key)) nextParams.set(key, value);
  }
  const nextPath = `/${locale}/requests/new?${nextParams.toString()}`;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#f5f2eb] px-5 py-8 text-[#252a28] sm:py-12">
      <div className="mx-auto max-w-2xl">
      <header className="mb-8 flex items-center justify-between gap-4 rounded-[24px] border border-[#e7e1d6] bg-white px-5 py-4 shadow-[0_14px_40px_-30px_rgba(32,39,37,0.35)]">
        <Link href={`/${locale}`} aria-label={t.home} className="rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a45b]"><SakaniLogo locale={locale} light /></Link>
        <Link href={`/${locale}`} className="rounded-full border border-[#c6a45b]/60 px-4 py-2 text-sm font-semibold text-[#202725] transition hover:bg-[#f3f0e9]">{t.home}</Link>
      </header>
      <h1 className="text-3xl font-bold tracking-tight text-[#202725] sm:text-4xl">{t.title}</h1>
      <p className="mt-3 max-w-xl leading-8 text-[#626965]">{t.intro}</p>
      {submitted && service === "travel" ? <div role="status" className="mx-auto mt-5 max-w-sm rounded-3xl bg-white p-6 text-center shadow-lg"><SakaniLogo locale={locale} /><p className="mt-5 text-2xl font-extrabold text-[#3b4a9f]">{locale === "ar" ? "تم استلام طلب رحلتك!" : locale === "am" ? "የበረራ ጥያቄዎ ደርሷል!" : "Your flight request is in!"}</p><p className="mt-4 border-t-2 border-dashed pt-4 text-sm">{locale === "ar" ? "هذا ليس تذكرة. سيتواصل معك فريق سكني لتأكيد السعر والدفع وإصدار التذكرة." : locale === "am" ? "ይህ ትኬት አይደለም። የሳካኒ ቡድን ያነጋግርዎታል።" : "This is not a ticket. Sakani will contact you to confirm the fare, payment and ticketing."}</p></div> : null}
      {submitted && service !== "travel" ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-800">{t.success} <Link href={`/${locale}/account`} className="mt-2 inline-block font-bold underline">{t.accountLink}</Link></p> : null}
      {selectedSampleTitle ? <section className="mt-6 rounded-2xl border border-[#d9c89e] bg-[#fbf7eb] p-5"><p className="text-xs font-bold text-[#80632e]">{t.selectedProperty}</p><p className="mt-2 font-semibold">{selectedSampleTitle}</p><p className="mt-2 text-sm leading-6 text-[#71664f]">{t.sampleWarning}</p></section> : null}
      {error === "invalid" ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{t.invalid}</p> : null}
      {error === "submit" ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{t.failed}</p> : null}
      {user && !user.email_confirmed_at ? (
        <section className="mt-6 rounded-[24px] border border-[#e7e1d6] bg-white p-6 shadow-sm">
          <p>{t.login}</p>
          <Link href={`/${locale}/auth?next=${encodeURIComponent(nextPath)}`} className="mt-2 inline-flex font-semibold text-sakani underline">{t.loginLink}</Link>
        </section>
      ) : (
      <>
      {!user ? <p className="mt-5 text-sm text-[#626965]"><Link href={`/${locale}/auth?next=${encodeURIComponent(nextPath)}`} className="font-semibold text-sakani underline">{t.loginLink}</Link> — {locale === "ar" ? "سجّل الدخول قبل إرسال الطلب لتحصل على نقاط سكني عند تأكيد الخدمة." : locale === "en" ? "Sign in before submitting to earn Sakani points when your service is confirmed." : "የሳካኒ ነጥቦችን ለማግኘት ከመላክዎ በፊት ይግቡ።"}</p> : null}
      <form action={submitBookingRequest} className="mt-7 grid gap-5 rounded-[28px] border border-[#e7e1d6] bg-white p-6 shadow-[0_18px_55px_-38px_rgba(32,39,37,0.35)] sm:p-8">
          <input type="hidden" name="locale" value={locale} />
          {selectedSample ? <input type="hidden" name="property_sample_id" value={selectedSample} /> : null}
          <label className="grid gap-2 text-sm font-medium">{t.services}
            <select name="service_key" required defaultValue={selectedService} className="rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 outline-none transition focus:border-[#c6a45b] focus:ring-2 focus:ring-[#c6a45b]/20">
              {services.map(([key, ar, en, am]) => <option key={key} value={key}>{locale === "ar" ? ar : locale === "en" ? en : am}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.name}
            <input name="contact_name" required minLength={2} maxLength={120} autoComplete="name" defaultValue={query.contact_name ?? ""} className="rounded-xl border border-[#e5e0d6] bg-[#faf9f6] p-3.5 outline-none transition focus:border-[#c6a45b] focus:ring-2 focus:ring-[#c6a45b]/20" />
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.code}
            <input name="phone_country_code" required type="text" inputMode="tel" placeholder="+251" pattern="\+[1-9][0-9]{0,3}" className="rounded-xl border p-3" />
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.phone}
            <input name="phone_number" required type="tel" inputMode="numeric" autoComplete="tel-national" minLength={6} maxLength={15} pattern="[0-9]{6,15}" defaultValue={query.phone_number ?? ""} className="rounded-xl border p-3" />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input name="whatsapp_available" type="checkbox" defaultChecked={query.whatsapp === "yes"} className="h-4 w-4 accent-[#a47f37]" />
            {t.whatsapp}
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.details}
            <textarea name="details" rows={5} maxLength={5000} defaultValue={prefilledDetails} className="rounded-xl border p-3" />
          </label>
          <button type="submit" className="rounded-xl bg-[#202725] px-5 py-3.5 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#39413d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6a45b]">{t.submit}</button>
      </form>
      </>
      )}
      </div>
    </main>
  );
}
