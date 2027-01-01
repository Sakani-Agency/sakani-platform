import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { addTeamMember, updateRequestStatus, updateTeamMember, createStaffTask, updateStaffTask, createMarketingCampaign, createMarketingLead, updateMarketingLead, updateMarketingCampaign, saveFlightPricing } from "./actions";

const roles = ["owner", "admin", "booking_employee", "customer_service", "marketing_employee", "services_employee"] as const;
const statusValues = ["pending", "reviewing", "confirmed", "rejected", "cancelled"] as const;
const serviceLabels: Record<string, string> = {
  realEstate: "العقارات", currency: "صرف العملات", travel: "تذاكر السفر",
  shipping: "الشحن", universities: "الجامعات", visas: "التأشيرات", visitUmrah: "الزيارة والعمرة"
};
const roleLabels: Record<string, string> = {
  owner: "مالك الوكالة", admin: "مدير", booking_employee: "موظف حجوزات",
  customer_service: "خدمة العملاء", marketing_employee: "التسويق", services_employee: "موظف خدمات"
};
const statusLabels: Record<string, string> = {
  pending: "قيد المراجعة", reviewing: "جارٍ العمل عليه", confirmed: "مؤكد",
  rejected: "مرفوض", cancelled: "ملغي"
};
const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  reviewing: "bg-sky-50 text-sky-800 ring-sky-200",
  confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-800 ring-rose-200",
  cancelled: "bg-stone-100 text-stone-600 ring-stone-200"
};
const navItems = [
  ["overview", "نظرة عامة", "◫"], ["tasks", "المهام وتوزيع العمل", "▣"], ["requests", "الطلبات والحجوزات", "▤"],
  ["marketing", "مركز التسويق", "◉"], ["services", "الخدمات", "◇"], ["team", "الموظفون والصلاحيات", "♙"],
  ["reports", "التقارير المالية", "▥"], ["communications", "الإعلانات والتنبيهات", "◉"],
  ["activity", "سجل العمليات", "◷"], ["flight-pricing", "تسعير الطيران", "✈"]
] as const;

