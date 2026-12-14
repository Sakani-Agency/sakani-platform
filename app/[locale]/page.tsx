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
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(t.services).map(([key, label]) => (
          <li key={key} className="rounded-2xl bg-white p-5 shadow">{label}</li>
        ))}
      </ul>
    </main>
  );
}
