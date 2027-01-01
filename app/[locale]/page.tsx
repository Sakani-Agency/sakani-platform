import Link from "next/link";
import { notFound } from "next/navigation";
import { dirOf, isLocale, locales } from "@/i18n/config";
import SakaniLogo from "@/components/SakaniLogo";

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
      ["realEstate", "الشقق والفلل", "خيارات سكن يومية وشهرية تساعدك على إيجاد المكان المناسب.", "⌂", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85"],
      ["currency", "صرف العملات", "خدمات تحويل ومتابعة أسعار الجنيه السوداني والبير الإثيوبي.", "⇄", "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1000&q=85"],
      ["travel", "تذاكر الطيران", "حجز تذاكر الطيران ومساعدتك في اختيار الرحلة والوجهة المناسبة.", "✈", "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=85"],
      ["shipping", "الشحن", "خدمات شحن ومتابعة بين أديس أبابا وبورتسودان.", "▣", "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=85"],
      ["universities", "التقديم الجامعي", "مساعدة في التقديم للجامعات ومتابعة إجراءات الدراسة.", "▤", "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=85"],
      ["visas", "التأشيرات والمساعدة الإجرائية", "مساعدتك في تجهيز طلب التأشيرة ومراجعة المستندات ومتابعة خطوات التقديم.", "🛂", "https://images.unsplash.com/photo-1655722725332-9925c96dd627?auto=format&fit=crop&fm=jpg&q=85&w=1200"],
      ["visitUmrah", "الزيارة والعمرة", "المساعدة في ترتيبات الزيارة ورحلات العمرة.", "✧", "https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=1000&q=85"]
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
      ["realEstate", "Apartments and villas", "Daily and monthly accommodation options to help you find the right place.", "⌂", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85"],
      ["currency", "Currency exchange", "Support with Sudanese pound and Ethiopian birr exchange.", "⇄", "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1000&q=85"],
      ["travel", "Flight tickets", "Flight booking support to help you choose the right route and destination.", "✈", "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=85"],
      ["shipping", "Shipping", "Shipping support and tracking between Addis Ababa and Port Sudan.", "▣", "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=85"],
      ["universities", "University applications", "Guidance with university applications and study procedures.", "▤", "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=85"],
      ["visas", "Visa applications", "Help preparing visa applications, checking documents and understanding the application steps.", "🛂", "https://images.unsplash.com/photo-1655722725332-9925c96dd627?auto=format&fit=crop&fm=jpg&q=85&w=1200"],
      ["visitUmrah", "Visits and Umrah", "Assistance with visit arrangements and Umrah trips.", "✧", "https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=1000&q=85"]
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
      ["realEstate", "አፓርታማዎች እና ቪላዎች", "ዕለታዊና ወርሃዊ የመኖሪያ አማራጮች።", "⌂", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85"],
      ["currency", "የገንዘብ ልውውጥ", "የሱዳን ፓውንድና የኢትዮጵያ ብር ልውውጥ እገዛ።", "⇄", "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1000&q=85"],
      ["travel", "የጉዞ ትኬቶች", "የጉዞ ዝግጅትና የበረራ ትኬት እገዛ።", "✈", "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=85"],
      ["shipping", "ጭነት", "በአዲስ አበባና በፖርት ሱዳን መካከል የጭነት አገልግሎት።", "▣", "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=85"],
      ["universities", "የዩኒቨርሲቲ ማመልከቻ", "ለዩኒቨርሲቲ ማመልከቻና የትምህርት ሂደቶች እገዛ።", "▤", "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=85"],
      ["visas", "ቪዛዎች እና የሂደት እገዛ", "የቪዛ ማመልከቻ ሰነዶችን ማዘጋጀትና የማመልከቻ ደረጃዎችን መከታተል እገዛ።", "🛂", "https://images.unsplash.com/photo-1655722725332-9925c96dd627?auto=format&fit=crop&fm=jpg&q=85&w=1200"],
      ["visitUmrah", "ጉብኝት እና ዑምራ", "የጉብኝትና የዑምራ ጉዞ ዝግጅት እገዛ።", "✧", "https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=1000&q=85"]
    ]
  }
} as const;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];

  return (
    <main dir={dirOf(locale)} className="min-h-screen bg-[#f3f0e9] text-[#252a28]">
      <header className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-4">
        <div aria-hidden="true" />
        <Link href={`/${locale}`} aria-label={t.brand} className="justify-self-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c6a45b]"><svg viewBox="0 0 300 180" role="img" aria-label="شعار وكالة سكني" className="h-14 w-auto sm:h-16"><path d="M42 91V75Q42 66 50 58L112 8Q138 -8 164 8L205 39" fill="none" stroke="#ff9418" strokeWidth="16" strokeLinecap="square" strokeLinejoin="round"/><path d="M232 63L248 78V91" fill="none" stroke="#ff9418" strokeWidth="16" strokeLinecap="square"/><path d="M42 150V158Q42 166 52 166H238Q248 166 248 156V150" fill="none" stroke="#ff9418" strokeWidth="16" strokeLinecap="square"/><path d="M128 68L154 94L218 30" fill="none" stroke="#35bfc0" strokeWidth="16" strokeLinecap="square"/><text x="145" y="137" textAnchor="middle" fontSize="53" fontWeight="800" fill="#38383a" direction="rtl">سكني</text></svg></Link>
        <nav aria-label={t.languages} className="flex items-center justify-self-end gap-2 text-[11px] font-semibold text-[#626965] sm:gap-4 sm:text-sm">
          {locales.map((l) => (
            <Link key={l} href={`/${l}`} lang={l} className={l === locale ? "text-[#a47f37] underline underline-offset-4" : "hover:text-[#a47f37]"}>
              {l.toUpperCase()}
            </Link>
          ))}
          <Link href={`/${locale}/auth`} className="hidden rounded-full border border-[#c6a45b] px-4 py-2 text-[#202725] sm:inline-flex">
            {locale === "ar" ? "حسابي" : locale === "en" ? "My account" : "መለያዬ"}
          </Link>
  
          <a href={`/${locale}/admin`} aria-label={locale === "ar" ? "فتح لوحة الإدارة" : locale === "en" ? "Open admin dashboard" : "የአስተዳደር ፓነልን ክፈት"} className="relative z-20 inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-[#202725] px-4 py-2 text-xs font-bold text-white pointer-events-auto touch-manipulation transition hover:bg-[#3d5147] sm:px-5 sm:text-sm">
            {locale === "ar" ? "الإدارة" : locale === "en" ? "Admin" : "አስተዳደር"}
          </a>      </nav>
      </header>

      <section className="relative overflow-hidden bg-[#202725] text-white">
        <div className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full border border-[#c6a45b]/20" />
        <div className="pointer-events-none absolute -left-10 -top-16 h-52 w-52 rounded-full border border-[#c6a45b]/20" />
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-5 py-12 text-center sm:py-16 md:py-20">
          <div className="relative">
            <p className="mb-5 inline-flex items-center gap-3 text-sm font-semibold tracking-[0.12em] text-[#d6b66f]"><span className="h-px w-8 bg-[#d6b66f]" />{t.brand}<span className="h-px w-8 bg-[#d6b66f]" /></p>
            <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-[1.5] sm:text-5xl md:text-6xl">{t.tagline}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#e0e3e1] sm:text-lg">{t.intro}</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <a href="#services" className="rounded-full bg-[#c6a45b] px-7 py-3 font-bold text-[#202725] transition hover:bg-[#dfc27f]">{t.explore}</a>
              <Link href={`/${locale}/requests/new`} className="rounded-full border border-white/40 px-7 py-3 font-semibold text-white transition hover:border-[#d6b66f] hover:text-[#e4c77f]">{t.contact}</Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-3xl">
            <div className="absolute -inset-4 rounded-[2.5rem] border border-[#c6a45b]/20" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#39443e] via-[#29332f] to-[#171e1b] p-5 shadow-2xl shadow-black/30 sm:p-7">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-[#d6b66f]/20" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-[#d6b66f]/15" />
              <div className="relative flex items-center justify-between gap-3">
                <span className="text-xs font-semibold tracking-[0.18em] text-[#d6b66f]">ADDIS ABABA · ETHIOPIA</span>
                <span className="rounded-full border border-[#d6b66f]/30 px-3 py-1 text-[10px] text-[#e8d8b1]">SAKANI</span>
              </div>
              <div className="relative mt-5 flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#d6b66f]/25 bg-gradient-to-br from-[#66766b] via-[#39483f] to-[#1c2924] sm:min-h-[340px]">
                <div className="absolute h-56 w-56 rounded-full border border-[#d6b66f]/20 sm:h-72 sm:w-72" />
                <div className="absolute h-44 w-44 rounded-full border border-[#d6b66f]/15 sm:h-60 sm:w-60" />
                <div className="relative flex w-full items-center justify-center px-4 py-8"><svg viewBox="0 0 420 300" role="img" aria-label="شعار وكالة سكني" className="h-auto w-full max-w-[430px]"><path d="M62 154V124Q62 110 73 99L171 15Q210 -13 249 15L300 60" fill="none" stroke="#ff9418" strokeWidth="27" strokeLinecap="square" strokeLinejoin="round"/><path d="M342 108L357 125V154" fill="none" stroke="#ff9418" strokeWidth="27" strokeLinecap="square"/><path d="M62 255V270Q62 283 78 283H342Q357 283 357 267V255" fill="none" stroke="#ff9418" strokeWidth="27" strokeLinecap="square"/><path d="M193 117L236 160L328 67" fill="none" stroke="#35bfc0" strokeWidth="27" strokeLinecap="square" strokeLinejoin="miter"/><text x="210" y="222" textAnchor="middle" fontSize="82" fontWeight="800" fill="#38383a" direction="rtl">سكني</text></svg></div>
              </div>
              <div className="relative mt-4 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                <div><p className="text-sm font-bold text-white">{locale === "ar" ? "مرحباً بك في أديس أبابا" : locale === "en" ? "Welcome to Addis Ababa" : "ወደ አዲስ አበባ እንኳን በደህና መጡ"}</p><p className="mt-1 text-xs text-[#c5cec8]">{locale === "ar" ? "نرافقك لتجد ما تحتاجه" : locale === "en" ? "Here to help you feel at home" : "እንደ ቤትዎ እንዲሰማዎ እንረዳዎታለን"}</p></div>
                <div className="shrink-0"><SakaniLogo locale={locale} compact /></div>
              </div>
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
          {t.services.map(([key, title, description, icon, image]) => (
            <Link key={key} href={key === "realEstate" ? `/${locale}/properties` : `/${locale}/services/${key}`} className="group relative overflow-hidden rounded-[28px] border border-[#e2ded5] bg-white p-6 shadow-[0_12px_35px_-25px_rgba(32,39,37,.32)] transition duration-300 hover:-translate-y-1.5 hover:border-[#c6a45b]/70 hover:shadow-[0_24px_55px_-28px_rgba(32,39,37,.35)]">
              <div className="relative -mx-6 -mt-6 mb-6 h-52 overflow-hidden bg-[#e8e3d8]">
                <img src={image} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#202725]/65 via-[#202725]/10 to-transparent" />
                {(key === "travel" || key === "visas") && <div className="absolute top-4 end-4 rounded-full border border-white/40 bg-[#202725]/80 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-white shadow-lg backdrop-blur-sm">{key === "travel" ? (locale === "ar" ? "FLIGHT BOOKING" : locale === "en" ? "FLIGHT BOOKING" : "የበረራ ትኬት") : (locale === "ar" ? "VISA SERVICES" : locale === "en" ? "VISA SERVICES" : "የቪዛ አገልግሎት")}</div>}
                <div className="absolute bottom-4 start-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/50 bg-white/90 text-2xl text-[#9a7839] shadow-lg backdrop-blur-sm">{icon}</div>
              </div>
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
