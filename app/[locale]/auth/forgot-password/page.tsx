import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { requestPasswordReset } from "../actions";

const copy = {
  ar: { title: "استعادة كلمة المرور", body: "أدخل بريدك الإلكتروني وسنرسل إليك رابطاً آمناً لإنشاء كلمة مرور جديدة.", email: "البريد الإلكتروني", send: "إرسال رابط الاستعادة", back: "العودة لتسجيل الدخول", error: "تعذر إرسال الطلب. تحقق من البريد وحاول مرة أخرى." },
  en: { title: "Reset your password", body: "Enter your email and we will send you a secure link to choose a new password.", email: "Email address", send: "Send reset link", back: "Back to sign in", error: "We could not send the request. Check the email and try again." },
  am: { title: "የይለፍ ቃል ዳግም ማስጀመር", body: "ኢሜይልዎን ያስገቡ፤ አዲስ የይለፍ ቃል ለመፍጠር ደህንነቱ የተጠበቀ ሊንክ እንልክልዎታለን።", email: "ኢሜይል", send: "የማስጀመሪያ ሊንክ ላክ", back: "ወደ መግቢያ ተመለስ", error: "ጥያቄውን መላክ አልተቻለም። እንደገና ይሞክሩ።" }
} as const;

export default async function ForgotPasswordPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  const { error } = await searchParams;
  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="mx-auto max-w-xl px-5 py-16">
      <section className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-sakani">{t.title}</h1>
        <p className="mt-3 leading-8 text-slate-600">{t.body}</p>
        {error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{t.error}</p> : null}
        <form action={requestPasswordReset} className="mt-6 grid gap-4">
          <input type="hidden" name="locale" value={locale} />
          <label className="grid gap-1 text-sm">{t.email}<input required name="email" type="email" autoComplete="email" className="rounded-xl border p-3" /></label>
          <button className="rounded-xl bg-sakani px-5 py-3 font-semibold text-white">{t.send}</button>
        </form>
        <Link href={`/${locale}/auth`} className="mt-6 inline-block text-sm text-sakani underline">{t.back}</Link>
      </section>
    </main>
  );
}
