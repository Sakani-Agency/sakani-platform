import Link from "next/link";
import { notFound } from "next/navigation";
import { dirOf, isLocale } from "@/i18n/config";
import SakaniLogo from "@/components/SakaniLogo";

type ServiceKey = "currency" | "travel" | "shipping" | "universities" | "visas" | "visitUmrah";

const services: Record<ServiceKey, {
  ar: { name: string; eyebrow: string; intro: string; steps: string[]; checklist: string[]; fields: string; note: string };
  en: { name: string; eyebrow: string; intro: string; steps: string[]; checklist: string[]; fields: string; note: string };
  am: { name: string; eyebrow: string; intro: string; steps: string[]; checklist: string[]; fields: string; note: string };
}> = {
  currency: {
    ar: { name: "صرف العملات", eyebrow: "خدمة مالية بمعلومات واضحة", intro: "أرسل تفاصيل المبلغ والعملة المطلوبة، وسيتواصل معك فريق سكني لتأكيد السعر والتوفر قبل إتمام أي عملية.", steps: ["أرسل العملة والمبلغ المطلوب", "نراجع السعر والتوفر معك", "تؤكد التفاصيل وطريقة الاستلام"], checklist: ["العملة التي تريد تحويلها وإليها", "المبلغ التقريبي", "المدينة أو مكان الاستلام"], fields: "العملة والمبلغ ومكان الاستلام", note: "أسعار الصرف تتغير؛ لا تعتمد أي سعر قبل تأكيده مباشرة من فريق سكني." },
    en: { name: "Currency exchange", eyebrow: "A clear, assisted exchange service", intro: "Share the amount and currencies you need. The Sakani team will confirm the current rate and availability before any exchange.", steps: ["Tell us the currencies and amount", "We confirm the rate and availability", "Approve the details and collection method"], checklist: ["From and to currencies", "Approximate amount", "City or collection location"], fields: "Currencies, amount and collection location", note: "Exchange rates change. Always wait for direct confirmation from Sakani." },
    am: { name: "የገንዘብ ልውውጥ", eyebrow: "ግልጽ የልውውጥ አገልግሎት", intro: "የሚፈልጉትን መጠንና ምንዛሬ ይላኩ፤ ቡድናችን ዋጋና መገኘትን ያረጋግጣል።", steps: ["ምንዛሬና መጠን ይግለጹ", "ዋጋና መገኘት ይረጋገጣል", "ዝርዝሩን ያጽድቁ"], checklist: ["ከየትኛው ወደ የትኛው ምንዛሬ", "የገንዘብ መጠን", "የመቀበያ ቦታ"], fields: "ምንዛሬ፣ መጠንና ቦታ", note: "የምንዛሬ ዋጋ ይለዋወጣል፤ ከቡድኑ ማረጋገጫ ይጠብቁ።" }
  },
  travel: {
    ar: { name: "تذاكر السفر", eyebrow: "خطط لرحلتك بثقة", intro: "أخبرنا بوجهتك وتاريخ السفر وعدد المسافرين، وسنساعدك في مراجعة خيارات الرحلات قبل تأكيد الحجز.", steps: ["حدد مدينة المغادرة والوجهة", "أرسل التاريخ وعدد المسافرين", "راجع الخيارات والتكلفة قبل التأكيد"], checklist: ["مدينة المغادرة والوصول", "تاريخ الذهاب والعودة إن وجد", "عدد المسافرين وأعمار الأطفال"], fields: "المسار والتواريخ والمسافرون", note: "توفر المقاعد والأسعار يتغير حتى إصدار التذكرة." },
    en: { name: "Travel tickets", eyebrow: "Plan your journey with confidence", intro: "Tell us your route, travel dates and passenger count. We will help review available flight options before you confirm.", steps: ["Choose departure and destination", "Share dates and passenger count", "Review options and total cost"], checklist: ["Departure and arrival cities", "Travel and return dates", "Passenger count and child ages"], fields: "Route, dates and passengers", note: "Fares and seat availability can change until ticket issuance." },
    am: { name: "የጉዞ ትኬቶች", eyebrow: "ጉዞዎን በእርግጠኝነት ያቅዱ", intro: "መነሻ፣ መድረሻ፣ ቀንና የተጓዦች ብዛት ይላኩ።", steps: ["መነሻና መድረሻ ይምረጡ", "ቀንና የተጓዦች ብዛት ይላኩ", "አማራጮችንና ዋጋን ይመልከቱ"], checklist: ["መነሻና መድረሻ ከተሞች", "የጉዞ ቀን", "የተጓዦች ብዛት"], fields: "መንገድ፣ ቀንና ተጓዦች", note: "የትኬት ዋጋና መቀመጫ እስኪወጣ ድረስ ሊቀየር ይችላል።" }
  },
  shipping: {
    ar: { name: "الشحن بين أديس أبابا وبورتسودان", eyebrow: "تابع شحنتك خطوة بخطوة", intro: "أرسل اتجاه الشحن ونوع الأغراض ووزنها التقريبي، لنراجع معك إمكانية الشحن والتكلفة وطريقة المتابعة.", steps: ["حدد مدينة الإرسال والاستلام", "صف محتويات الشحنة وحجمها", "استلم تأكيد التكلفة وخطوات التسليم"], checklist: ["مدينة الإرسال والاستلام", "نوع المحتويات والوزن أو الأبعاد", "اسم ورقم المستلم"], fields: "الاتجاه والمحتويات والوزن وبيانات المستلم", note: "تأكيد قبول الشحنة والسعر والموعد يتم بعد مراجعة تفاصيلها." },
    en: { name: "Shipping", eyebrow: "Keep your shipment journey clear", intro: "Share the route, item type and approximate weight or dimensions. We will review feasibility, pricing and handover steps with you.", steps: ["Choose origin and destination", "Describe contents and package size", "Receive the quote and handover instructions"], checklist: ["Origin and destination", "Contents, weight or dimensions", "Recipient name and phone"], fields: "Route, package details and recipient", note: "Acceptance, price and timing are confirmed after reviewing the shipment details." },
    am: { name: "ጭነት", eyebrow: "ጭነትዎን በደረጃ ይከታተሉ", intro: "የመላኪያ አቅጣጫ፣ የዕቃው አይነትና ግምታዊ ክብደት ይግለጹ።", steps: ["መነሻና መድረሻ ይምረጡ", "የዕቃውን አይነትና መጠን ይግለጹ", "ዋጋና የማስረከቢያ መመሪያ ይቀበሉ"], checklist: ["መነሻና መድረሻ", "የዕቃው አይነትና ክብደት", "የተቀባይ ስምና ስልክ"], fields: "አቅጣጫ፣ የጭነት ዝርዝርና ተቀባይ", note: "የመቀበያ፣ ዋጋና ጊዜ ማረጋገጫ ከዝርዝሩ በኋላ ይሰጣል።" }
  },
  universities: {
    ar: { name: "التقديم الجامعي", eyebrow: "خطوتك الأولى نحو الدراسة", intro: "شاركنا التخصص والدرجة والبلد الذي ترغب بالدراسة فيه، وسنساعدك في فهم متطلبات التقديم وتجهيز الخطوات التالية.", steps: ["حدد البلد والدرجة والتخصص", "راجع قائمة الوثائق المطلوبة", "تابع تجهيز الطلب ومراجعته"], checklist: ["الشهادة وآخر مؤهل دراسي", "التخصص والدرجة المطلوبة", "كشف الدرجات وجواز السفر عند الطلب"], fields: "البلد والجامعة والتخصص والدرجة", note: "شروط القبول والمواعيد تختلف حسب الجامعة والبرنامج؛ القرار النهائي للجامعة." },
    en: { name: "University applications", eyebrow: "Your first step toward studying", intro: "Tell us your preferred country, degree and major. We will help you understand application requirements and prepare the next steps.", steps: ["Choose country, degree and major", "Review the document checklist", "Prepare and review your application"], checklist: ["Previous academic certificate", "Preferred major and degree", "Transcript and passport when requested"], fields: "Country, university, major and degree", note: "Admission rules and deadlines vary by institution. Final decisions belong to the university." },
    am: { name: "የዩኒቨርሲቲ ማመልከቻ", eyebrow: "ወደ ትምህርት የመጀመሪያ እርምጃ", intro: "የሚፈልጉትን አገር፣ ዲግሪና የትምህርት ዘርፍ ይግለጹ።", steps: ["አገር፣ ዲግሪና ዘርፍ ይምረጡ", "የሚያስፈልጉ ሰነዶችን ይመልከቱ", "ማመልከቻውን ያዘጋጁና ያረጋግጡ"], checklist: ["የትምህርት ማስረጃ", "የሚፈለገው ዘርፍና ዲግሪ", "የውጤት መግለጫና ፓስፖርት"], fields: "አገር፣ ዩኒቨርሲቲና ዘርፍ", note: "የመግቢያ መስፈርትና ቀን በዩኒቨርሲቲው ይወሰናል።" }
  },
  visas: {
    ar: { name: "التأشيرات والمساعدة الإجرائية", eyebrow: "ملف واضح وخطوات مفهومة", intro: "حدد جنسيتك ووجهتك ونوع التأشيرة، وسنساعدك في ترتيب المعلومات والوثائق ومراجعة الخطوات قبل التقديم.", steps: ["حدد الجنسية والوجهة والغرض", "راجع متطلبات الوثائق", "تحقق من الملف قبل تقديمه للجهة المختصة"], checklist: ["جواز سفر ساري", "نوع التأشيرة والغرض من السفر", "تاريخ السفر والوثائق الداعمة"], fields: "الجنسية والوجهة ونوع التأشيرة", note: "القرار النهائي والرسوم والمواعيد من اختصاص السفارة أو الجهة الرسمية." },
    en: { name: "Visas and procedural assistance", eyebrow: "A clear file and understandable steps", intro: "Share your nationality, destination and visa type. We can help organise information and documents before you apply to the relevant authority.", steps: ["Set nationality, destination and purpose", "Review the document requirements", "Check your file before official submission"], checklist: ["Valid passport", "Visa type and travel purpose", "Travel date and supporting documents"], fields: "Nationality, destination and visa type", note: "Final decisions, official fees and appointment rules belong to the embassy or authority." },
    am: { name: "ቪዛና የሂደት እገዛ", eyebrow: "ግልጽ ሰነድና ቀላል ደረጃዎች", intro: "ዜግነትዎን፣ መዳረሻዎንና የቪዛ አይነትን ይግለጹ።", steps: ["ዜግነት፣ መዳረሻና ዓላማ ይግለጹ", "የሰነድ መስፈርቶችን ይመልከቱ", "ከማቅረብዎ በፊት ፋይሉን ያረጋግጡ"], checklist: ["ትክክለኛ ፓስፖርት", "የቪዛ አይነትና የጉዞ ዓላማ", "የጉዞ ቀንና ደጋፊ ሰነዶች"], fields: "ዜግነት፣ መዳረሻና የቪዛ አይነት", note: "የመጨረሻ ውሳኔ፣ ክፍያና ቀጠሮ በኤምባሲው ወይም በባለሥልጣኑ ይወሰናል።" }
  },
  visitUmrah: {
    ar: { name: "الزيارة والعمرة", eyebrow: "رحلة منظمة وراحة بال", intro: "أخبرنا بموعد السفر وعدد المسافرين ونوع الرحلة، لنساعدك في ترتيب خيارات الزيارة أو العمرة ومتطلباتها.", steps: ["حدد موعد الرحلة وعدد المسافرين", "راجع خيارات البرنامج والخدمات", "أكد الوثائق والترتيبات قبل السفر"], checklist: ["تواريخ السفر والعودة", "عدد المسافرين", "جوازات السفر واحتياجات الإقامة"], fields: "موعد الرحلة وعدد المسافرين ونوع البرنامج", note: "تخضع التأشيرات والتصاريح والتوافر للأنظمة والجهات الرسمية." },
    en: { name: "Visits and Umrah", eyebrow: "A considered journey with peace of mind", intro: "Share your travel dates, group size and trip type. We will help organise visit or Umrah options and explain the requirements.", steps: ["Set dates and traveller count", "Review package and service options", "Confirm documents and arrangements"], checklist: ["Departure and return dates", "Number of travellers", "Passports and accommodation needs"], fields: "Travel dates, group size and trip type", note: "Visas, permits and availability are subject to official rules and authorities." },
    am: { name: "ጉብኝትና ዑምራ", eyebrow: "በሰላም የተዘጋጀ ጉዞ", intro: "የጉዞ ቀን፣ የተጓዦች ብዛትና የጉዞ አይነት ይግለጹ።", steps: ["ቀንና የተጓዦች ብዛት ይወስኑ", "የፕሮግራም አማራጮችን ይመልከቱ", "ሰነዶችና ዝግጅቶችን ያረጋግጡ"], checklist: ["የመነሻና መመለሻ ቀን", "የተጓዦች ብዛት", "ፓስፖርትና የመኖሪያ ፍላጎት"], fields: "ቀን፣ የተጓዦች ብዛትና ፕሮግራም", note: "ቪዛ፣ ፈቃድና አቅርቦት በሕጎችና በባለሥልጣናት ይወሰናሉ።" }
  }
};

