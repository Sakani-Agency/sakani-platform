
import "../globals.css";
import { notFound } from "next/navigation";
import { dirOf, isLocale, locales } from "@/i18n/config";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={dirOf(locale)}>
      <body className="min-h-screen bg-sakani-sand/40 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
