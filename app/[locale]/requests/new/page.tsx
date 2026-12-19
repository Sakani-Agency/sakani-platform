import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { submitBookingRequest } from "../actions";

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
    success: "تم استلام طلبك بنجاح. سيظهر ضمن طلباتك بعد تفعيل سجل الطلبات.",
    invalid: "تحقق من البيانات المدخلة. تأكد من مفتاح الدولة ورقم الهاتف.",
    failed: "تعذر إرسال الطلب الآن. حاول مرة أخرى.",
    home: "الرئيسية"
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
    success: "Your request was received successfully.",
    invalid: "Check your details, country code, and phone number.",
    failed: "We could not submit your request. Please try again.",
    home: "Home"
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
    home: "መነሻ"
  }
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
  searchParams: Promise<{ submitted?: string; error?: string; service?: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const t = copy[locale];
  const { submitted, error, service } = await searchParams;
  const validServiceKeys = services.map(([key]) => key);
  const selectedService = validServiceKeys.includes(service ?? "")
    ? service
    : "realEstate";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="mx-auto max-w-2xl px-5 py-10">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-sakani">{t.title}</h1>
        <Link href={`/${locale}`} className="text-sm underline">{t.home}</Link>
      </header>
      <p className="mt-3 leading-7 text-slate-600">{t.intro}</p>
      {submitted ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-800">{t.success}</p> : null}
      {error === "invalid" ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{t.invalid}</p> : null}
      {error === "submit" ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{t.failed}</p> : null}
      {!user || !user.email_confirmed_at ? (
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
          <p>{t.login}</p>
          <Link href={`/${locale}/auth`} className="mt-4 inline-flex rounded-xl bg-sakani px-5 py-3 font-semibold text-white">{t.loginLink}</Link>
        </section>
      ) : (
        <form action={submitBookingRequest} className="mt-6 grid gap-4 rounded-2xl bg-white p-6 shadow-sm">
          <input type="hidden" name="locale" value={locale} />
          <label className="grid gap-2 text-sm font-medium">{t.services}
            <select name="service_key" required defaultValue={selectedService} className="rounded-xl border p-3">
              {services.map(([key, ar, en, am]) => <option key={key} value={key}>{locale === "ar" ? ar : locale === "en" ? en : am}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.name}
            <input name="contact_name" required minLength={2} maxLength={120} autoComplete="name" className="rounded-xl border p-3" />
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.code}
            <input name="phone_country_code" required type="text" inputMode="tel" placeholder="+251" pattern="\+[1-9][0-9]{0,3}" className="rounded-xl border p-3" />
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.phone}
            <input name="phone_number" required type="tel" inputMode="numeric" autoComplete="tel-national" minLength={6} maxLength={15} pattern="[0-9]{6,15}" className="rounded-xl border p-3" />
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input name="whatsapp_available" type="checkbox" className="h-4 w-4" />
            {t.whatsapp}
          </label>
          <label className="grid gap-2 text-sm font-medium">{t.details}
            <textarea name="details" rows={5} maxLength={5000} className="rounded-xl border p-3" />
          </label>
          <button type="submit" className="rounded-xl bg-sakani px-5 py-3 font-semibold text-white">{t.submit}</button>
        </form>
      )}
    </main>
  );
}
