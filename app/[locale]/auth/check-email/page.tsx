import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";

const messages = {
  ar: {
    title: "تحقق من بريدك الإلكتروني",
    body: "إذا كان بإمكاننا إنشاء حساب بهذا البريد، فستصلك رسالة تتضمن رابط التأكيد. تحقق أيضاً من مجلد الرسائل غير المرغوب فيها.",
    existing: "إذا كان لديك حساب بالفعل، يمكنك تسجيل الدخول مباشرة أو استعادة كلمة المرور.",
    login: "تسجيل الدخول",
    forgot: "نسيت كلمة المرور؟",
    home: "العودة إلى الرئيسية"
  },
  en: {
    title: "Check your email",
    body: "If an account can be created with this email, you will receive a message with a confirmation link. Check your spam folder too.",
    existing: "If you already have an account, you can sign in or reset your password.",
    login: "Sign in",
    forgot: "Forgot password?",
    home: "Back to home"
  },
  am: {
    title: "ኢሜይልዎን ያረጋግጡ",
    body: "በዚህ ኢሜይል መለያ መፍጠር ከተቻለ የማረጋገጫ አገናኝ ያለው መልዕክት ይደርስዎታል። የSpam አቃፊንም ይመልከቱ።",
    existing: "መለያ ካለዎት በቀጥታ መግባት ወይም የይለፍ ቃልዎን ማደስ ይችላሉ።",
    login: "ይግቡ",
    forgot: "የይለፍ ቃል ረሱ?",
    home: "ወደ መነሻ ተመለስ"
  }
} as const;

export default async function CheckEmailPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = messages[locale];
  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="mx-auto max-w-xl px-5 py-20">
      <section className="rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="text-4xl" aria-hidden="true">✉</div>
        <h1 className="mt-4 text-2xl font-bold text-sakani">{t.title}</h1>
        <p className="mt-3 leading-8 text-slate-600">{t.body}</p>
        <p className="mt-4 leading-8 text-slate-600">{t.existing}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/${locale}/auth`} className="rounded-xl bg-sakani px-5 py-3 text-white">{t.login}</Link>
          <Link href={`/${locale}/auth/forgot-password`} className="rounded-xl border border-sakani px-5 py-3 text-sakani">{t.forgot}</Link>
          <Link href={`/${locale}`} className="rounded-xl border border-slate-200 px-5 py-3 text-slate-700">{t.home}</Link>
        </div>
      </section>
    </main>
  );
}
