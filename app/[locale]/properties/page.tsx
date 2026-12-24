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
    propertyType: "نوع السكن",
    stayType: "مدة الإقامة",
    days: "عدد الأيام",
    allTypes: "الكل",
    minUsd: "أقل سعر (دولار)",
    maxUsd: "أعلى سعر (دولار)",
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
    propertyType: "Property type",
    stayType: "Stay length",
    days: "Number of days",
    allTypes: "All types",
    minUsd: "Minimum price (USD)",
    maxUsd: "Maximum price (USD)",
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
    propertyType: "የመኖሪያ አይነት",
    stayType: "የቆይታ ጊዜ",
    days: "የቀናት ብዛት",
    allTypes: "ሁሉም",
    minUsd: "ዝቅተኛ ዋጋ (ዶላር)",
    maxUsd: "ከፍተኛ ዋጋ (ዶላር)",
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
    <main dir={dirOf(locale)} className="min-h-screen bg-[#f5f2eb] text-[#252a28]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href={`/${locale}`} aria-label={t.back} className="rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a45b]"><SakaniLogo locale={locale} light /></Link>
        <Link href={`/${locale}`} className="rounded-full border border-[#c6a45b]/60 px-4 py-2 text-sm font-semibold text-[#202725] hover:bg-white">{t.back}</Link>
      </header>

      <section className="relative overflow-hidden bg-[#202725] text-white"><div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full border border-[#c6a45b]/20" /><div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-16 h-56 w-56 rounded-full border border-[#c6a45b]/20" />
        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#c6a45b]/35 bg-white/5 px-4 py-2 text-xs font-bold tracking-wide text-[#e2c77f]"><span className="h-1.5 w-1.5 rounded-full bg-[#d6b66f]" />{t.eyebrow}</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.25] tracking-tight sm:text-6xl">{t.title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-[#d7ddda] sm:text-lg">{t.intro}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <span className="rounded-full bg-[#c6a45b] px-5 py-2.5 text-sm font-bold text-[#202725]">{t.apartments}</span>
            <span className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold">{t.villas}</span>
            <span className="rounded-full border border-white/30 px-5 py-2.5 text-sm">{t.daily}</span>
            <span className="rounded-full border border-white/30 px-5 py-2.5 text-sm">{t.monthly}</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="rounded-[28px] border border-[#e7e1d6] bg-white p-5 shadow-[0_18px_55px_-38px_rgba(32,39,37,0.35)] sm:p-8">
          <div className="mb-6 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3efe5] text-lg text-[#9b7938]">⌕</span><div><h2 className="text-xl font-bold text-[#202725]">{t.filters}</h2><p className="mt-1 text-xs text-[#858a85]">{t.note}</p></div></div>
          <form method="get" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-2 text-sm font-semibold">{t.propertyType}
              <select name="type" className="rounded-xl border border-[#e5e0d6] bg-[#faf9f6] p-3.5 font-normal">
                <option value="">{t.allTypes}</option><option value="apartment">{t.apartments}</option><option value="villa">{t.villas}</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.stayType}
              <select name="stay" className="rounded-xl border border-[#e5e0d6] bg-[#faf9f6] p-3.5 font-normal">
                <option value="daily">{t.daily}</option><option value="monthly">{t.monthly}</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.area}
              <select name="area" className="min-w-0 rounded-xl border border-[#e5e0d6] bg-[#faf9f6] p-3.5 font-normal outline-none transition focus:border-[#c6a45b] focus:ring-2 focus:ring-[#c6a45b]/20">
                <option value="">{t.allAreas}</option>
                {t.areas.map((area) => <option key={area}>{area}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.rooms}
              <select name="rooms" className="rounded-xl border border-[#e5e0d6] bg-[#faf9f6] p-3.5 font-normal outline-none transition focus:border-[#c6a45b] focus:ring-2 focus:ring-[#c6a45b]/20">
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
            <label className="grid gap-2 text-sm font-semibold">{t.minUsd}
              <input name="minUsd" type="number" min="0" inputMode="decimal" placeholder="250" className="min-w-0 rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.maxUsd}
              <input name="maxUsd" type="number" min="0" inputMode="decimal" placeholder="500" className="min-w-0 rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">{t.days}
              <input name="days" type="number" min="1" inputMode="numeric" placeholder="7" className="min-w-0 rounded-xl border border-[#ddd8ce] bg-[#faf9f6] p-3 font-normal" />
            </label>
            <button type="submit" className="self-end rounded-xl bg-[#c6a45b] px-5 py-3.5 font-bold text-[#202725] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#dfc27f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a47f37]">{t.search}</button>
          </form>
          
        </div>

        <section className="my-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#9b7938]">{locale === "ar" ? "نماذج للعرض فقط" : locale === "en" ? "SAMPLE LISTINGS" : "የማሳያ ዝርዝሮች"}</p>
              <h2 className="mt-2 text-2xl font-bold text-[#202725]">{locale === "ar" ? "تعرّف على شكل عروض السكن" : locale === "en" ? "Explore sample accommodation cards" : "የማሳያ መኖሪያዎችን ይመልከቱ"}</h2>
            </div>
            <span className="rounded-full border border-[#c6a45b]/50 bg-[#fbf6e9] px-3 py-2 text-xs font-bold text-[#80652f]">{locale === "ar" ? "بيانات وهمية — ليست متاحة للحجز" : locale === "en" ? "DEMO DATA — NOT BOOKABLE" : "የሙከራ መረጃ — ለቦታ ማስያዝ አይደለም"}</span>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              { id: "demo-01", title: locale === "ar" ? "شقة عصرية بإضاءة واسعة" : locale === "en" ? "Bright modern apartment" : "ዘመናዊ ብሩህ አፓርታማ", area: locale === "ar" ? "بوليه" : "Bole", rooms: 2, price: "75,000", usd: "520", stay: locale === "ar" ? "شهرياً" : locale === "en" ? "per month" : "በወር", style: "from-[#c8b99a] via-[#e8dfcd] to-[#a5b0a2]" },
              { id: "demo-02", title: locale === "ar" ? "فيلا عائلية بحديقة" : locale === "en" ? "Family villa with garden" : "የቤተሰብ ቪላ ከአትክልት ጋር", area: locale === "ar" ? "قرجي" : "Qurji", rooms: 4, price: "180,000", usd: "1,250", stay: locale === "ar" ? "شهرياً" : locale === "en" ? "per month" : "በወር", style: "from-[#a8b5a5] via-[#e6dfca] to-[#b9a27b]" },
              { id: "demo-03", title: locale === "ar" ? "شقة مريحة للإقامة القصيرة" : locale === "en" ? "Comfortable short-stay apartment" : "ለአጭር ቆይታ ምቹ አፓርታማ", area: locale === "ar" ? "هيا أرات" : "Haya Arat", rooms: 2, price: "3,500", usd: "25", stay: locale === "ar" ? "يومياً" : locale === "en" ? "per day" : "በቀን", style: "from-[#b8aa91] via-[#e9e2d4] to-[#8d9c91]" }
            ].map((property) => (
              <article key={property.id} className="overflow-hidden rounded-[24px] border border-[#e7e1d6] bg-white shadow-[0_12px_35px_-25px_rgba(32,39,37,0.35)]">
                <div className={`relative flex h-48 items-end overflow-hidden bg-gradient-to-br ${property.style} p-5`}>
                  <div aria-hidden="true" className="absolute inset-x-7 bottom-0 h-32 rounded-t-[70px] border-x-8 border-t-8 border-white/50 bg-[#f7f1e5]/50" />
                  <div aria-hidden="true" className="absolute bottom-0 left-1/2 h-24 w-20 -translate-x-1/2 rounded-t-xl border-x-4 border-t-4 border-white/60 bg-[#647568]/40" />
                  <span className="relative rounded-full bg-[#202725]/85 px-3 py-1.5 text-xs font-bold text-white">{locale === "ar" ? "عرض تجريبي" : locale === "en" ? "Demo listing" : "የሙከራ ማሳያ"}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="font-bold text-[#202725]">{property.title}</h3><p className="mt-1 text-sm text-[#737b75]">{property.area} · {property.rooms} {locale === "ar" ? "غرف" : locale === "en" ? "bedrooms" : "መኝታ ክፍሎች"}</p></div>
                    <span className="shrink-0 rounded-full bg-[#f4f0e7] px-2.5 py-1 text-xs font-semibold text-[#796237]">{property.stay}</span>
                  </div>
                  <div className="mt-5 flex items-end justify-between border-t border-[#eee9df] pt-4">
                    <div><p className="text-xs text-[#858a85]">{locale === "ar" ? "سعر توضيحي" : locale === "en" ? "Illustrative price" : "የምሳሌ ዋጋ"}</p><p className="mt-1 text-lg font-bold text-[#202725]">{property.price} <span className="text-xs font-medium">ETB</span></p><p className="text-xs text-[#858a85]">≈ {property.usd} USD</p></div>
                    <Link href={`/${locale}/requests/new?service=realEstate&sample=${property.id}`} className="rounded-full bg-[#202725] px-4 py-2.5 text-xs font-bold text-[#e8d8b1] hover:bg-[#3d5147]">{locale === "ar" ? "استفسر" : locale === "en" ? "Enquire" : "ይጠይቁ"}</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs leading-6 text-[#777e78]">{locale === "ar" ? "هذه الأسماء والمناطق والأسعار والصور التوضيحية مولّدة لأغراض تجربة التصميم فقط، ولا تمثل عقارات حقيقية أو أسعار سوق أو توفراً فعلياً." : locale === "en" ? "Names, areas, prices and illustrative visuals are fictional and provided only to preview the design. They do not represent real properties, market prices or actual availability." : "ስሞች፣ አካባቢዎች፣ ዋጋዎችና ምስሎች የዲዛይን ሙከራ ብቻ ናቸው። እውነተኛ ንብረትን ወይም ዋጋን አይወክሉም።"}</p>
        </section>

        <div className="relative overflow-hidden rounded-[28px] bg-[#303a36] p-7 text-white shadow-[0_20px_55px_-35px_rgba(32,39,37,0.65)] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-10"><div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border border-[#c6a45b]/20" />
          <div>
            <h2 className="text-2xl font-bold text-[#e4c77f]">{t.helpTitle}</h2>
            <p className="mt-3 leading-7 text-[#e3e6e4]">{t.helpText}</p>
          </div>
          <Link href={`/${locale}/requests/new?service=realEstate`} className="relative mt-6 inline-flex shrink-0 rounded-full bg-[#c6a45b] px-6 py-3 font-bold text-[#202725] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#dfc27f] sm:mt-0">{t.request}</Link>
        </div>
      </section>
    </main>
  );
}