function Metric({ label, value, note, icon, tone = "olive" }: {
  label: string; value: number | string; note: string; icon: string; tone?: "olive" | "gold" | "blue" | "rose"
}) {
  const tones = {
    olive: "bg-[#edf2ed] text-[#3d5949]", gold: "bg-[#f7f0df] text-[#9a7839]",
    blue: "bg-[#eaf1f6] text-[#42627a]", rose: "bg-[#f8ecea] text-[#a34b43]"
  };
  return <article className="rounded-2xl border border-[#e8e3d9] bg-white p-5 shadow-[0_8px_28px_-24px_rgba(30,40,34,.35)]">
    <div className="flex items-start justify-between gap-3">
      <div><p className="text-sm font-medium text-[#737c75]">{label}</p><p className="mt-3 text-3xl font-bold tabular-nums text-[#202925]">{value}</p></div>
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${tones[tone]}`}>{icon}</span>
    </div>
    <p className="mt-3 text-xs text-[#8b928c]">{note}</p>
  </article>;
}

export default async function AdminPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ updated?: string; error?: string; member_added?: string; member_updated?: string; task_created?: string; task_updated?: string; campaign_created?: string; lead_created?: string; lead_updated?: string; campaign_updated?: string; flight_pricing_saved?: string; flight_pricing_mode?: string; flight_pricing_value?: string; flight_pricing_currency?: string; section?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const sectionIds = ["overview", "tasks", "requests", "marketing", "services", "team", "reports", "communications", "activity", "flight-pricing"] as const;
  const requestedSection = sectionIds.includes(query.section as (typeof sectionIds)[number]) ? query.section! : "overview";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth?next=${encodeURIComponent(`/${locale}/admin`)}`);

  const { data: organization } = await supabase.from("organizations")
    .select("id,name").eq("slug", "sakani-agency").maybeSingle();
  if (!organization) redirect(`/${locale}`);

  const { data: membership } = await supabase.from("organization_memberships")
    .select("role,is_active").eq("organization_id", organization.id)
    .eq("user_id", user.id).eq("is_active", true).maybeSingle();
  if (!membership || !roles.includes(membership.role as (typeof roles)[number])) redirect(`/${locale}`);

  const canManageTeam = ["owner", "admin"].includes(membership.role);
  const canUseMarketing = canManageTeam || membership.role === "marketing_employee";
  const activeSection = (["team", "reports", "communications", "activity", "flight-pricing"].includes(requestedSection) && !canManageTeam) || (requestedSection === "marketing" && !canUseMarketing) ? "overview" : requestedSection;
  const sectionTitles: Record<string, string> = { overview: "نظرة عامة", tasks: "المهام وتوزيع العمل", requests: "الطلبات والحجوزات", marketing: "مركز التسويق", services: "إدارة الخدمات", team: "الموظفون والصلاحيات", reports: "التقارير المالية والأداء", communications: "الإعلانات والتنبيهات", activity: "سجل العمليات", "flight-pricing": "تسعير تذاكر الطيران" };
  const canSeeRequests = ["owner", "admin", "booking_employee", "customer_service", "services_employee"].includes(membership.role);
  const canUpdateRequests = ["owner", "admin", "booking_employee", "customer_service"].includes(membership.role);

  const [allCount, pendingCount, reviewingCount, confirmedCount, rejectedCount, recentResult, teamResult, auditResult, tasksResult, campaignsResult, leadsResult, flightPricingResult] = await Promise.all([
    supabase.from("booking_requests").select("id", { count: "exact", head: true }),
    supabase.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "reviewing"),
    supabase.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "confirmed"),
    supabase.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "rejected"),
    supabase.from("booking_requests").select("id,user_id,service_key,contact_name,phone_country_code,phone_number,request_details,status,created_at").order("created_at", { ascending: false }).limit(8),
    canManageTeam
      ? supabase.from("organization_memberships").select("id,user_id,role,is_active,created_at").eq("organization_id", organization.id).order("created_at", { ascending: false }).limit(50)
      : Promise.resolve({ data: null, error: null }),
    canManageTeam
      ? supabase.from("audit_log").select("id,actor,table_name,record_id,old_data,new_data,created_at").order("created_at", { ascending: false }).limit(30)
      : Promise.resolve({ data: null, error: null }),
    supabase.from("staff_tasks").select("id,title,description,service_key,priority,status,assigned_to,due_at,employee_note,created_at").order("created_at", { ascending: false }).limit(100),
    canUseMarketing ? supabase.from("marketing_campaigns").select("id,name,platform,objective,status,budget,assigned_to,starts_at,ends_at,created_at").order("created_at", { ascending: false }).limit(100) : Promise.resolve({ data: null, error: null }),
    canUseMarketing ? supabase.from("marketing_leads").select("id,full_name,phone,source,status,notes,assigned_to,campaign_id,created_at").order("created_at", { ascending: false }).limit(100) : Promise.resolve({ data: null, error: null }),
    canManageTeam ? supabase.from("flight_pricing_settings").select("mode,value,currency").eq("organization_id", organization.id).maybeSingle() : Promise.resolve({ data: null, error: null })
  ]);

  const total = allCount.count ?? 0;
  const pending = pendingCount.count ?? 0;
  const reviewing = reviewingCount.count ?? 0;
  const confirmed = confirmedCount.count ?? 0;
  const rejected = rejectedCount.count ?? 0;
  const requests = recentResult.data ?? [];
  const team = teamResult.data ?? [];
  const auditEntries = auditResult.data ?? [];
  const tasks = tasksResult.data ?? [];
  const campaigns = campaignsResult.data ?? [];
  const leads = leadsResult.data ?? [];
  const teamUserIds = [...new Set([...team.map((member) => member.user_id), ...tasks.map((task) => task.assigned_to), ...campaigns.map((campaign) => campaign.assigned_to), ...leads.map((lead) => lead.assigned_to)].filter((id): id is string => typeof id === "string"))];
  const { data: teamProfiles } = canManageTeam && teamUserIds.length
    ? await supabase.from("profiles").select("id,full_name,phone").in("id", teamUserIds)
    : { data: [] };
  const profileById = new Map((teamProfiles ?? []).map((profile) => [profile.id, profile]));
  const requestError = [allCount.error, pendingCount.error, reviewingCount.error, confirmedCount.error, rejectedCount.error, recentResult.error].some(Boolean);

  return <main dir={locale === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#f4f2ec] text-[#222b26]">
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border-b border-[#34453b] bg-[#202b25] text-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6">
          <Link href={`/${locale}`} className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#c6a45b]/50 bg-[#c6a45b]/10 text-xl font-bold text-[#dfc47f]">س</span>
            <span><span className="block text-lg font-bold">وكالة سكني</span><span className="mt-0.5 block text-[10px] tracking-[.2em] text-[#c6a45b]">ADMINISTRATION</span></span>
          </Link>
          <Link href={`/${locale}`} className="rounded-full border border-white/15 px-3 py-2 text-xs text-[#e5e9e5] hover:bg-white/10 lg:hidden">الموقع ↗</Link>
        </div>
        <div className="hidden px-6 pb-5 lg:block"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-xs text-[#bdc8bf]">مساحة العمل</p><p className="mt-1 font-semibold">إدارة الوكالة</p><p className="mt-2 text-[11px] text-[#c6a45b]">{roleLabels[membership.role] ?? membership.role}</p></div></div>
        <nav aria-label="أقسام لوحة الإدارة" className="flex gap-2 overflow-x-auto px-4 pb-4 lg:block lg:space-y-1 lg:px-3">
          {navItems.filter(([id]) => (canManageTeam || !["team", "reports", "communications", "activity", "flight-pricing"].includes(id)) && (canUseMarketing || id !== "marketing")).map(([id, label, icon]) => <a key={id} href={`?section=${id}`} aria-current={activeSection === id ? "page" : undefined} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm transition hover:bg-white/10 ${activeSection === id ? "bg-white/10 text-[#e8ce8d]" : "text-[#d2d9d3]"}`}><span className="w-5 text-center text-lg">{icon}</span><span>{label}</span></a>)}
        </nav>
        <div className="hidden border-t border-white/10 px-6 py-5 text-xs text-[#aebbb1] lg:block"><p>الحساب الحالي</p><p className="mt-2 break-all text-white">{user.email ?? "مستخدم مسجل"}</p><Link href={`/${locale}`} className="mt-5 inline-flex text-[#dfc47f] hover:underline">العودة إلى الموقع ←</Link></div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e0d6] bg-[#f8f7f3]/95 px-5 py-4 backdrop-blur sm:px-8">
          <div><p className="text-xs font-medium text-[#9a7839]">SAKANI AGENCY / CONTROL CENTER</p><h1 className="mt-1 text-xl font-bold sm:text-2xl">{sectionTitles[activeSection]}</h1></div>
          <div className="flex items-center gap-2"><span className="hidden rounded-full bg-[#e9efe9] px-3 py-2 text-xs font-semibold text-[#3e6049] sm:inline-flex">● جلسة إدارية نشطة</span><Link href={`/${locale}`} className="rounded-full border border-[#dcd6ca] bg-white px-4 py-2 text-xs font-semibold hover:border-[#c6a45b]">عرض الموقع ↗</Link></div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-9 px-4 py-6 sm:px-8 sm:py-8">
          {(query.updated || query.member_added || query.member_updated || query.task_created || query.task_updated || query.campaign_created || query.campaign_updated || query.lead_created || query.lead_updated || query.flight_pricing_saved || query.error) && <div className={`rounded-xl border p-4 text-sm ${query.error ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
            {query.updated ? "تم تحديث حالة الطلب بنجاح." : query.member_added ? "تمت إضافة عضوية الفريق." : query.member_updated ? "تم تحديث بيانات الموظف وصلاحياته." : query.task_created === "1" ? "تم إنشاء المهمة وإسنادها." : query.task_updated === "1" ? "تم تحديث المهمة." : query.campaign_created === "1" ? "تم إنشاء الحملة." : query.campaign_updated === "1" ? "تم تحديث الحملة." : query.lead_created === "1" ? "تم تسجيل العميل المحتمل." : query.lead_updated === "1" ? "تم تحديث متابعة العميل." : query.flight_pricing_saved ? `تم حفظ إعدادات تسعير الطيران بنجاح: ${query.flight_pricing_mode === "percent" ? "هامش بنسبة" : "هامش ثابت"} ${query.flight_pricing_value ?? ""}${query.flight_pricing_mode === "percent" ? "%" : ` ${query.flight_pricing_currency ?? "USD"}`}.` : query.error === "last_owner" ? "لا يمكن إيقاف أو تغيير دور آخر مالك نشط للوكالة." : query.error === "role" ? "لا تسمح صلاحياتك بهذا التغيير." : "لم تكتمل العملية. تحقق من البيانات والصلاحيات ثم حاول مجدداً."}
          </div>}

          {activeSection === "overview" && <section id="overview" className="scroll-mt-24">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-widest text-[#a47f37]">OVERVIEW</p><h2 className="mt-1 text-2xl font-bold">نظرة عامة</h2><p className="mt-1 text-sm text-[#778079]">ملخص مباشر للبيانات المسجلة في منصة سكني.</p></div><p className="text-xs text-[#8b928c]">الأرقام من قاعدة البيانات · لا تشمل مبالغ مالية</p></div>
            {requestError && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">تعذر قراءة بعض إحصاءات الطلبات. قد تكون هناك حاجة لمراجعة صلاحيات قاعدة البيانات.</div>}
            {canSeeRequests ? <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="إجمالي الطلبات" value={total} note="كل طلبات العملاء المسجلة" icon="▤" />
              <Metric label="طلبات قيد المراجعة" value={pending} note="تحتاج إلى متابعة أولية" icon="◷" tone="gold" />
              <Metric label="طلبات قيد التنفيذ" value={reviewing} note="بدأ فريق العمل بمعالجتها" icon="↗" tone="blue" />
              <Metric label="طلبات مؤكدة" value={confirmed} note="تم تأكيدها في النظام" icon="✓" tone="olive" />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Metric label="طلبات مرفوضة" value={rejected} note="تحتاج مراجعة عند اللزوم" icon="!" tone="rose" />
              <article className="flex items-center justify-between gap-4 rounded-2xl border border-[#e8e3d9] bg-white p-5"><div><p className="text-sm font-medium text-[#737c75]">الأقسام الإدارية</p><p className="mt-2 text-lg font-bold">مركز تحكم موحد</p><p className="mt-1 text-xs text-[#8b928c]">الطلبات · الخدمات · الفريق · التقارير</p></div><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7f0df] text-xl text-[#9a7839]">✧</span></article>
            </div></> : <p className="rounded-2xl border border-[#e8e3d9] bg-white p-5 text-sm text-[#737c75]">لوحة متابعة الموظف: لا تعرض هذه الصفحة إحصاءات الوكالة العامة لهذا الدور.</p>}
          </section>}


          {activeSection === "tasks" && <section id="tasks" className="scroll-mt-24">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-widest text-[#a47f37]">TEAM WORKSPACE</p><h2 className="mt-1 text-2xl font-bold">المهام وتوزيع العمل</h2><p className="mt-1 text-sm text-[#778079]">كل موظف يرى المهام المسندة إليه، والإدارة تتابع تقدم الفريق.</p></div><span className="rounded-full bg-white px-3 py-2 text-xs ring-1 ring-[#e7e1d6]">مهام مسجلة: {tasks.length}</span></div>
            {canManageTeam && <form action={createStaffTask} className="mb-5 grid gap-3 rounded-2xl border border-[#e8e3d9] bg-white p-4 sm:grid-cols-2 xl:grid-cols-4">
              <input type="hidden" name="locale" value={locale}/>
              <input name="title" required minLength={3} maxLength={180} placeholder="عنوان المهمة" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/>
              <select name="assigned_to" required className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="">إسناد إلى الموظف (UUID)</option>{team.filter((m) => m.is_active && ["owner","admin","booking_employee","customer_service","marketing_employee","services_employee"].includes(m.role)).map((m) => <option key={m.user_id} value={m.user_id}>{profileById.get(m.user_id)?.full_name || m.user_id.slice(0,8)} — {roleLabels[m.role] ?? m.role}</option>)}</select>
              <select name="service_key" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="general">مهمة عامة</option>{Object.entries(serviceLabels).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select>
              <select name="priority" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="normal">أولوية عادية</option><option value="low">منخفضة</option><option value="high">عالية</option><option value="urgent">عاجلة</option></select>
              <textarea name="description" placeholder="تفاصيل المهمة والتعليمات" className="min-h-20 rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm sm:col-span-2"/>
              <input name="due_at" type="datetime-local" aria-label="موعد التسليم" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/>
              <button className="rounded-xl bg-[#29372f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3d5147]">إنشاء وإسناد المهمة</button>
            </form>}
            <div className="grid gap-3 xl:grid-cols-2">{tasks.map((task) => <article key={task.id} className="rounded-2xl border border-[#e8e3d9] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-bold">{task.title}</span><span className="rounded-full bg-[#f7f0df] px-3 py-1 text-xs text-[#8a6a30]">{task.priority === "urgent" ? "عاجلة" : task.priority === "high" ? "عالية" : task.priority === "low" ? "منخفضة" : "عادية"}</span></div>
              <p className="mt-2 text-sm leading-6 text-[#69736c]">{task.description || "لا توجد تفاصيل إضافية."}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#8b928c]"><span>المسؤول: {profileById.get(task.assigned_to)?.full_name || "موظف"}</span><span>القسم: {serviceLabels[task.service_key] ?? "عام"}</span>{task.due_at && <span>التسليم: {new Intl.DateTimeFormat("ar", {dateStyle:"medium",timeStyle:"short"}).format(new Date(task.due_at))}</span>}</div>
              <form action={updateStaffTask} className="mt-4 grid gap-2 border-t border-[#eeeae2] pt-4 sm:grid-cols-[1fr_1.5fr_auto]"><input type="hidden" name="locale" value={locale}/><input type="hidden" name="task_id" value={task.id}/><select name="status" defaultValue={task.status} className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-2 text-sm"><option value="todo">جديدة</option><option value="in_progress">قيد التنفيذ</option><option value="waiting">بانتظار رد</option><option value="done">مكتملة</option><option value="cancelled">ملغاة</option></select><input name="employee_note" defaultValue={task.employee_note} placeholder="ملاحظة / تحديث الموظف" className="min-w-0 rounded-xl border border-[#ddd6ca] px-3 py-2 text-sm"/><button className="rounded-xl border border-[#d8d1c4] px-4 py-2 text-sm font-semibold">حفظ التحديث</button></form>
            </article>)}</div>
            {tasks.length === 0 && <p className="rounded-2xl border border-dashed border-[#d8d1c4] bg-white p-8 text-center text-sm text-[#68716e]">لا توجد مهام بعد. يمكن للمالك أو المدير إنشاء أول مهمة وإسنادها.</p>}
          </section>}

          {activeSection === "requests" && <section id="requests" className="scroll-mt-24">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-widest text-[#a47f37]">OPERATIONS</p><h2 className="mt-1 text-xl font-bold">الطلبات والحجوزات</h2><p className="mt-1 text-sm text-[#778079]">آخر الطلبات المسجلة، مع تحديث الحالة حسب صلاحية الموظف.</p></div><span className="rounded-full bg-white px-3 py-2 text-xs text-[#69736c] ring-1 ring-[#e7e1d6]">آخر 8 طلبات</span></div>
            {!canSeeRequests ? <p className="rounded-xl bg-white p-5 text-sm text-[#737c75]">ليس ضمن صلاحيات دورك عرض الطلبات.</p> : requests.length === 0 ? <p className="rounded-2xl border border-dashed border-[#d8d1c4] bg-white p-8 text-center text-sm text-[#68716e]">لا توجد طلبات عملاء حتى الآن.</p> :
              <div className="overflow-hidden rounded-2xl border border-[#e7e1d6] bg-white">
                <div className="divide-y divide-[#eeeae2]">
                  {requests.map((item) => <article key={item.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="font-bold">{serviceLabels[item.service_key] ?? item.service_key}</span><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${statusStyles[item.status] ?? statusStyles.pending}`}>{statusLabels[item.status] ?? item.status}</span></div><p className="mt-1 text-sm text-[#69736c]">{item.contact_name} · {item.phone_country_code} {item.phone_number}</p>{typeof item.request_details?.details === "string" && item.request_details.details.trim() ? <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[#f7f5ef] p-3 text-xs leading-6 text-[#59635c]">{item.request_details.details}</p> : null}<p className="mt-1 text-[11px] text-[#929991]">#{item.id.slice(0, 8).toUpperCase()} · {new Intl.DateTimeFormat(locale === "ar" ? "ar" : locale === "am" ? "am" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}</p></div>
                    {canUpdateRequests && <form action={updateRequestStatus} className="flex flex-wrap items-center gap-2"><input type="hidden" name="locale" value={locale} /><input type="hidden" name="request_id" value={item.id} /><select name="status" defaultValue={item.status} aria-label="حالة الطلب" className="min-w-36 rounded-xl border border-[#ddd6ca] bg-[#fffefa] px-3 py-2 text-sm">{statusValues.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select><button className="rounded-xl bg-[#29372f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3d5147]">حفظ الحالة</button></form>}
                  </article>)}
                </div>
              </div>}
          </section>}


          {activeSection === "marketing" && canUseMarketing && <section id="marketing" className="scroll-mt-24">
            <div className="mb-5"><p className="text-xs font-bold tracking-widest text-[#a47f37]">GROWTH & ACQUISITION</p><h2 className="mt-1 text-2xl font-bold">مركز التسويق</h2><p className="mt-1 text-sm text-[#778079]">إدارة الحملات ومتابعة العملاء المحتملين وقياس التحويلات الفعلية.</p></div>
            <div className="mb-5 grid gap-3 sm:grid-cols-3"><Metric label="الحملات" value={campaigns.length} note="حملات مسجلة" icon="◉"/><Metric label="العملاء المحتملون" value={leads.length} note="جهات اتصال مسجلة" icon="♙" tone="blue"/><Metric label="تحويلات مسجلة" value={leads.filter((l) => l.status === "converted").length} note="عملاء تم تحويلهم" icon="✓" tone="olive"/></div>
            {canManageTeam && <form action={createMarketingCampaign} className="mb-5 grid gap-3 rounded-2xl border border-[#e8e3d9] bg-white p-4 sm:grid-cols-2 xl:grid-cols-3"><input type="hidden" name="locale" value={locale}/><input name="name" required placeholder="اسم الحملة" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/><select name="platform" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="facebook">فيسبوك</option><option value="instagram">إنستغرام</option><option value="tiktok">تيك توك</option><option value="whatsapp">واتساب</option><option value="telegram">تيليغرام</option><option value="other">أخرى</option></select><select name="assigned_to" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="">اختر المسوق المسؤول</option>{team.filter((m) => m.role === "marketing_employee" && m.is_active).map((m) => <option key={m.user_id} value={m.user_id}>{profileById.get(m.user_id)?.full_name || m.user_id.slice(0,8)}</option>)}</select><input name="objective" placeholder="هدف الحملة" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/><input name="budget" type="number" min="0" step="0.01" placeholder="الميزانية (اختياري)" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/><div className="grid grid-cols-2 gap-2"><input name="starts_at" type="date" aria-label="بداية الحملة" className="min-w-0 rounded-xl border border-[#ddd6ca] px-2 py-3 text-sm"/><input name="ends_at" type="date" aria-label="نهاية الحملة" className="min-w-0 rounded-xl border border-[#ddd6ca] px-2 py-3 text-sm"/></div><button className="rounded-xl bg-[#29372f] px-5 py-3 text-sm font-semibold text-white">إنشاء الحملة</button></form>}
            <div className="mb-5 grid gap-3 lg:grid-cols-2">{campaigns.map((campaign) => <article key={campaign.id} className="rounded-2xl border border-[#e8e3d9] bg-white p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">{campaign.name}</h3><p className="mt-1 text-xs text-[#8b928c]">{({facebook:"فيسبوك",instagram:"إنستغرام",tiktok:"تيك توك",whatsapp:"واتساب",telegram:"تيليغرام",other:"أخرى"} as Record<string,string>)[campaign.platform] ?? campaign.platform} · {campaign.objective || "دون هدف محدد"}</p></div><span className="rounded-full bg-[#edf2ed] px-3 py-1 text-xs text-[#3d5949]">{({planned:"مخططة",active:"نشطة",paused:"متوقفة",completed:"مكتملة"} as Record<string,string>)[campaign.status] ?? campaign.status}</span></div><p className="mt-3 text-xs text-[#737c75]">المسؤول: {(campaign.assigned_to ? profileById.get(campaign.assigned_to)?.full_name : null) || "غير معين"} · الميزانية المسجلة: {Number(campaign.budget).toLocaleString("en-US")} ETB</p><form action={updateMarketingCampaign} className="mt-3 flex flex-wrap gap-2 border-t border-[#eeeae2] pt-3"><input type="hidden" name="locale" value={locale}/><input type="hidden" name="campaign_id" value={campaign.id}/><select name="status" defaultValue={campaign.status} className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-2 text-sm"><option value="planned">مخططة</option><option value="active">نشطة</option><option value="paused">متوقفة</option><option value="completed">مكتملة</option></select><button className="rounded-xl border border-[#d8d1c4] px-4 py-2 text-sm">تحديث الحملة</button></form></article>)}</div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-lg font-bold">العملاء المحتملون والمتابعة</h3><p className="mt-1 text-sm text-[#778079]">سجل الاستفسارات القادمة من الحملات والقنوات المختلفة.</p></div></div>
            <form action={createMarketingLead} className="mb-4 grid gap-2 rounded-2xl border border-[#e8e3d9] bg-white p-4 sm:grid-cols-2 xl:grid-cols-4"><input type="hidden" name="locale" value={locale}/><input name="full_name" required placeholder="اسم العميل" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/><input name="phone" required placeholder="رقم الهاتف" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/><select name="source" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="facebook">فيسبوك</option><option value="instagram">إنستغرام</option><option value="tiktok">تيك توك</option><option value="whatsapp">واتساب</option><option value="referral">ترشيح</option><option value="other">أخرى</option></select><select name="campaign_id" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="">بدون حملة محددة</option>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{canManageTeam && <select name="assigned_to" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="">إسناد لمسوق</option>{team.filter((m) => m.role === "marketing_employee" && m.is_active).map((m) => <option key={m.user_id} value={m.user_id}>{profileById.get(m.user_id)?.full_name || m.user_id.slice(0,8)}</option>)}</select>}<input name="notes" placeholder="ملاحظات أولية" className="rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/><button className="rounded-xl bg-[#29372f] px-5 py-3 text-sm font-semibold text-white">تسجيل العميل</button></form>
            <div className="overflow-hidden rounded-2xl border border-[#e8e3d9] bg-white"><div className="divide-y divide-[#eeeae2]">{leads.map((lead) => <article key={lead.id} className="grid gap-3 p-4 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="font-bold">{lead.full_name}</p><p className="mt-1 text-sm text-[#69736c]">{lead.phone} · المصدر: {lead.source} · المسؤول: {(lead.assigned_to ? profileById.get(lead.assigned_to)?.full_name : null) || "غير معين"}</p></div><form action={updateMarketingLead} className="grid gap-2 sm:grid-cols-[160px_minmax(180px,1fr)_auto]"><input type="hidden" name="locale" value={locale}/><input type="hidden" name="lead_id" value={lead.id}/><select name="status" defaultValue={lead.status} className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-2 text-sm"><option value="new">جديد</option><option value="contacted">تم التواصل</option><option value="qualified">مهتم</option><option value="converted">تحول إلى عميل</option><option value="not_interested">غير مهتم</option></select><input name="notes" defaultValue={lead.notes} placeholder="نتيجة المتابعة" className="min-w-0 rounded-xl border border-[#ddd6ca] px-3 py-2 text-sm"/><button className="rounded-xl border border-[#d8d1c4] px-4 py-2 text-sm">حفظ</button></form></article>)}</div>{leads.length === 0 && <p className="p-6 text-center text-sm text-[#737c75]">لا توجد جهات اتصال مسجلة بعد.</p>}</div>
          </section>}

          {activeSection === "services" && <section id="services" className="scroll-mt-24">
            <div className="mb-4"><p className="text-xs font-bold tracking-widest text-[#a47f37]">BUSINESS SERVICES</p><h2 className="mt-1 text-xl font-bold">إدارة الخدمات</h2><p className="mt-1 text-sm text-[#778079]">الوصول السريع إلى واجهات الخدمات الحالية. إعدادات التفعيل والتسعير تحتاج ربطاً ببيانات كل خدمة.</p></div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {Object.entries(serviceLabels).map(([key, label], i) => <article key={key} className="flex items-center justify-between gap-3 rounded-2xl border border-[#e8e3d9] bg-white p-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf2ed] text-lg text-[#3d5949]">{["⌂","⇄","✈","▣","▤","◎","✧"][i]}</span><div><p className="font-semibold">{label}</p><p className="mt-1 text-[11px] text-[#8b928c]">واجهة الخدمة</p></div></div><Link href={key === "realEstate" ? `/${locale}/properties` : `/${locale}/services/${key}`} className="text-xs font-bold text-[#94743a] hover:underline">فتح ↗</Link></article>)}
            </div>
          </section>}

          {canManageTeam && activeSection === "team" && <section id="team" className="scroll-mt-24">
            <div className="mb-4"><p className="text-xs font-bold tracking-widest text-[#a47f37]">PEOPLE & ACCESS</p><h2 className="mt-1 text-xl font-bold">الموظفون والصلاحيات</h2><p className="mt-1 text-sm text-[#778079]">أدخل البريد الإلكتروني المسجل في سكني، وسيعثر النظام على الحساب ويربطه بالدور المحدد تلقائياً.</p></div>
            <form action={addTeamMember} className="mb-4 grid gap-3 rounded-2xl border border-[#e8e3d9] bg-white p-4 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:p-5"><input type="hidden" name="locale" value={locale} /><input name="email" type="email" required autoComplete="email" placeholder="البريد الإلكتروني المسجل للموظف" className="min-w-0 rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm" /><select name="role" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm">{(membership.role === "owner" ? roles : roles.filter((r) => !["owner", "admin"].includes(r))).map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}</select><button className="rounded-xl bg-[#29372f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3d5147]">إضافة عضو</button></form>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{team.map((member) => { const profile = profileById.get(member.user_id); return <article key={member.id} className="rounded-2xl border border-[#e8e3d9] bg-white p-4"><div className="flex items-start justify-between gap-2"><span className="rounded-full bg-[#edf2ed] px-3 py-1 text-xs font-semibold text-[#3d5949]">{roleLabels[member.role] ?? member.role}</span><span className={`text-xs font-semibold ${member.is_active ? "text-emerald-700" : "text-rose-700"}`}>{member.is_active ? "● نشط" : "● موقوف"}</span></div><p className="mt-3 font-bold text-[#26332b]">{profile?.full_name || "موظف سكني"}</p>{profile?.phone && <p className="mt-1 text-xs text-[#737c75]">{profile.phone}</p>}<p className="mt-2 break-all text-[11px] text-[#929991]">معرّف الحساب: {member.user_id}</p><p className="mt-1 text-[11px] text-[#9aa099]">تاريخ الإضافة: {new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(member.created_at))}</p><form action={updateTeamMember} className="mt-4 grid gap-2 border-t border-[#eeeae2] pt-4"><input type="hidden" name="locale" value={locale}/><input type="hidden" name="membership_id" value={member.id}/><select name="role" defaultValue={member.role} aria-label="دور الموظف" className="rounded-xl border border-[#ddd6ca] bg-white px-3 py-2 text-sm">{(membership.role === "owner" ? roles : roles.filter((role) => !["owner","admin"].includes(role))).map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}</select><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={member.is_active} className="h-4 w-4 accent-[#3d5949]"/> حساب الموظف نشط</label><button className="rounded-xl border border-[#d8d1c4] px-3 py-2 text-sm font-semibold hover:bg-[#f7f5ef]">حفظ التعديلات</button></form></article>; })}</div>
            {team.length === 0 && <p className="rounded-xl bg-white p-5 text-sm text-[#737c75]">لا توجد عضويات فريق مسجلة.</p>}
          </section>}

          {canManageTeam && activeSection === "reports" && <section id="reports" className="scroll-mt-24">
            <div className="mb-4"><p className="text-xs font-bold tracking-widest text-[#a47f37]">FINANCE & PERFORMANCE</p><h2 className="mt-1 text-xl font-bold">التقارير المالية والأداء</h2></div>
            <div className="grid gap-3 md:grid-cols-2"><article className="rounded-2xl border border-[#e8e3d9] bg-white p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f0df] text-xl text-[#9a7839]">▥</span><div><h3 className="font-bold">الإيرادات والمصروفات والأرباح</h3><p className="mt-1 text-xs text-[#8b928c]">لوحة مالية خاصة بالإدارة</p></div></div><p className="mt-4 rounded-xl bg-[#faf8f3] p-3 text-sm leading-6 text-[#737c75]">غير مفعّلة بعد: لا توجد حالياً جداول مالية موثقة أو مدفوعات مرتبطة بالطلبات. لن نعرض أرقاماً تقديرية على أنها أرباح فعلية.</p></article><article className="rounded-2xl border border-[#e8e3d9] bg-white p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf1f6] text-xl text-[#42627a]">◷</span><div><h3 className="font-bold">أداء الموظفين</h3><p className="mt-1 text-xs text-[#8b928c]">الإنتاجية والجودة والسرعة والالتزام</p></div></div><p className="mt-4 rounded-xl bg-[#faf8f3] p-3 text-sm leading-6 text-[#737c75]">يحتاج إلى سجل مهام وتحديثات وحضور وتقييمات قبل احتساب نتائج عادلة.</p></article></div>
          </section>}


          {canManageTeam && activeSection === "flight-pricing" && <section id="flight-pricing" className="scroll-mt-24">
            <div className="mb-5"><p className="text-xs font-bold tracking-widest text-[#a47f37]">FLIGHT REVENUE SETTINGS</p><h2 className="mt-1 text-2xl font-bold">تسعير تذاكر الطيران</h2><p className="mt-1 text-sm text-[#778079]">تحدد الإدارة طريقة احتساب هامش سكني. لا تظهر هذه الإعدادات للعميل.</p></div>
            <form action={saveFlightPricing} className="max-w-2xl space-y-4 rounded-2xl border border-[#e8e3d9] bg-white p-5 sm:p-7">
              <input type="hidden" name="locale" value={locale}/>
              <label className="block text-sm font-semibold">طريقة احتساب هامش الربح</label>
              <select name="mode" defaultValue={flightPricingResult.data?.mode ?? "fixed"} className="w-full rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm">
                <option value="fixed">مبلغ ثابت لكل تذكرة</option><option value="percent">نسبة مئوية من سعر المورد</option>
              </select>
              <label className="block text-sm font-semibold">قيمة الهامش</label>
              <input name="value" type="number" min="0" max="100000" step="0.01" required defaultValue={flightPricingResult.data?.value ?? 20} className="w-full rounded-xl border border-[#ddd6ca] px-3 py-3 text-sm"/>
              <label className="block text-sm font-semibold">عملة الهامش الثابت</label>
              <select name="currency" defaultValue={flightPricingResult.data?.currency ?? "USD"} className="w-full rounded-xl border border-[#ddd6ca] bg-white px-3 py-3 text-sm"><option value="USD">دولار أمريكي (USD)</option><option value="ETB">بير إثيوبي (ETB)</option></select>
              <p className="rounded-xl bg-[#faf8f3] p-3 text-xs leading-6 text-[#737c75]">في وضع النسبة، تحسب النسبة على سعر المورد. في الوضع الثابت، يضاف المبلغ المحدد لكل مسافر/تذكرة حسب سياسة الحجز. احرص على استخدام عملة متوافقة مع عملة عرض Duffel.</p>
              {flightPricingResult.error && <p className="text-sm text-rose-700">تعذر تحميل الإعداد الحالي. تأكد من تطبيق تحديث قاعدة البيانات.</p>}
              <button className="rounded-xl bg-[#29372f] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3d5147]">حفظ إعدادات التسعير</button>
            </form>
          </section>}

          {canManageTeam && activeSection === "communications" && <section id="communications" className="scroll-mt-24">
            <div className="mb-4"><p className="text-xs font-bold tracking-widest text-[#a47f37]">COMMUNICATIONS</p><h2 className="mt-1 text-xl font-bold">الإعلانات والتنبيهات</h2></div>
            <div className="rounded-2xl border border-[#e8e3d9] bg-white p-5"><div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-xl text-[#3d5949]">◉</span><div><h3 className="font-bold">مركز تواصل العملاء والفريق</h3><p className="mt-1 text-sm leading-7 text-[#737c75]">سيتم ربط إرسال الإعلانات العامة والتنبيهات داخل المنصة والبريد وواتساب بعد تجهيز سجل الإشعارات وقنوات الإرسال. لا يوجد إرسال تجريبي للعملاء من هذه الصفحة حالياً.</p></div></div></div>
          </section>}

          {canManageTeam && activeSection === "activity" && <section id="activity" className="scroll-mt-24">
            <div className="mb-4"><p className="text-xs font-bold tracking-widest text-[#a47f37]">AUDIT & SECURITY</p><h2 className="mt-1 text-xl font-bold">سجل العمليات</h2><p className="mt-1 text-sm text-[#778079]">آخر تغييرات الطلبات والموظفين المسجلة آلياً.</p></div>
            {auditResult.error ? <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">تعذر تحميل سجل العمليات.</p> : auditEntries.length === 0 ? <p className="rounded-xl border border-dashed border-[#d8d1c4] bg-white p-5 text-sm text-[#737c75]">سيظهر هنا سجل تغييرات الطلبات والموظفين الجديدة.</p> : <div className="overflow-hidden rounded-2xl border border-[#e8e3d9] bg-white"><div className="divide-y divide-[#eeeae2]">{auditEntries.map((entry) => <article key={entry.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">{entry.table_name === "booking_requests" ? "تغيير في طلب عميل" : "تغيير في عضوية موظف"}</p><p className="mt-1 text-xs text-[#737c75]">رقم السجل: {entry.record_id.slice(0, 8).toUpperCase()} · المنفذ: {entry.actor ? entry.actor.slice(0, 8).toUpperCase() : "النظام"}</p><p className="mt-1 text-xs text-[#8b928c]">{JSON.stringify(entry.old_data ?? {})} → {JSON.stringify(entry.new_data ?? {})}</p></div><time className="shrink-0 text-xs text-[#8b928c]">{new Intl.DateTimeFormat(locale === "ar" ? "ar" : locale === "am" ? "am" : "en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(entry.created_at))}</time></article>)}</div></div>}
          </section>}

          <footer className="border-t border-[#e5e0d6] py-5 text-center text-xs text-[#929991]">وكالة سكني · لوحة الإدارة · صلاحياتك: {roleLabels[membership.role] ?? membership.role}</footer>
        </div>
      </div>
    </div>
  </main>;
}