const labels = {
  ar: { home: "الرئيسية", request: "ابدأ طلب الخدمة", steps: "كيف تعمل الخدمة؟", checklist: "جهّز هذه المعلومات", details: "ما الذي تذكره في طلبك؟", back: "العودة إلى الخدمات", support: "مساعدة من فريق سكني", supportText: "لا تحتاج إلى معرفة كل التفاصيل مسبقاً. أرسل ما تعرفه وسنرشدك إلى الخطوة التالية." },
  en: { home: "Home", request: "Start your request", steps: "How it works", checklist: "Prepare these details", details: "What to include in your request", back: "Back to services", support: "Help from Sakani", supportText: "You do not need to know every detail yet. Send what you know and we will guide you through the next step." },
  am: { home: "መነሻ", request: "ጥያቄ ይጀምሩ", steps: "እንዴት ይሰራል?", checklist: "እነዚህን መረጃዎች ያዘጋጁ", details: "በጥያቄዎ ውስጥ የሚካተቱ", back: "ወደ አገልግሎቶች ተመለስ", support: "ከሳካኒ ቡድን እገዛ", supportText: "ሁሉንም ዝርዝር አስቀድመው ማወቅ አያስፈልግም። ያሉዎትን መረጃዎች ይላኩ።" }
};

const demoExamples: Record<ServiceKey, Record<"ar" | "en" | "am", { title: string; subtitle: string; rows: string[]; badge: string }[]>> = {
  currency: {
    ar: [{ title: "مثال تحويل توضيحي", subtitle: "جنيه سوداني ⇄ بير إثيوبي", rows: ["المبلغ الافتراضي: 100,000 جنيه سوداني", "سعر افتراضي للتجربة: 1 SDG = 0.09 ETB", "الناتج الحسابي: 9,000 بير قبل أي رسوم"], badge: "سعر وهمي — ليس سعر السوق" }],
    en: [{ title: "Illustrative exchange example", subtitle: "Sudanese pound ⇄ Ethiopian birr", rows: ["Sample amount: 100,000 SDG", "Fictional demo rate: 1 SDG = 0.09 ETB", "Calculated example: 9,000 ETB before fees"], badge: "Fictional rate — not market data" }],
    am: [{ title: "የምሳሌ ልውውጥ", subtitle: "የሱዳን ፓውንድ ⇄ የኢትዮጵያ ብር", rows: ["የምሳሌ መጠን፦ 100,000 SDG", "ለሙከራ ብቻ፦ 1 SDG = 0.09 ETB", "የሂሳብ ውጤት፦ 9,000 ETB ከክፍያ በፊት"], badge: "የሐሰት ዋጋ — የገበያ ዋጋ አይደለም" }]
  },
  travel: {
    ar: [{ title: "رحلة تجريبية", subtitle: "أديس أبابا → دبي · ذهاب وعودة", rows: ["التاريخ الافتراضي: 15–22 مارس", "المسافرون: شخص بالغ واحد", "السعر التوضيحي: 420 USD · غير قابل للحجز"], badge: "رحلة وسعر افتراضيان" }],
    en: [{ title: "Sample itinerary", subtitle: "Addis Ababa → Dubai · return", rows: ["Fictional dates: 15–22 March", "Travellers: 1 adult", "Illustrative fare: USD 420 · not bookable"], badge: "Fictional route and fare" }],
    am: [{ title: "የሙከራ ጉዞ", subtitle: "አዲስ አበባ → ዱባይ · መመለሻ", rows: ["የምሳሌ ቀን፦ ማርች 15–22", "ተጓዥ፦ 1 አዋቂ", "የምሳሌ ዋጋ፦ 420 USD · ማስያዝ አይቻልም"], badge: "የምሳሌ መንገድና ዋጋ" }]
  },
  shipping: {
    ar: [{ title: "شحنة تجريبية", subtitle: "أديس أبابا → بورتسودان", rows: ["رقم تتبع تجريبي: SK-DEMO-2048", "الحالة الافتراضية: تم استلام الشحنة", "الوزن الافتراضي: 5 كجم · السعر يحدد بعد المعاينة"], badge: "تتبع وهمي — لا توجد شحنة فعلية" }],
    en: [{ title: "Sample shipment", subtitle: "Addis Ababa → Port Sudan", rows: ["Demo tracking ID: SK-DEMO-2048", "Fictional status: Shipment received", "Sample weight: 5 kg · quote after inspection"], badge: "Mock tracking — no real shipment" }],
    am: [{ title: "የሙከራ ጭነት", subtitle: "አዲስ አበባ → ፖርት ሱዳን", rows: ["የሙከራ መከታተያ፦ SK-DEMO-2048", "የምሳሌ ሁኔታ፦ ጭነቱ ተቀብሏል", "የምሳሌ ክብደት፦ 5 ኪ.ግ · ዋጋው ከምርመራ በኋላ"], badge: "የሐሰት መከታተያ — እውነተኛ ጭነት የለም" }]
  },
  universities: {
    ar: [{ title: "ملف طالب تجريبي", subtitle: "إثيوبيا · بكالوريوس إدارة أعمال", rows: ["الوثائق: شهادة ثانوية وكشف درجات وجواز سفر", "حالة الطلب الافتراضية: مراجعة أولية", "موعد التقديم والرسوم: يحددهما البرنامج والجامعة"], badge: "جامعة وبرنامج افتراضيان" }],
    en: [{ title: "Sample student profile", subtitle: "Ethiopia · BBA programme", rows: ["Documents: secondary certificate, transcript and passport", "Fictional application status: Initial review", "Deadlines and fees: set by each institution"], badge: "Fictional institution and programme" }],
    am: [{ title: "የምሳሌ ተማሪ ፋይል", subtitle: "ኢትዮጵያ · የቢዝነስ አስተዳደር ባችለር", rows: ["ሰነዶች፦ የሁለተኛ ደረጃ ማስረጃ፣ ውጤትና ፓስፖርት", "የምሳሌ ሁኔታ፦ የመጀመሪያ ግምገማ", "የማመልከቻ ቀንና ክፍያ በተቋሙ ይወሰናሉ"], badge: "የምሳሌ ተቋምና ፕሮግራም" }]
  },
  visas: {
    ar: [{ title: "قائمة تأشيرة تجريبية", subtitle: "زيارة قصيرة · جواز سوداني (مثال افتراضي)", rows: ["جواز سفر ساري وصورة شخصية", "حجز سفر وإقامة أو خطة زيارة", "التأمين والنماذج والرسوم: حسب الجهة الرسمية"], badge: "قائمة توضيحية — ليست متطلبات رسمية" }],
    en: [{ title: "Sample visa checklist", subtitle: "Short visit · Sudanese passport (fictional scenario)", rows: ["Valid passport and photograph", "Travel booking and accommodation or visit plan", "Insurance, forms and fees depend on the authority"], badge: "Illustrative only — not official requirements" }],
    am: [{ title: "የምሳሌ ቪዛ ዝርዝር", subtitle: "አጭር ጉብኝት · የሱዳን ፓስፖርት (ምናባዊ ሁኔታ)", rows: ["ትክክለኛ ፓስፖርትና ፎቶ", "የጉዞ ቦታ ማስያዣና የመኖሪያ ዕቅድ", "ኢንሹራንስ፣ ቅጾችና ክፍያ በባለሥልጣኑ ይወሰናሉ"], badge: "ለማብራሪያ ብቻ — ይፋዊ መስፈርት አይደለም" }]
  },
  visitUmrah: {
    ar: [{ title: "برنامج عمرة تجريبي", subtitle: "مكة والمدينة · 7 ليالٍ", rows: ["الإقامة الافتراضية: 5 ليالٍ بمكة و2 بالمدينة", "الخدمات المقترحة: نقل وإقامة ومساندة", "السعر والتأشيرة والتصاريح: تؤكد من الجهات والموردين"], badge: "برنامج وسعر غير حقيقيين" }],
    en: [{ title: "Sample Umrah itinerary", subtitle: "Makkah and Madinah · 7 nights", rows: ["Fictional stay: 5 nights in Makkah, 2 in Madinah", "Example services: transfers, accommodation and assistance", "Price, visa and permits must be confirmed with providers and authorities"], badge: "Fictional package — not for sale" }],
    am: [{ title: "የምሳሌ ዑምራ ፕሮግራም", subtitle: "መካና መዲና · 7 ሌሊት", rows: ["የምሳሌ ቆይታ፦ 5 ሌሊት መካ፣ 2 መዲና", "አገልግሎቶች፦ መጓጓዣ፣ ማረፊያና እገዛ", "ዋጋ፣ ቪዛና ፈቃዶች ከአቅራቢዎችና ባለሥልጣናት መረጋገጥ አለባቸው"], badge: "ምናባዊ ፓኬጅ — ለሽያጭ አይደለም" }]
  }
};

