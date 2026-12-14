import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../auth/actions";

const copy = {
  ar: { title: "حسابي في سكني", welcome: "مرحباً", email: "البريد الإلكتروني", phone: "الهاتف", note: "سيظهر سجل طلباتك وحجوزاتك هنا بعد تفعيل خدمات الطلبات.", logout: "تسجيل الخروج", home: "الرئيسية" },
  en: { title: "My Sakani account", welcome: "Welcome", email: "Email", phone: "Phone", note: "Your requests and bookings will appear here when request services are enabled.", logout: "Sign out", home: "Home" },
  am: { title: "የሳካኒ መለያዬ", welcome: "እንኳን ደህና መጡ", email: "ኢሜይል", phone: "ስልክ", note: "የጥያቄዎችና ቦታ ማስያዣዎች ታሪክ አገልግሎቱ ሲነቃ እዚህ ይታያል።", logout: "ውጣ", home: "መነሻ" }
} as const;

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const t = copy[locale];
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="mx-auto max-w-3xl px-5 py-12">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-sakani">{t.title}</h1>
        <Link href={`/${locale}`} className="text-sm underline">{t.home}</Link>
      </header>
      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">{t.welcome} {profile?.full_name || user.email}</h2>
        <dl className="mt-5 grid gap-4">
          <div><dt className="text-sm text-slate-500">{t.email}</dt><dd>{user.email}</dd></div>
          <div><dt className="text-sm text-slate-500">{t.phone}</dt><dd>{profile?.phone || "—"}</dd></div>
        </dl>
        <p className="mt-6 rounded-xl bg-sakani-sand p-4 text-sm leading-7">{t.note}</p>
        <form action={signOut} className="mt-6">
          <input type="hidden" name="locale" value={locale} />
          <button className="rounded-xl border px-5 py-3">{t.logout}</button>
        </form>
      </section>
    </main>
  );
}
