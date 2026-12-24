import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { addTeamMember, updateRequestStatus } from "./actions";

const copy = {
  ar: {
    title: "إدارة سكني", subtitle: "متابعة طلبات العملاء وفريق العمل", home: "الرئيسية",
    requests: "طلبات العملاء", staff: "عضويات الفريق", noRequests: "لا توجد طلبات حتى الآن.",
    noStaff: "لا توجد عضويات موظفين مفعّلة.", id: "رقم الطلب", service: "الخدمة", customer: "العميل", phone: "الهاتف", status: "الحالة", date: "التاريخ", save: "حفظ الحالة",
    pending: "قيد المراجعة", reviewing: "جارٍ العمل عليه", confirmed: "مؤكد", rejected: "مرفوض", cancelled: "ملغي",
    roles: { owner: "مالك المنصة", admin: "مدير", booking_employee: "موظف حجوزات", customer_service: "خدمة العملاء", marketing_employee: "التسويق", services_employee: "الخدمات" },
    services: { realEstate: "العقارات", currency: "صرف العملات", travel: "تذاكر السفر", shipping: "الشحن", universities: "الجامعات", visas: "التأشيرات", visitUmrah: "الزيارة والعمرة" },
    denied: "ليس لديك صلاحية دخول لوحة الإدارة."
  },
  en: {
    title: "Sakani administration", subtitle: "Customer requests and team access", home: "Home",
    requests: "Customer requests", staff: "Team memberships", noRequests: "No requests yet.",
    noStaff: "No active staff memberships.", id: "Request ID", service: "Service", customer: "Customer", phone: "Phone", status: "Status", date: "Date", save: "Save status",
    pending: "Pending", reviewing: "In progress", confirmed: "Confirmed", rejected: "Rejected", cancelled: "Cancelled",
    roles: { owner: "Platform owner", admin: "Administrator", booking_employee: "Booking employee", customer_service: "Customer service", marketing_employee: "Marketing", services_employee: "Services" },
    services: { realEstate: "Real estate", currency: "Currency exchange", travel: "Travel tickets", shipping: "Shipping", universities: "Universities", visas: "Visas", visitUmrah: "Visits and Umrah" },
    denied: "You do not have permission to access administration."
  },
  am: {
    title: "የሳካኒ አስተዳደር", subtitle: "የደንበኞች ጥያቄዎችና የቡድን መዳረሻ", home: "መነሻ",
    requests: "የደንበኞች ጥያቄዎች", staff: "የቡድን አባልነት", noRequests: "እስካሁን ጥያቄ የለም።",
    noStaff: "ንቁ የሰራተኛ አባልነት የለም።", id: "የጥያቄ ቁጥር", service: "አገልግሎት", customer: "ደንበኛ", phone: "ስልክ", status: "ሁኔታ", date: "ቀን", save: "ሁኔታን አስቀምጥ",
    pending: "በመጠባበቅ ላይ", reviewing: "በሂደት ላይ", confirmed: "ተረጋግጧል", rejected: "ተከልክሏል", cancelled: "ተሰርዟል",
    roles: { owner: "ባለቤት", admin: "አስተዳዳሪ", booking_employee: "የቦታ ማስያዣ ሰራተኛ", customer_service: "የደንበኞች አገልግሎት", marketing_employee: "ግብይት", services_employee: "አገልግሎቶች" },
    services: { realEstate: "ሪል እስቴት", currency: "የገንዘብ ልውውጥ", travel: "የጉዞ ትኬቶች", shipping: "ጭነት", universities: "ዩኒቨርሲቲዎች", visas: "ቪዛዎች", visitUmrah: "ጉብኝትና ዑምራ" },
    denied: "ይህን የአስተዳደር ገጽ ለመጠቀም ፈቃድ የለዎትም።"
  }
} as const;

const roles = ["owner", "admin", "booking_employee", "customer_service", "marketing_employee", "services_employee"] as const;
const statusValues = ["pending", "reviewing", "confirmed", "rejected", "cancelled"] as const;

