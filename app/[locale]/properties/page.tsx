import Link from "next/link";
import { notFound } from "next/navigation";
import { dirOf, isLocale } from "@/i18n/config";
import SakaniLogo from "@/components/SakaniLogo";

const copy = {
  ar: {
    brand: "سكني",
    back: "الرئيسية",
    eyebrow: "دليلك إلى السكن في أديس أبابا",
    title: "اعثر على مكانك المناسب",
    intro: "شقق وفلل للإقامة اليومية أو الشهرية، مع مساعدة سكني في اختيار المكان المناسب.",
    apartments: "الشقق",
    villas: "الفلل",
    daily: "إقامة يومية",
    monthly: "إقامة شهرية",
    filters: "ابحث عن سكنك",
    area: "المنطقة",
    allAreas: "كل المناطق",
    rooms: "عدد الغرف",
    anyRooms: "أي عدد",
    min: "أقل سعر (بير)",
    max: "أعلى سعر (بير)",
    search: "تطبيق البحث",
    emptyTitle: "نعمل على إضافة العقارات",
    emptyText: "ستظهر هنا الشقق والفلل المتاحة مع الصور والأسعار والتفاصيل. تفضل بزيارتنا قريباً.",
    helpTitle: "تحتاج مساعدة في اختيار السكن؟",
    helpText: "أرسل طلبك إلى فريق سكني وسنساعدك في العثور على الخيار المناسب.",
    request: "اطلب المساعدة من سكني",
    note: "الأسعار والتوفر يتم تأكيدهما من فريق سكني قبل الحجز.",
    areas: ["قرجي", "هيا أرات", "هيا هولت", "بوليه", "بياسا", "ميكسيكو", "ساريس", "كازانشيس"]
  },
  en: {
    brand: "Sakani",
    back: "Home",
    eyebrow: "Your guide to accommodation in Addis Ababa",
    title: "Find a place that feels right",
    intro: "Apartments and villas for daily or monthly stays, with Sakani helping you choose.",
    apartments: "Apartments",
    villas: "Villas",
    daily: "Daily stay",
    monthly: "Monthly stay",
    filters: "Find your accommodation",
    area: "Area",
    allAreas: "All areas",
    rooms: "Bedrooms",
    anyRooms: "Any",
    min: "Minimum price (ETB)",
    max: "Maximum price (ETB)",
    search: "Apply filters",
    emptyTitle: "Property listings are coming soon",
    emptyText: "Available apartments and villas will appear here with photos, prices and details. Please check back soon.",
    helpTitle: "Need help finding a place?",
    helpText: "Send a request to the Sakani team and we will help you find a suitable option.",
    request: "Ask Sakani for help",
    note: "Prices and availability are confirmed by the Sakani team before booking.",
    areas: ["Qurji", "Haya Arat", "Haya Hulet", "Bole", "Piassa", "Mexico", "Sarbet", "Kazanchis"]
  },
  am: {
    brand: "ሳካኒ",
    back: "መነሻ",
    eyebrow: "በአዲስ አበባ የመኖሪያ መመሪያዎ",
    title: "ተስማሚ መኖሪያዎን ያግኙ",
    intro: "ለዕለታዊ ወይም ለወርሃዊ ቆይታ አፓርታማዎችና ቪላዎች።",
    apartments: "አፓርታማዎች",
    villas: "ቪላዎች",
    daily: "ዕለታዊ ቆይታ",
    monthly: "ወርሃዊ ቆይታ",
    filters: "መኖሪያ ይፈልጉ",
    area: "አካባቢ",
    allAreas: "ሁሉም አካባቢዎች",
    rooms: "የመኝታ ክፍሎች",
    anyRooms: "ማንኛውም",
    min: "ዝቅተኛ ዋጋ (ብር)",
    max: "ከፍተኛ ዋጋ (ብር)",
    search: "ፍለጋን ተግብር",
    emptyTitle: "የመኖሪያ ዝርዝሮች በቅርቡ ይታያሉ",
    emptyText: "ያሉ አፓርታማዎችና ቪላዎች ከፎቶ፣ ዋጋና ዝርዝር መረጃ ጋር እዚህ ይታያሉ።",
    helpTitle: "መኖሪያ ለማግኘት እገዛ ይፈልጋሉ?",
    helpText: "ለሳካኒ ቡድን ጥያቄ ይላኩ።",
    request: "ከሳካኒ እገዛ ይጠይቁ",
    note: "ዋጋና መኖሩ ከቡድኑ ጋር ይረጋገጣል።",
    areas: ["Qurji", "Haya Arat", "Haya Hulet", "Bole", "Piassa", "Mexico", "Sarbet", "Kazanchis"]
  }
} as const;

