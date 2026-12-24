import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";

const copy = {
  ar: { title: "تحقق من بريدك الإلكتروني", body: "إذا كان البريد مرتبطاً بحساب، فستصلك رسالة تحتوي على رابط آمن لإعادة تعيين كلمة المرور. تحقق من الرسائل غير المرغوب فيها أيضاً.", back: "العودة لتسجيل الدخول" },
  en: { title: "Check your email", body: "If an account is associated with that address, you will receive a secure password reset link. Check your spam folder too.", back: "Back to sign in" },
  am: { title: "ኢሜይልዎን ያረጋግጡ", body: "ከዚያ ኢሜይል ጋር መለያ ካለ፣ የይለፍ ቃልዎን ለመቀየር ደህንነቱ የተጠበቀ ሊንክ ይደርስዎታል። Spam አቃፊንም ይመልከቱ።", back: "ወደ መግቢያ ተመለስ" }
} as const;

export default async function CheckResetEmailPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="mx-auto max-w-xl px-5 py-20">
      <section className="rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="text-4xl" aria-hidden="true">✉</div>
        <h1 className="mt-4 text-2xl font-bold text-sakani">{t.title}</h1>
        <p className="mt-3 leading-8 text-slate-600">{t.body}</p>
        <Link href={`/${locale}/auth`} className="mt-6 inline-block rounded-xl bg-sakani px-5 py-3 text-white">{t.back}</Link>
      </section>
    </main>
  );
}
