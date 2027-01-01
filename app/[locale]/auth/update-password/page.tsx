import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { updatePassword } from "../actions";

const copy = {
  ar: { title: "إنشاء كلمة مرور جديدة", body: "اختر كلمة مرور جديدة لا تقل عن 8 أحرف.", password: "كلمة المرور الجديدة", confirm: "تأكيد كلمة المرور", save: "حفظ كلمة المرور", back: "العودة لتسجيل الدخول", error: "تعذر تحديث كلمة المرور. تأكد من تطابق الكلمتين وأن الرابط صالح." },
  en: { title: "Choose a new password", body: "Choose a new password with at least 8 characters.", password: "New password", confirm: "Confirm password", save: "Save password", back: "Back to sign in", error: "Could not update the password. Check that both entries match and the link is valid." },
  am: { title: "አዲስ የይለፍ ቃል ይፍጠሩ", body: "ቢያንስ 8 ቁምፊዎች ያሉት አዲስ የይለፍ ቃል ይምረጡ።", password: "አዲስ የይለፍ ቃል", confirm: "የይለፍ ቃሉን ያረጋግጡ", save: "የይለፍ ቃሉን አስቀምጥ", back: "ወደ መግቢያ ተመለስ", error: "የይለፍ ቃሉን ማዘመን አልተቻለም። እንደገና ይሞክሩ።" }
} as const;

export default async function UpdatePasswordPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  const { error } = await searchParams;
  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="mx-auto max-w-xl px-5 py-16">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-sakani">{t.title}</h1>
        <p className="mt-3 text-slate-600">{t.body}</p>
        {error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{t.error}</p> : null}
        <form action={updatePassword} className="mt-6 grid gap-4">
          <input type="hidden" name="locale" value={locale} />
          <label className="grid gap-1 text-sm">{t.password}<input required minLength={8} name="password" type="password" autoComplete="new-password" className="rounded-xl border p-3" /></label>
          <label className="grid gap-1 text-sm">{t.confirm}<input required minLength={8} name="confirm_password" type="password" autoComplete="new-password" className="rounded-xl border p-3" /></label>
          <button className="rounded-xl bg-sakani px-5 py-3 font-semibold text-white">{t.save}</button>
        </form>
        <Link href={`/${locale}/auth`} className="mt-6 inline-block text-sm text-sakani underline">{t.back}</Link>
      </section>
    </main>
  );
}
