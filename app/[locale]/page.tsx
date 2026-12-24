import Link from "next/link";
import { notFound } from "next/navigation";
import { dirOf, isLocale, locales } from "@/i18n/config";

const copy = {
  ar: {
    brand: "وكالة سكني",
    tagline: "سكني.. مأواك ودليلك وحلقة وصلك في أديس أبابا",
    intro: "كل ما يحتاجه الزائر من سكن وخدمات ومساعدة، في مكان واحد.",
    explore: "اكتشف خدماتنا",
    contact: "اطلب خدمة من سكني",
    servicesTitle: "خدمات سكني",
    servicesIntro: "نرافقك في تفاصيل إقامتك وتنقلك وإنجاز احتياجاتك.",
    aboutTitle: "أكثر من مجرد سكن",
    aboutText: "سكني هي مأواك وترجمانك ودليلك، وحلقة وصلك بهذا الشعب الجميل. نعمل على تسهيل إقامتك في أديس ومساعدتك في الوصول إلى الخدمات التي تحتاجها.",
    whyTitle: "معك خطوة بخطوة",
    whyText: "من البحث عن السكن إلى المساعدة في الإجراءات والخدمات اليومية، نحرص على أن تجد من يرشدك ويساعدك.",
    footer: "سكني.. تسهّل لكم العيش في أديس.",
    social: "تابع سكني",
    languages: "اللغة",
    services: [
      ["realEstate", "الشقق والفلل", "خيارات سكن يومية وشهرية تساعدك على إيجاد المكان المناسب.", "⌂"],
      ["currency", "صرف العملات", "خدمات تحويل ومتابعة أسعار الجنيه السوداني والبير الإثيوبي.", "⇄"],
      ["travel", "تذاكر السفر", "مساعدة في ترتيبات السفر وحجز التذاكر.", "✈"],
      ["shipping", "الشحن", "خدمات شحن ومتابعة بين أديس أبابا وبورتسودان.", "▣"],
      ["universities", "التقديم الجامعي", "مساعدة في التقديم للجامعات ومتابعة إجراءات الدراسة.", "▤"],
      ["visas", "التأشيرات والمساعدة الإجرائية", "إرشاد ومساعدة في إجراءات التأشيرات والخدمات ذات الصلة.", "◎"],
      ["visitUmrah", "الزيارة والعمرة", "المساعدة في ترتيبات الزيارة ورحلات العمرة.", "✧"]
    ]
  },
  en: {
    brand: "Sakani Agency",
    tagline: "Your home, guide and connection in Addis Ababa",
    intro: "Accommodation, essential services and local assistance for your stay — all in one place.",
    explore: "Explore services",
    contact: "Request a service",
    servicesTitle: "Sakani services",
    servicesIntro: "Support for your stay, travel and everyday needs.",
    aboutTitle: "More than accommodation",
    aboutText: "Sakani is your home, guide and bridge to the local community. We help make life in Addis easier and connect you with the services you need.",
    whyTitle: "Here to help, step by step",
    whyText: "From finding accommodation to navigating procedures and everyday services, our goal is to make your experience easier.",
    footer: "Sakani — making life in Addis easier.",
    social: "Follow Sakani",
    languages: "Language",
    services: [
      ["realEstate", "Apartments and villas", "Daily and monthly accommodation options to help you find the right place.", "⌂"],
      ["currency", "Currency exchange", "Support with Sudanese pound and Ethiopian birr exchange.", "⇄"],
      ["travel", "Travel tickets", "Assistance with travel arrangements and flight tickets.", "✈"],
      ["shipping", "Shipping", "Shipping support and tracking between Addis Ababa and Port Sudan.", "▣"],
      ["universities", "University applications", "Guidance with university applications and study procedures.", "▤"],
      ["visas", "Visas and procedural assistance", "Guidance with visa processes and related services.", "◎"],
      ["visitUmrah", "Visits and Umrah", "Assistance with visit arrangements and Umrah trips.", "✧"]
    ]
  },
  am: {
    brand: "ሳካኒ ኤጀንሲ",
    tagline: "በአዲስ አበባ መኖሪያዎ፣ መመሪያዎ እና ግንኙነትዎ",
    intro: "ለቆይታዎ የሚያስፈልጉ መኖሪያ፣ አገልግሎቶችና እገዛ — በአንድ ቦታ።",
    explore: "አገልግሎቶቻችንን ይመልከቱ",
    contact: "አገልግሎት ይጠይቁ",
    servicesTitle: "የሳካኒ አገልግሎቶች",
    servicesIntro: "በቆይታዎ፣ በጉዞዎ እና በዕለታዊ ፍላጎቶችዎ እንረዳዎታለን።",
    aboutTitle: "ከመኖሪያ በላይ",
    aboutText: "ሳካኒ መኖሪያዎ፣ መመሪያዎ እና ከአካባቢው ማህበረሰብ ጋር የሚያገናኝዎ ድልድይ ነው። በአዲስ አበባ ኑሮዎን ለማቅለል እንረዳለን።",
    whyTitle: "በየደረጃው ከጎንዎ",
    whyText: "መኖሪያ ከማግኘት እስከ ሂደቶችና ዕለታዊ አገልግሎቶች ድረስ እንመራዎታለን።",
    footer: "ሳካኒ — በአዲስ አበባ ኑሮዎን ያቀላል።",
    social: "ሳካኒን ይከተሉ",
    languages: "ቋንቋ",
    services: [
      ["realEstate", "አፓርታማዎች እና ቪላዎች", "ዕለታዊና ወርሃዊ የመኖሪያ አማራጮች።", "⌂"],
      ["currency", "የገንዘብ ልውውጥ", "የሱዳን ፓውንድና የኢትዮጵያ ብር ልውውጥ እገዛ።", "⇄"],
      ["travel", "የጉዞ ትኬቶች", "የጉዞ ዝግጅትና የበረራ ትኬት እገዛ።", "✈"],
      ["shipping", "ጭነት", "በአዲስ አበባና በፖርት ሱዳን መካከል የጭነት አገልግሎት።", "▣"],
      ["universities", "የዩኒቨርሲቲ ማመልከቻ", "ለዩኒቨርሲቲ ማመልከቻና የትምህርት ሂደቶች እገዛ።", "▤"],
      ["visas", "ቪዛዎች እና የሂደት እገዛ", "በቪዛ ሂደቶችና ተያያዥ አገልግሎቶች መመሪያ።", "◎"],
      ["visitUmrah", "ጉብኝት እና ዑምራ", "የጉብኝትና የዑምራ ጉዞ ዝግጅት እገዛ።", "✧"]
    ]
  }
} as const;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];

  return (
    <main dir={dirOf(locale)} className="min-h-screen bg-[#f3f0e9] text-[#252a28]">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <Link href={`/${locale}`} className="text-xl font-extrabold tracking-wide text-[#202725]">{t.brand}</Link>
        <nav aria-label={t.languages} className="flex items-center gap-3 text-xs font-semibold text-[#626965] sm:gap-5 sm:text-sm">
          {locales.map((l) => (
            <Link key={l} href={`/${l}`} lang={l} className={l === locale ? "text-[#a47f37] underline underline-offset-4" : "hover:text-[#a47f37]"}>
              {l.toUpperCase()}
            </Link>
          ))}
          <Link href={`/${locale}/auth`} className="hidden rounded-full border border-[#c6a45b] px-4 py-2 text-[#202725] sm:inline-flex">
            {locale === "ar" ? "حسابي" : locale === "en" ? "My account" : "መለያዬ"}
          </Link>
        </nav>
      </header>

      <section className="relative overflow-hidden bg-[#202725] text-white">
        <div className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full border border-[#c6a45b]/20" />
        <div className="pointer-events-none absolute -left-10 -top-16 h-52 w-52 rounded-full border border-[#c6a45b]/20" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-[1.2fr_0.8fr] md:py-28">
          <div className="relative">
            <p className="mb-5 text-sm font-semibold tracking-[0.18em] text-[#d6b66f]">{t.brand}</p>
            <h1 className="max-w-3xl text-4xl font-bold leading-[1.5] sm:text-5xl md:text-6xl">{t.tagline}</h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[#e0e3e1] sm:text-lg">{t.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#services" className="rounded-full bg-[#c6a45b] px-7 py-3 font-bold text-[#202725] transition hover:bg-[#dfc27f]">{t.explore}</a>
              <Link href={`/${locale}/requests/new`} className="rounded-full border border-white/40 px-7 py-3 font-semibold text-white transition hover:border-[#d6b66f] hover:text-[#e4c77f]">{t.contact}</Link>
            </div>
          </div>
          <div className="relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-full border border-[#c6a45b]/50 bg-gradient-to-br from-[#39413d] to-[#202725] p-8 shadow-2xl shadow-black/30">
            <div className="absolute inset-5 rounded-full border border-[#c6a45b]/25" />
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#d6b66f]/60 text-5xl text-[#d6b66f]">⌂</div>
              <p className="text-3xl font-bold text-[#e4c77f]">{locale === "ar" ? "سكني" : "SAKANI"}</p>
              <p className="mt-2 text-sm tracking-widest text-[#e0e3e1]">YOUR HOME & GUIDE</p>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-16 sm:py-20">
        <div className="mb-9 max-w-2xl">
          <p className="text-sm font-bold tracking-widest text-[#a47f37]">{t.brand}</p>
          <h2 className="mt-2 text-3xl font-bold text-[#202725] sm:text-4xl">{t.servicesTitle}</h2>
          <p className="mt-3 leading-7 text-[#68716e]">{t.servicesIntro}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.services.map(([key, title, description, icon]) => (
            <Link key={key} href={key === "realEstate" ? `/${locale}/properties` : `/${locale}/requests/new?service=${encodeURIComponent(key)}`} className="group rounded-2xl border border-[#e2e2de] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#c6a45b] hover:shadow-lg">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#eeece6] text-2xl text-[#9a7839]">{icon}</div>
              <h3 className="text-lg font-bold text-[#252f2b] group-hover:text-[#9a7839]">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#68716e]">{description}</p>
              <span className="mt-5 inline-flex text-sm font-bold text-[#9a7839]">{locale === "ar" ? "اطلب الخدمة ←" : locale === "en" ? "Request service →" : "አገልግሎት ይጠይቁ →"}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-[#e2e2de] bg-[#e9e7e1]">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-2 md:py-20">
          <div>
            <p className="text-sm font-bold tracking-widest text-[#a47f37]">{t.brand}</p>
            <h2 className="mt-3 text-3xl font-bold leading-relaxed text-[#202725]">{t.aboutTitle}</h2>
            <p className="mt-4 leading-8 text-[#626965]">{t.aboutText}</p>
          </div>
          <div className="rounded-3xl bg-[#303a36] p-8 text-white shadow-xl">
            <div className="mb-5 text-3xl text-[#d6b66f]">✧</div>
            <h3 className="text-2xl font-bold text-[#e4c77f]">{t.whyTitle}</h3>
            <p className="mt-4 leading-8 text-[#e3e6e4]">{t.whyText}</p>
            <Link href={`/${locale}/requests/new`} className="mt-7 inline-flex rounded-full bg-[#c6a45b] px-6 py-3 font-bold text-[#202725] hover:bg-[#dfc27f]">{t.contact}</Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#202725] text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-9 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xl font-bold text-[#e4c77f]">{t.brand}</p>
            <p className="mt-2 text-sm text-[#d5d9d7]">{t.footer}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="text-[#d6b66f]">{t.social}:</span>
            <a href="https://www.facebook.com/profile.php?id=61578905237392" target="_blank" rel="noreferrer" className="hover:text-[#e4c77f]">Facebook</a>
            <a href="https://www.tiktok.com/@sakani.17" target="_blank" rel="noreferrer" className="hover:text-[#e4c77f]">TikTok</a>
            <Link href={`/${locale}/auth`} className="hover:text-[#e4c77f]">{locale === "ar" ? "حساب العميل" : locale === "en" ? "Customer account" : "የደንበኛ መለያ"}</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
