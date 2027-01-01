import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { signIn, signUp } from "./actions";
import PasswordInput from "./password-input";

const copy = {
  ar: {
    title: "حساب سكني",
    intro: "تصفح خدماتنا بحرية، وأنشئ حساباً عند الحاجة لإرسال طلباتك ومتابعتها.",
    register: "إنشاء حساب عميل",
    name: "الاسم الكامل",
    phone: "رقم الهاتف (اختياري)",
    email: "البريد الإلكتروني",
    password: "كلمة المرور (8 أحرف على الأقل)",
    confirmPassword: "تأكيد كلمة المرور",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
    create: "إنشاء الحساب",
    login: "لديك حساب؟ تسجيل الدخول",
    loginTitle: "تسجيل الدخول",
    forgot: "نسيت كلمة المرور؟",
    enter: "دخول",
    home: "العودة للرئيسية",
    error: "تعذر إكمال العملية. تحقق من البيانات وحاول مجدداً.",
    passwordMismatch: "كلمتا المرور غير متطابقتين. يرجى التأكد من كلمة المرور وتأكيدها."
  },
  en: {
    title: "Sakani account",
    intro: "Browse our services freely. Create an account when you need to submit and track requests.",
    register: "Create customer account",
    name: "Full name",
    phone: "Phone number (optional)",
    email: "Email address",
    password: "Password (at least 8 characters)",
    confirmPassword: "Confirm password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    create: "Create account",
    login: "Already registered? Sign in",
    loginTitle: "Sign in",
    forgot: "Forgot your password?",
    enter: "Sign in",
    home: "Back to home",
    error: "We could not complete the request. Check your details and try again.",
    passwordMismatch: "The passwords do not match. Please check both password fields."
  },
  am: {
    title: "የሳካኒ መለያ",
    intro: "አገልግሎቶቻችንን በነፃ ይመልከቱ። ጥያቄ ለማስገባትና ለመከታተል መለያ ይፍጠሩ።",
    register: "የደንበኛ መለያ ይፍጠሩ",
    name: "ሙሉ ስም",
    phone: "ስልክ ቁጥር (አማራጭ)",
    email: "ኢሜይል",
    password: "የይለፍ ቃል (ቢያንስ 8 ቁምፊዎች)",
    confirmPassword: "የይለፍ ቃል ያረጋግጡ",
    showPassword: "የይለፍ ቃል አሳይ",
    hidePassword: "የይለፍ ቃል ደብቅ",
    create: "መለያ ይፍጠሩ",
    login: "መለያ አለዎት? ይግቡ",
    loginTitle: "ግባ",
    forgot: "የይለፍ ቃልዎን ረሱ?",
    enter: "ግባ",
    home: "ወደ መነሻ ተመለስ",
    error: "ሂደቱ አልተሳካም። መረጃዎን ያረጋግጡና እንደገና ይሞክሩ።",
    passwordMismatch: "የይለፍ ቃሎቹ አይዛመዱም። እባክዎ ሁለቱንም ያረጋግጡ።"
  }
} as const;

export default async function AuthPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const t = copy[locale];
  const { error, next } = await searchParams;
  const isSafeNext = Boolean(next && !next.startsWith("//") && (next.startsWith(`/${locale}/requests/new`) || next === `/${locale}/admin` || next.startsWith(`/${locale}/admin/`)));
  const safeNext = isSafeNext ? next! : `/${locale}/account`;

  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="mx-auto grid min-h-screen max-w-5xl gap-8 px-5 py-10 md:grid-cols-2">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <Link href={`/${locale}`} className="text-sm text-sakani underline">{t.home}</Link>
        <h1 className="mt-6 text-2xl font-bold text-sakani">{t.title}</h1>
        <p className="mt-2 text-slate-600">{t.intro}</p>
        {error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error === "password_mismatch" ? t.passwordMismatch : t.error}</p> : null}
        <h2 className="mt-8 text-lg font-semibold">{t.register}</h2>
        <form action={signUp} className="mt-4 grid gap-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="next" value={safeNext} />
          <label className="grid gap-1 text-sm">{t.name}<input required name="full_name" autoComplete="name" className="rounded-xl border p-3" /></label>
          <label className="grid gap-1 text-sm">{t.phone}<input name="phone" type="tel" autoComplete="tel" className="rounded-xl border p-3" /></label>
          <label className="grid gap-1 text-sm">{t.email}<input required name="email" type="email" autoComplete="email" className="rounded-xl border p-3" /></label>
          <label className="grid gap-1 text-sm">{t.password}<PasswordInput required minLength={8} name="password" autoComplete="new-password" showLabel={t.showPassword} hideLabel={t.hidePassword} /></label>
          <label className="grid gap-1 text-sm">{t.confirmPassword}<PasswordInput required minLength={8} name="confirm_password" autoComplete="new-password" showLabel={t.showPassword} hideLabel={t.hidePassword} /></label>
          <button className="rounded-xl bg-sakani px-5 py-3 font-semibold text-white">{t.create}</button>
        </form>
      </section>
      <section className="rounded-3xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold">{t.loginTitle}</h2>
        <form action={signIn} className="mt-4 grid gap-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="next" value={safeNext} />
          <label className="grid gap-1 text-sm">{t.email}<input required name="email" type="email" autoComplete="email" className="rounded-xl border p-3" /></label>
          <label className="grid gap-1 text-sm">{t.password}<PasswordInput name="password" autoComplete="current-password" showLabel={t.showPassword} hideLabel={t.hidePassword} /></label>
          <button className="rounded-xl border border-sakani px-5 py-3 font-semibold text-sakani">{t.enter}</button>
        </form>
        <Link href={`/${locale}/auth/forgot-password`} className="mt-4 inline-block text-sm text-sakani underline">{t.forgot}</Link>
      </section>
    </main>
  );
}