export default async function PropertiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];

  return (
    <main dir={dirOf(locale)} className="min-h-screen bg-[#f3f0e9] text-[#252a28]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link href={`/${locale}`} aria-label={t.back} className="rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a45b]"><SakaniLogo locale={locale} light /></Link>
        <Link href={`/${locale}`} className="rounded-full border border-[#c6a45b]/60 px-4 py-2 text-sm font-semibold text-[#202725] hover:bg-white">{t.back}</Link>
      </header>

      <section className="bg-[#202725] text-white">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
          <p className="text-sm font-bold tracking-widest text-[#d6b66f]">{t.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#e0e3e1]">{t.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full bg-[#c6a45b] px-5 py-2.5 text-sm font-bold text-[#202725]">{t.apartments}</span>
            <span className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold">{t.villas}</span>
            <span className="rounded-full border border-white/30 px-5 py-2.5 text-sm">{t.daily}</span>
            <span className="rounded-full border border-white/30 px-5 py-2.5 text-sm">{t.monthly}</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <div className="rounded-3xl border border-[#e2ded5] bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 text-xl font-bold text-[#202725]">{t.filters}</h2>
          <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <label className="grid gap-2 text-sm font-semibold">{t.area}
              <select name="area" className="min-w-0 rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 font-normal">
                <option value="">{t.allAreas}</option>
                {t.areas.map((area) => <option key={area}>{area}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.rooms}
              <select name="rooms" className="rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 font-normal">
                <option value="">{t.anyRooms}</option>
                {[2,3,4,5,6,7].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.min}
              <input name="min" type="number" min="0" inputMode="numeric" placeholder="70,000" className="min-w-0 rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.max}
              <input name="max" type="number" min="0" inputMode="numeric" placeholder="80,000" className="min-w-0 rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 font-normal" />
            </label>
            <button type="submit" className="self-end rounded-xl bg-[#c6a45b] px-5 py-3 font-bold text-[#202725] transition hover:bg-[#dfc27f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a47f37]">{t.search}</button>
          </form>
          <p className="mt-4 text-xs leading-6 text-[#777d78]">{t.note}</p>
        </div>

        <div className="my-10 rounded-3xl border border-dashed border-[#c9c1b1] bg-[#eeece6] px-5 py-14 text-center sm:py-20">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#202725] text-3xl text-[#d6b66f]">⌂</div>
          <h2 className="mt-5 text-2xl font-bold text-[#202725]">{t.emptyTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl leading-8 text-[#68716e]">{t.emptyText}</p>
        </div>

        <div className="rounded-3xl bg-[#303a36] p-7 text-white sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-9">
          <div>
            <h2 className="text-2xl font-bold text-[#e4c77f]">{t.helpTitle}</h2>
            <p className="mt-3 leading-7 text-[#e3e6e4]">{t.helpText}</p>
          </div>
          <Link href={`/${locale}/requests/new?service=realEstate`} className="mt-6 inline-flex shrink-0 rounded-full bg-[#c6a45b] px-6 py-3 font-bold text-[#202725] hover:bg-[#dfc27f] sm:mt-0">{t.request}</Link>
        </div>
      </section>
    </main>
  );
}