export default async function AdminPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ updated?: string; error?: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const t = copy[locale];
  const query = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);

  const { data: membership } = await supabase.from("organization_memberships")
    .select("role").eq("user_id", user.id).eq("is_active", true).maybeSingle();

  if (!membership || !roles.includes(membership.role as (typeof roles)[number])) redirect(`/${locale}`);

  const [{ data: requests }, { data: team }] = await Promise.all([
    supabase.from("booking_requests").select("id,user_id,service_key,contact_name,phone_country_code,phone_number,status,created_at").order("created_at", { ascending: false }).limit(100),
    ["owner", "admin"].includes(membership.role)
      ? supabase.from("organization_memberships").select("id,user_id,role,is_active,created_at").order("created_at", { ascending: false }).limit(100)
      : Promise.resolve({ data: null })
  ]);

  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#f5f2eb] px-4 py-8 text-[#252a28] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-2xl font-bold text-[#202725]">{t.title}</h1><p className="mt-1 text-sm text-[#747c75]">{t.subtitle}</p></div>
          <Link href={`/${locale}`} className="rounded-full border border-[#ddd6ca] bg-white px-4 py-2 text-sm font-semibold">{t.home}</Link>
        </header>

        {query.updated && <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">✓ {locale === "ar" ? "تم تحديث حالة الطلب." : locale === "am" ? "የጥያቄው ሁኔታ ተዘምኗል።" : "Request status updated."}</p>}
        {query.error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800">{locale === "ar" ? "تعذر تحديث الطلب. تحقق من الصلاحيات وحاول مجدداً." : locale === "am" ? "ጥያቄውን ማዘመን አልተቻለም።" : "Could not update the request. Check permissions and try again."}</p>}

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">{t.requests}</h2>
          {!requests?.length ? <div className="rounded-2xl border border-dashed border-[#d8d1c4] bg-white p-8 text-center text-sm text-[#68716e]">{t.noRequests}</div> :
            <div className="grid gap-4">
              {requests.map((item) => (
                <article key={item.id} className="rounded-2xl border border-[#e7e1d6] bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#8a8f89]">{t.id}: {item.id.slice(0, 8).toUpperCase()}</p>
                      <h3 className="mt-1 font-bold">{t.services[item.service_key as keyof typeof t.services] ?? item.service_key}</h3>
                      <p className="mt-1 text-sm text-[#66706a]">{t.customer}: {item.contact_name} · {t.phone}: {item.phone_country_code} {item.phone_number}</p>
                      <p className="mt-1 text-xs text-[#8a8f89]">{new Intl.DateTimeFormat(locale === "ar" ? "ar" : locale === "am" ? "am" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}</p>
                    </div>
                    {["owner", "admin", "booking_employee", "customer_service"].includes(membership.role) && (
                      <form action={updateRequestStatus} className="flex flex-wrap items-center gap-2">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="request_id" value={item.id} />
                        <select name="status" defaultValue={item.status} className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-2 text-sm">
                          {statusValues.map((status) => <option key={status} value={status}>{t[status]}</option>)}
                        </select>
                        <button className="rounded-xl bg-[#202725] px-4 py-2 text-sm font-semibold text-white">{t.save}</button>
                      </form>
                    )}
                  </div>
                </article>
              ))}
            </div>
          }
        </section>

        {["owner", "admin"].includes(membership.role) && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold">{t.staff}</h2>
            <form action={addTeamMember} className="mb-5 grid gap-3 rounded-2xl border border-[#e7e1d6] bg-white p-5 sm:grid-cols-[1fr_220px_auto]">
              <input type="hidden" name="locale" value={locale} />
              <input name="user_id" required placeholder={locale === "ar" ? "معرّف المستخدم (UUID) من Supabase" : locale === "am" ? "የተጠቃሚ UUID መለያ" : "User ID (UUID) from Supabase"} className="min-w-0 rounded-xl border border-[#ddd6ca] px-3 py-2 text-sm" />
              <select name="role" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-2 text-sm">
                {(membership.role === "owner" ? roles : roles.filter((role) => !["owner", "admin"].includes(role))).map((role) => <option key={role} value={role}>{t.roles[role]}</option>)}
              </select>
              <button className="rounded-xl bg-[#202725] px-4 py-2 text-sm font-semibold text-white">{locale === "ar" ? "تفعيل العضوية" : locale === "am" ? "አባልነት አንቃ" : "Activate membership"}</button>
            </form>
            {!team?.length ? <div className="rounded-2xl border border-dashed border-[#d8d1c4] bg-white p-6 text-sm text-[#68716e]">{t.noStaff}</div> :
              <div className="grid gap-3 sm:grid-cols-2">
                {team.map((member) => (
                  <article key={member.id} className="rounded-2xl border border-[#e7e1d6] bg-white p-4">
                    <p className="break-all text-xs text-[#8a8f89]">{member.user_id}</p>
                    <p className="mt-2 font-semibold">{t.roles[member.role as keyof typeof t.roles] ?? member.role}</p>
                    <p className="mt-1 text-xs text-[#68716e]">{member.is_active ? (locale === "ar" ? "عضوية نشطة" : locale === "am" ? "ንቁ አባልነት" : "Active membership") : (locale === "ar" ? "عضوية موقوفة" : locale === "am" ? "የታገደ አባልነት" : "Inactive membership")}</p>
                  </article>
                ))}
              </div>
            }
          </section>
        )}
      </div>
    </main>
  );
}
