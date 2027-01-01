import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../auth/actions";

const copy = {
  ar: {
    title: "حسابي في سكني", welcome: "مرحباً", email: "البريد الإلكتروني", phone: "الهاتف", points: "نقاط سكني",
    requests: "طلباتي", empty: "لم ترسل أي طلب بعد.", request: "طلب", status: { pending: "قيد المراجعة", reviewing: "جارٍ العمل عليه", confirmed: "مؤكد", rejected: "مرفوض", cancelled: "ملغي" },
    services: { realEstate: "الشقق والفلل", currency: "صرف العملات", travel: "تذاكر السفر", shipping: "الشحن", universities: "التقديم الجامعي", visas: "التأشيرات", visitUmrah: "الزيارة والعمرة" },
    logout: "تسجيل الخروج", home: "الرئيسية", open: "طلب خدمة", success: "تم إرسال طلبك بنجاح، ويمكنك متابعة حالته من هذه الصفحة."
  },
  en: {
    title: "My Sakani account", welcome: "Welcome", email: "Email", phone: "Phone", points: "Sakani points",
    requests: "My requests", empty: "You have not sent a request yet.", request: "Request", status: { pending: "Pending", reviewing: "In review", confirmed: "Confirmed", rejected: "Rejected", cancelled: "Cancelled" },
    services: { realEstate: "Apartments and villas", currency: "Currency exchange", travel: "Travel tickets", shipping: "Shipping", universities: "University applications", visas: "Visas", visitUmrah: "Visits and Umrah" },
    logout: "Sign out", home: "Home", open: "Request a service", success: "Your request was submitted. You can track its status on this page."
  },
  am: {
    title: "የሳካኒ መለያዬ", welcome: "እንኳን ደህና መጡ", email: "ኢሜይል", phone: "ስልክ", points: "የሳካኒ ነጥቦች",
    requests: "ጥያቄዎቼ", empty: "እስካሁን ጥያቄ አልላኩም።", request: "ጥያቄ", status: { pending: "በመጠባበቅ ላይ", reviewing: "በግምገማ ላይ", confirmed: "ተረጋግጧል", rejected: "ተከልክሏል", cancelled: "ተሰርዟል" },
    services: { realEstate: "አፓርታማዎችና ቪላዎች", currency: "የገንዘብ ልውውጥ", travel: "የጉዞ ትኬቶች", shipping: "ጭነት", universities: "የዩኒቨርሲቲ ማመልከቻ", visas: "ቪዛዎች", visitUmrah: "ጉብኝትና ዑምራ" },
    logout: "ውጣ", home: "መነሻ", open: "አገልግሎት ይጠይቁ", success: "ጥያቄዎ ተልኳል። ሁኔታውን ከዚህ ገጽ መከታተል ይችላሉ።"
  }
} as const;

export default async function AccountPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ submitted?: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const t = copy[locale];
  const { submitted } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);

  const [{ data: profile }, { data: requests }, { data: pointRows }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    supabase.from("booking_requests").select("id, service_key, status, request_details, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
    supabase.from("loyalty_points_ledger").select("points").eq("user_id", user.id)
  ]);
  const loyaltyPoints = (pointRows ?? []).reduce((total, row) => total + Number(row.points || 0), 0);

  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#f5f2eb] px-5 py-10 text-[#252a28]">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-[#202725]">{t.title}</h1>
          <Link href={`/${locale}`} className="text-sm font-semibold underline">{t.home}</Link>
        </header>
        {submitted === "1" ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-800">{t.success}</p> : null}
        <section className="mt-7 rounded-3xl border border-[#e7e1d6] bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">{t.welcome} {profile?.full_name || user.email}</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><dt className="text-sm text-slate-500">{t.email}</dt><dd className="mt-1 break-all">{user.email}</dd></div>
            <div><dt className="text-sm text-slate-500">{t.phone}</dt><dd className="mt-1">{profile?.phone || "—"}</dd></div>
            <div><dt className="text-sm text-slate-500">{t.points}</dt><dd className="mt-1 font-bold text-[#9b7938]">{loyaltyPoints.toLocaleString(locale === "ar" ? "ar" : locale === "am" ? "am" : "en")}</dd></div>
          </dl>
        </section>
        <section className="mt-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#202725]">{t.requests}</h2>
            <Link href={`/${locale}/requests/new`} className="rounded-full bg-[#202725] px-4 py-2 text-sm font-semibold text-white hover:bg-[#39413d]">{t.open}</Link>
          </div>
          {!requests?.length ? (
            <div className="rounded-2xl border border-dashed border-[#d8d1c4] bg-white p-7 text-center text-sm text-[#68716e]">{t.empty}</div>
          ) : (
            <div className="grid gap-3">
              {requests.map((request) => (
                <article key={request.id} className="rounded-2xl border border-[#e7e1d6] bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#8a8f89]">{t.request} · {request.id.slice(0, 8).toUpperCase()}</p>
                      <h3 className="mt-1 font-bold text-[#202725]">{t.services[request.service_key as keyof typeof t.services] ?? request.service_key}</h3>
                    </div>
                    <span className="rounded-full bg-[#f4f0e6] px-3 py-1.5 text-xs font-bold text-[#80632e]">{t.status[request.status as keyof typeof t.status] ?? request.status}</span>
                  </div>
                  <p className="mt-3 text-xs text-[#777f79]">{new Intl.DateTimeFormat(locale === "ar" ? "ar" : locale === "am" ? "am" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(request.created_at))}</p>
                  {typeof request.request_details?.details === "string" && request.request_details.details.trim() ? <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[#f7f5ef] p-3 text-sm leading-7 text-[#59635c]">{request.request_details.details}</p> : null}
                </article>
              ))}
            </div>
          )}
        </section>
        <form action={signOut} className="mt-8">
          <input type="hidden" name="locale" value={locale} />
          <button className="rounded-xl border border-[#d9d3c8] bg-white px-5 py-3 text-sm font-semibold">{t.logout}</button>
        </form>
      </div>
    </main>
  );
}