export default async function ServicePage({ params }: { params: Promise<{ locale: string; service: string }> }) {
  const { locale, service } = await params;
  if (!isLocale(locale) || !(service in services)) notFound();
  const key = service as ServiceKey;
  const t = services[key][locale];
  const ui = labels[locale];
  return (
    <main dir={dirOf(locale)} className="min-h-screen bg-[#f5f2eb] text-[#252a28]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href={`/${locale}`} aria-label={ui.home}><SakaniLogo locale={locale} light /></Link>
        <Link href={`/${locale}`} className="rounded-full border border-[#c6a45b]/60 px-4 py-2 text-sm font-semibold text-[#202725] hover:bg-white">{ui.home}</Link>
      </header>
      <section className="relative overflow-hidden bg-[#202725] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-[#c6a45b]/20" />
        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="inline-flex rounded-full border border-[#c6a45b]/40 bg-white/5 px-4 py-2 text-xs font-bold text-[#e4c77f]">{t.eyebrow}</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">{t.name}</h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-[#d7ddda] sm:text-lg">{t.intro}</p>
          <Link href={`/${locale}/requests/new?service=${key}`} className="mt-9 inline-flex rounded-full bg-[#c6a45b] px-7 py-3.5 font-bold text-[#202725] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#dfc27f]">{ui.request}</Link>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[28px] border border-[#e7e1d6] bg-white p-6 shadow-[0_18px_55px_-38px_rgba(32,39,37,0.35)] sm:p-9">
          <p className="text-xs font-bold tracking-widest text-[#a47f37]">{ui.steps}</p>
          <div className="mt-7 grid gap-5 sm:grid-cols-3">
            {t.steps.map((step, i) => <div key={step} className="rounded-2xl bg-[#f7f5ef] p-5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#202725] text-sm font-bold text-[#e4c77f]">{String(i + 1).padStart(2, "0")}</span><p className="mt-4 text-sm font-semibold leading-7">{step}</p></div>)}
          </div>
          <h2 className="mt-10 text-xl font-bold text-[#202725]">{ui.details}</h2>
          <p className="mt-2 text-sm leading-7 text-[#68716e]">{t.fields}</p>
          <div className="mt-5 rounded-2xl border border-[#e8dfca] bg-[#faf8f2] p-5 text-sm leading-7 text-[#5e665f]">{t.note}</div>
        </div>
        <aside className="rounded-[28px] bg-[#303a36] p-7 text-white sm:p-8">
          <p className="text-xs font-bold tracking-widest text-[#e4c77f]">{ui.checklist}</p>
          <ul className="mt-6 grid gap-4">
            {t.checklist.map(item => <li key={item} className="flex items-start gap-3 text-sm leading-7"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#c6a45b]/20 text-xs text-[#e4c77f]">✓</span><span>{item}</span></li>)}
          </ul>
          <div className="mt-9 border-t border-white/15 pt-6">
            <h2 className="text-xl font-bold text-[#e4c77f]">{ui.support}</h2>
            <p className="mt-3 text-sm leading-7 text-[#e0e3e1]">{ui.supportText}</p>
            <Link href={`/${locale}/requests/new?service=${key}`} className="mt-6 inline-flex rounded-full bg-[#c6a45b] px-6 py-3 font-bold text-[#202725] hover:bg-[#dfc27f]">{ui.request}</Link>
          </div>
        </aside>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-bold tracking-widest text-[#9b7938]">{locale === "ar" ? "أمثلة توضيحية" : locale === "en" ? "SAMPLE SCENARIOS" : "የምሳሌ ሁኔታዎች"}</p><h2 className="mt-2 text-2xl font-bold text-[#202725]">{locale === "ar" ? "شاهد كيف تبدو الخدمة" : locale === "en" ? "See how the service works" : "አገልግሎቱ እንዴት እንደሚሰራ ይመልከቱ"}</h2></div>
          <span className="rounded-full border border-[#c6a45b]/50 bg-[#fbf6e9] px-3 py-2 text-xs font-bold text-[#80652f]">{locale === "ar" ? "بيانات وهمية للتجربة" : locale === "en" ? "FICTIONAL DEMO DATA" : "የሙከራ ምናባዊ መረጃ"}</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {demoExamples[key][locale].map((example) => <article key={example.title} className="rounded-[26px] border border-[#e7e1d6] bg-white p-6 shadow-[0_12px_35px_-28px_rgba(32,39,37,0.35)] sm:p-7">
            <span className="inline-flex rounded-full bg-[#f7f1e3] px-3 py-1.5 text-xs font-bold text-[#846a37]">{example.badge}</span>
            <h3 className="mt-5 text-xl font-bold text-[#202725]">{example.title}</h3><p className="mt-1 text-sm text-[#7a817c]">{example.subtitle}</p>
            <ul className="mt-5 grid gap-3">{example.rows.map(row => <li key={row} className="flex gap-3 text-sm leading-7 text-[#505a54]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c6a45b]" />{row}</li>)}</ul>
          </article>)}
        </div>
        <p className="mt-4 text-xs leading-6 text-[#777e78]">{locale === "ar" ? "كل الأسماء والتواريخ والأسعار والأرقام والحالات في هذه الأمثلة افتراضية بالكامل. لا تمثل عروضاً أو أسعاراً أو حجوزات أو معاملات فعلية." : locale === "en" ? "All names, dates, prices, numbers and statuses in these examples are entirely fictional. They do not represent live offers, rates, bookings or transactions." : "በእነዚህ ምሳሌዎች ያሉ ስሞች፣ ቀኖች፣ ዋጋዎች፣ ቁጥሮችና ሁኔታዎች ሁሉ ምናባዊ ናቸው።"}</p>
      </section>
      <footer className="border-t border-[#e5dfd4] px-5 py-7 text-center text-xs text-[#777d78]">{ui.back} · Sakani</footer>
    </main>
  );
}
