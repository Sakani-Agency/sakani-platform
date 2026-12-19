import Link from "next/link";
import { notFound } from "next/navigation";
import { dirOf, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  return (
    <main dir={dirOf(locale)} className="mx-auto max-w-5xl p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-sakani">{t.brand}</h1>
        <nav aria-label="Language" className="flex gap-3 text-sm">
          {locales.map((l) => (
            <Link key={l} href={`/${l}`} lang={l} className={l === locale ? "font-bold underline" : ""}>
              {l.toUpperCase()}
            </Link>
          ))}
        </nav>
      </header>
      <p className="mt-10 text-3xl font-semibold">{t.tagline}</p>
      <Link href={`/${locale}/auth`} className="mt-6 inline-flex rounded-xl bg-sakani px-5 py-3 font-semibold text-white">
        {locale === "ar" ? "تسجيل الدخول / إنشاء حساب" : locale === "en" ? "Sign in / Create account" : "ግባ / መለያ ፍጠር"}
      </Link>
      <Link href={`/${locale}/requests/new`} className="mt-4 inline-flex rounded-xl border border-sakani px-5 py-3 font-semibold text-sakani">
        {locale === "ar" ? "إرسال طلب خدمة" : locale === "en" ? "Submit a service request" : "የአገልግሎት ጥያቄ ይላኩ"}
      </Link>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(t.services).map(([key, label]) => (
          <li key={key}>
            <Link
              href={`/${locale}/requests/new?service=${encodeURIComponent(key)}`}
              className="block rounded-2xl bg-white p-5 shadow transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sakani"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
