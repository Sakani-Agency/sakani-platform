import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { submitBookingRequest } from "../actions";
import SakaniLogo from "@/components/SakaniLogo";

const copy = {
  ar: {
    title: "إرسال طلب إلى سكني",
    intro: "اختر الخدمة وأدخل بيانات التواصل وتفاصيل طلبك. نحتاج إلى بريد إلكتروني مؤكّد لإرسال الطلب.",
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
    intro: "Choose a service and enter your contact details and request information. A confirmed email is required.",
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
    intro: "አገልግሎት ይምረጡና የመገናኛ መረጃዎን ያስገቡ። የተረጋገጠ ኢሜይል ያስፈልጋል።",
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
  searchParams: Promise<{ submitted?: string; error?: string; service?: string; sample?: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const t = copy[locale];
  const query = await searchParams;
  const { submitted, error, service, sample } = query;
  const origin = (query.origin ?? "").trim().slice(0, 120);
  const destination = (query.destination ?? "").trim().slice(0, 120);
  const depart = (query.depart ?? "").trim().slice(0, 10);
  const returnDate = (query.return ?? "").trim().slice(0, 10);
  const passengers = (query.passengers ?? "").trim().slice(0, 10);
  const selectedService = services.find(([key]) => key === service)?.[0] ?? "realEstate";
  const selectedSample = sample && sample in demoProperties ? sample as keyof typeof demoProperties : null;
  const selectedSampleTitle = selectedSample ? demoProperties[selectedSample][locale] : null;
  const travelDetails = [
    origin ? `${locale === "ar" ? "مدينة المغادرة" : locale === "en" ? "Departure city" : "የመነሻ ከተማ"}: ${origin}` : "",
    destination ? `${locale === "ar" ? "مدينة الوصول" : locale === "en" ? "Destination city" : "መድረሻ ከተማ"}: ${destination}` : "",
    depart ? `${locale === "ar" ? "تاريخ الذهاب" : locale === "en" ? "Departure date" : "የመነሻ ቀን"}: ${depart}` : "",
    returnDate ? `${locale === "ar" ? "تاريخ العودة" : locale === "en" ? "Return date" : "የመመለሻ ቀን"}: ${returnDate}` : "",
    passengers ? `${locale === "ar" ? "عدد المسافرين" : locale === "en" ? "Passengers" : "ተጓዦች"}: ${passengers}` : ""
  ].filter(Boolean).join("\n").slice(0, 5000);
  const nextPath = `/${locale}/requests/new?service=${selectedService}${selectedSample ? `&sample=${selectedSample}` : ""}`;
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
      {submitted ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-800">{t.success} <Link href={`/${locale}/account`} className="mt-2 inline-block font-bold underline">{t.accountLink}</Link></p> : null}
      {selectedSampleTitle ? <section className="mt-6 rounded-2xl border border-[#d9c89e] bg-[#fbf7eb] p-5"><p className="text-xs font-bold text-[#80632e]">{t.selectedProperty}</p><p className="mt-2 font-semibold">{selectedSampleTitle}</p><p className="mt-2 text-sm leading-6 text-[#71664f]">{t.sampleWarning}</p></section> : null}
      {error === "invalid" ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{t.invalid}</p> : null}
      {error === "submit" ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{t.failed}</p> : null}
      {!user || !user.email_confirmed_at ? (
        <section className="mt-6 rounded-[24px] border border-[#e7e1d6] bg-white p-6 shadow-sm">
          <p>{t.login}</p>
          <Link href={`/${locale}/auth?next=${encodeURIComponent(nextPath)}`} className="mt-2 inline-flex font-semibold text-sakani underline">{t.loginLink}</Link>
        </section>
      ) : (
      <form action={submitBookingRequest} className="mt-7 grid gap-5 rounded-[28px] border border-[#e7e1d6] bg-white p-6 shadow-[0_18px_55px_-38px_rgba(32,39,37,0.35)] sm:p-8">
          <input type="hidden" name="locale" value={locale} />
          {selectedSample ? <input type="hidden" name="property_sample_id" value={selectedSample} /> : null}
          <label className="grid gap-2 text-sm font-medium">{t.services}
            <select name="service_key" required defaultValue={selectedService} className="rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 outline-none transition focus:border-[#c6a45b] focus:ring-2 focus:ring-[#c6a45b]/20">
              {services.map(([key, ar, en, am]) => <option key={key} value={key}>{locale === "ar" ? ar : locale === "en" ? en : am}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.name}
            <input name="contact_name" required minLength={2} maxLength={120} autoComplete="name" className="rounded-xl border border-[#e5e0d6] bg-[#faf9f6] p-3.5 outline-none transition focus:border-[#c6a45b] focus:ring-2 focus:ring-[#c6a45b]/20" />
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.code}
            <input name="phone_country_code" required type="text" inputMode="tel" placeholder="+251" pattern="\+[1-9][0-9]{0,3}" className="rounded-xl border p-3" />
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.phone}
            <input name="phone_number" required type="tel" inputMode="numeric" autoComplete="tel-national" minLength={6} maxLength={15} pattern="[0-9]{6,15}" className="rounded-xl border p-3" />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input name="whatsapp_available" type="checkbox" className="h-4 w-4 accent-[#a47f37]" />
            {t.whatsapp}
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.details}
            <textarea name="details" rows={5} maxLength={5000} defaultValue={travelDetails} className="rounded-xl border p-3" />
          </label>
          <button type="submit" className="rounded-xl bg-[#202725] px-5 py-3.5 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#39413d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6a45b]">{t.submit}</button>
      </form>
      )}
      </div>
    </main>
  );
}
