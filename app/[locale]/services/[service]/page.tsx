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

const serviceHeroImages: Record<ServiceKey, string> = {
  currency: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1800&q=88",
  travel: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1800&q=88",
  shipping: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1800&q=88",
  universities: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1800&q=88",
  visas: "https://images.unsplash.com/photo-1488085061387-422e29b40080?auto=format&fit=crop&w=1800&q=88",
  visitUmrah: "https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=1800&q=88"
};

export default async function ServicePage({ params }: { params: Promise<{ locale: string; service: string }> }) {
  const { locale, service } = await params;
  if (!isLocale(locale) || !(service in services)) notFound();
  const key = service as ServiceKey;
  const t = services[key][locale];
  const ui = labels[locale];
  const heroImage = serviceHeroImages[key];
  return (
    <main dir={dirOf(locale)} className="min-h-screen bg-[#f5f2eb] text-[#252a28]">
      <header className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-4 sm:px-8">
        <div aria-hidden="true" />
        <Link href={`/${locale}`} aria-label={ui.home} className="justify-self-center"><SakaniLogo locale={locale} light /></Link>
        <Link href={`/${locale}`} className="justify-self-end rounded-full border border-[#c6a45b]/60 px-4 py-2 text-xs font-semibold text-[#202725] hover:bg-white sm:text-sm">{ui.home}</Link>
      </header>
      <section className="relative isolate overflow-hidden bg-[#202725] text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-center" style={{backgroundImage:`url('${heroImage}')`}} />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#17221c]/95 via-[#1d2923]/80 to-[#1d2923]/45" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#17221c]/70 via-transparent to-[#17221c]/15" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 py-16 text-center sm:px-8 sm:py-24">
          <div className="mb-7 rounded-2xl border border-white/25 bg-[#202925]/55 px-6 py-3 backdrop-blur-md"><SakaniLogo locale={locale} compact /></div>
          <p className="inline-flex rounded-full border border-[#e4c77f]/50 bg-[#202925]/45 px-4 py-2 text-xs font-bold text-[#f0d99c] backdrop-blur-sm">{t.eyebrow}</p>
          <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight drop-shadow sm:text-6xl">{t.name}</h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-white/90 drop-shadow sm:text-lg">{t.intro}</p>
          <Link href={`/${locale}/requests/new?service=${key}`} className="mt-9 inline-flex rounded-full bg-[#d2b46c] px-8 py-4 font-bold text-[#202925] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#e5cc8e]">{ui.request}</Link>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-12">
        <div className="overflow-hidden rounded-[30px] border border-[#e5e0d6] bg-white shadow-[0_24px_70px_-45px_rgba(32,39,37,.38)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9df] px-6 py-5 sm:px-8">
            <div><p className="text-[11px] font-bold tracking-[.18em] text-[#9b7938]">{locale === "ar" ? "مساحة الخدمة" : locale === "en" ? "SERVICE WORKSPACE" : "የአገልግሎት ቦታ"}</p><h2 className="mt-1 text-xl font-bold text-[#202725]">{locale === "ar" ? "ابدأ من هنا" : locale === "en" ? "Start here" : "ከዚህ ይጀምሩ"}</h2></div>
            <span className="rounded-full bg-[#f7f1e3] px-3 py-1.5 text-xs font-bold text-[#80652f]">{locale === "ar" ? "واجهة تجريبية" : locale === "en" ? "Preview interface" : "የሙከራ በይነገጽ"}</span>
          </div>
          {key === "currency" && <div className="overflow-hidden bg-[#f5f3ed]">
            <div className="grid gap-0 lg:grid-cols-[1.05fr_.95fr]">
              <div className="relative overflow-hidden bg-[#172820] p-6 text-white sm:p-9">
                <div aria-hidden="true" className="absolute -right-16 -top-20 h-72 w-72 rounded-full border border-[#d7bd78]/20" />
                <div aria-hidden="true" className="absolute -right-5 -top-9 h-52 w-52 rounded-full border border-[#d7bd78]/20" />
                <p className="relative text-[11px] font-extrabold tracking-[.22em] text-[#e3c77f]">SAKANI · CURRENCY DESK</p>
                <h3 className="relative mt-5 max-w-lg text-3xl font-extrabold leading-tight sm:text-4xl">{locale === "ar" ? "حوّل أموالك بوضوح واطمئنان" : locale === "en" ? "Move money with clarity and confidence" : "ገንዘብዎን በግልጽነት ይለውጡ"}</h3>
                <p className="relative mt-4 max-w-lg text-sm leading-7 text-[#d5ded7]">{locale === "ar" ? "خدمة مخصصة لمساعدتك في تحويل الجنيه السوداني والبير الإثيوبي والعملات الأخرى، مع توضيح السعر والرسوم وطريقة الاستلام قبل موافقتك." : locale === "en" ? "Assistance with Sudanese pounds, Ethiopian birr and other currencies, with the rate, fees and payout method clarified before you approve." : "የሱዳን ፓውንድ፣ የኢትዮጵያ ብርና ሌሎች ምንዛሬዎችን በግልጽ ዋጋና ክፍያ ለመለወጥ እንረዳዎታለን።"}</p>
                <div className="relative mt-8 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[.07] p-4"><span className="text-2xl">🇸🇩</span><p className="mt-2 text-xs text-[#bdc9bf]">{locale === "ar" ? "الجنيه السوداني" : "Sudanese pound"}</p><p className="mt-1 text-lg font-extrabold">SDG</p></div>
                  <div className="rounded-2xl border border-white/10 bg-white/[.07] p-4"><span className="text-2xl">🇪🇹</span><p className="mt-2 text-xs text-[#bdc9bf]">{locale === "ar" ? "البير الإثيوبي" : "Ethiopian birr"}</p><p className="mt-1 text-lg font-extrabold">ETB</p></div>
                </div>
                <p className="relative mt-6 text-xs leading-6 text-[#d5ded7]">{locale === "ar" ? "لا نعرض أسعاراً لحظية غير مؤكدة. يصلك عرض واضح من الفريق قبل تنفيذ أي تحويل." : locale === "en" ? "No unverified live rates are displayed. The team provides a clear quote before any exchange." : "ያልተረጋገጠ የቀጥታ ዋጋ አናሳይም።"}</p>
              </div>
              <div className="p-6 sm:p-9">
                <p className="text-xs font-extrabold tracking-[.18em] text-[#9b7938]">{locale === "ar" ? "اطلب تحويلك" : "REQUEST AN EXCHANGE"}</p>
                <h3 className="mt-2 text-2xl font-extrabold text-[#202725]">{locale === "ar" ? "ما المبلغ الذي تريد تحويله؟" : locale === "en" ? "How much would you like to exchange?" : "ምን ያህል መቀየር ይፈልጋሉ?"}</h3>
                <form action={`/${locale}/requests/new`} method="get" className="mt-6 rounded-3xl border border-[#e7e2d8] bg-white p-5 sm:p-6">
                  <input type="hidden" name="service" value="currency"/>
                  <label htmlFor="currency-amount" className="text-xs font-bold text-[#59635c]">{locale === "ar" ? "المبلغ المراد تحويله" : "AMOUNT TO EXCHANGE"}</label>
                  <input id="currency-amount" name="amount" type="number" min="1" required placeholder="100000" className="mt-2 w-full rounded-xl border border-[#e3e5df] bg-[#fafaf8] px-4 py-4 text-2xl font-extrabold text-[#202725] outline-none focus:border-[#b99a55]"/>
                  <label className="mt-5 block text-xs font-bold text-[#59635c]" htmlFor="currency-from">{locale === "ar" ? "من عملة" : "FROM CURRENCY"}</label>
                  <select id="currency-from" name="fromCurrency" className="mt-2 w-full rounded-xl border border-[#e3e5df] bg-[#fafaf8] px-4 py-3.5 text-sm"><option value="SDG">🇸🇩 SDG · {locale === "ar" ? "جنيه سوداني" : "Sudanese pound"}</option><option value="ETB">🇪🇹 ETB · {locale === "ar" ? "بير إثيوبي" : "Ethiopian birr"}</option><option value="USD">🇺🇸 USD · US Dollar</option><option value="SAR">🇸🇦 SAR · Saudi riyal</option></select>
                  <label className="mt-4 block text-xs font-bold text-[#59635c]" htmlFor="currency-to">{locale === "ar" ? "إلى عملة" : "TO CURRENCY"}</label>
                  <select id="currency-to" name="toCurrency" defaultValue="ETB" className="mt-2 w-full rounded-xl border border-[#e3e5df] bg-[#fafaf8] px-4 py-3.5 text-sm"><option value="ETB">🇪🇹 ETB · {locale === "ar" ? "بير إثيوبي" : "Ethiopian birr"}</option><option value="SDG">🇸🇩 SDG · {locale === "ar" ? "جنيه سوداني" : "Sudanese pound"}</option><option value="USD">🇺🇸 USD · US Dollar</option><option value="SAR">🇸🇦 SAR · Saudi riyal</option></select>
                  <label className="mt-4 block text-xs font-bold text-[#59635c]" htmlFor="currency-location">{locale === "ar" ? "مدينة أو مكان الاستلام" : "CITY / COLLECTION LOCATION"}</label>
                  <input id="currency-location" name="location" placeholder={locale === "ar" ? "مثال: أديس أبابا" : "e.g. Addis Ababa"} className="mt-2 w-full rounded-xl border border-[#e3e5df] bg-[#fafaf8] px-4 py-3.5 text-sm"/>
                  <button className="mt-5 w-full rounded-full bg-[#26372f] px-5 py-4 text-sm font-extrabold text-white transition hover:bg-[#3d5147]">{locale === "ar" ? "اطلب سعر التحويل" : "Request exchange quote"} <span aria-hidden="true">↗</span></button>
                </form>
              </div>
            </div>
            <div className="grid gap-3 border-t border-[#e5e0d6] bg-white p-5 sm:grid-cols-3 sm:p-7">
              {[[locale === "ar" ? "سعر واضح" : "Clear rate",locale === "ar" ? "نوضح سعر التحويل قبل موافقتك." : "Know the rate before approval."],[locale === "ar" ? "رسوم معلنة" : "Transparent fees",locale === "ar" ? "نعرض الرسوم ضمن تفاصيل العرض." : "Fees are included in your quote."],[locale === "ar" ? "استلام منسق" : "Coordinated payout",locale === "ar" ? "نتفق على طريقة ومكان الاستلام." : "Agree on collection method and place."]].map((x,i)=><div key={x[0]} className="rounded-2xl bg-[#f7f5ef] p-4"><span className="text-xs font-extrabold text-[#a47f37]">0{i+1}</span><h4 className="mt-2 font-bold text-[#27342d]">{x[0]}</h4><p className="mt-1 text-xs leading-6 text-[#6c756e]">{x[1]}</p></div>)}
            </div>
          </div>}
          {key === "travel" && <div className="p-6 sm:p-8">
            <form action={`/${locale}/requests/new`} method="get" className="grid gap-4 rounded-3xl bg-[#f7f8f6] p-5 sm:grid-cols-2 lg:grid-cols-5 sm:p-7">
              <input type="hidden" name="service" value="travel" />
              <label className="grid gap-2 text-xs font-bold text-[#58625c]">{locale === "ar" ? "من" : "FROM"}<input name="origin" placeholder="Addis Ababa (ADD)" className="min-w-0 rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal"/></label>
              <label className="grid gap-2 text-xs font-bold text-[#58625c]">{locale === "ar" ? "إلى" : "TO"}<input name="destination" placeholder="Dubai (DXB)" className="min-w-0 rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal"/></label>
              <label className="grid gap-2 text-xs font-bold text-[#58625c]">{locale === "ar" ? "المغادرة" : "DEPART"}<input name="depart" type="date" lang={locale === "ar" ? "ar" : locale} dir={locale === "ar" ? "rtl" : "ltr"} className="min-w-0 rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal"/></label>
              <label className="grid gap-2 text-xs font-bold text-[#58625c]">{locale === "ar" ? "العودة" : "RETURN"}<input name="return" type="date" lang={locale === "ar" ? "ar" : locale} dir={locale === "ar" ? "rtl" : "ltr"} className="min-w-0 rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal"/></label>
              <label className="grid gap-2 text-xs font-bold text-[#58625c]">{locale === "ar" ? "المسافرون" : "TRAVELLERS"}<select name="passengers" className="rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm"><option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option></select></label>
              <button className="rounded-full bg-[#c6a45b] px-5 py-3.5 font-bold text-[#202725] sm:col-span-2 lg:col-span-5">{locale === "ar" ? "اعرض خيارات الرحلة عبر سكني" : locale === "en" ? "Find flights with Sakani" : "በሳካኒ የበረራ አማራጮችን ይፈልጉ"}</button>
            </form>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">{[locale === "ar" ? "قارن السعر الإجمالي" : "Compare total fare",locale === "ar" ? "مدة الرحلة والتوقفات" : "Duration & stops",locale === "ar" ? "الأمتعة وشروط التذكرة" : "Baggage & fare rules"].map((x,i)=><div key={x} className="rounded-2xl border border-[#eee9df] p-4"><span className="text-xs font-bold text-[#a47f37]">0{i+1}</span><p className="mt-2 text-sm font-semibold">{x}</p></div>)}</div>
            <p className="mt-4 text-xs text-[#7a817c]">{locale === "ar" ? "لا توجد نتائج رحلات مباشرة حالياً؛ هذا النموذج يرسل تفاصيل بحثك لفريق سكني." : "Live flight inventory is not connected yet; this form sends your search details to Sakani."}</p>
          </div>}
          {key === "shipping" && <div className="overflow-hidden bg-[#f3f5f2]">
            <div className="relative overflow-hidden bg-[#172820] p-6 text-white sm:p-9">
              <div aria-hidden="true" className="absolute -left-16 -top-20 h-80 w-80 rounded-full border border-[#d6c18d]/20"/>
              <p className="relative text-[11px] font-extrabold tracking-[.22em] text-[#e4c77f]">SAKANI · LOGISTICS</p>
              <h3 className="relative mt-5 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">{locale === "ar" ? "شحن أغراضك بين أديس أبابا وبورتسودان" : locale === "en" ? "Shipping between Addis Ababa and Port Sudan" : "ከአዲስ አበባ ወደ ፖርት ሱዳን ጭነት"}</h3>
              <p className="relative mt-4 max-w-2xl text-sm leading-7 text-[#d5ded7]">{locale === "ar" ? "من تجهيز الطرد إلى التسليم، نساعدك على معرفة خطوات الشحن ومتطلبات الاستلام ومتابعة طلبك مع فريق سكني." : locale === "en" ? "From preparing your parcel to handover, Sakani helps you understand shipping steps, receiving requirements and shipment follow-up." : "ከጥቅል ዝግጅት እስከ ማስረከብ ድረስ የጭነት ደረጃዎችን እንረዳዎታለን።"}</p>
              <div className="relative mt-8 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                <div className="rounded-2xl border border-white/10 bg-white/[.07] p-4"><p className="text-[10px] font-bold tracking-widest text-[#c4d0c7]">{locale === "ar" ? "نقطة الإرسال" : "ORIGIN"}</p><p className="mt-2 text-lg font-extrabold">ADD · {locale === "ar" ? "أديس أبابا" : "Addis Ababa"}</p><p className="mt-1 text-xs text-[#bdc9bf]">{locale === "ar" ? "إثيوبيا" : "Ethiopia"}</p></div>
                <div className="px-4 text-center text-2xl font-bold text-[#e4c77f]">→</div>
                <div className="rounded-2xl border border-white/10 bg-white/[.07] p-4"><p className="text-[10px] font-bold tracking-widest text-[#c4d0c7]">{locale === "ar" ? "نقطة الوصول" : "DESTINATION"}</p><p className="mt-2 text-lg font-extrabold">PZU · {locale === "ar" ? "بورتسودان" : "Port Sudan"}</p><p className="mt-1 text-xs text-[#bdc9bf]">{locale === "ar" ? "السودان" : "Sudan"}</p></div>
              </div>
            </div>
            <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[.9fr_1.1fr]">
              <div className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
                <p className="text-xs font-extrabold tracking-[.18em] text-[#9b7938]">{locale === "ar" ? "ابدأ شحنتك" : "START A SHIPMENT"}</p>
                <h3 className="mt-2 text-2xl font-extrabold text-[#202725]">{locale === "ar" ? "أخبرنا عن الطرد" : locale === "en" ? "Tell us about your parcel" : "ስለ ጥቅልዎ ይንገሩን"}</h3>
                <form action={`/${locale}/requests/new`} method="get" className="mt-6 grid gap-4">
                  <input type="hidden" name="service" value="shipping"/>
                  <label className="grid gap-2 text-xs font-bold text-[#59635c]">{locale === "ar" ? "اتجاه الشحن" : "SHIPPING DIRECTION"}<select name="direction" className="rounded-xl border border-[#e3e5df] bg-[#fafaf8] p-3.5 text-sm"><option value="addis-port-sudan">{locale === "ar" ? "أديس أبابا إلى بورتسودان" : "Addis Ababa → Port Sudan"}</option><option value="port-sudan-addis">{locale === "ar" ? "بورتسودان إلى أديس أبابا" : "Port Sudan → Addis Ababa"}</option></select></label>
                  <label className="grid gap-2 text-xs font-bold text-[#59635c]">{locale === "ar" ? "نوع الشحنة" : "PARCEL TYPE"}<select name="parcelType" className="rounded-xl border border-[#e3e5df] bg-[#fafaf8] p-3.5 text-sm"><option>{locale === "ar" ? "أغراض شخصية" : "Personal items"}</option><option>{locale === "ar" ? "ملابس" : "Clothing"}</option><option>{locale === "ar" ? "مستندات" : "Documents"}</option><option>{locale === "ar" ? "أخرى" : "Other"}</option></select></label>
                  <div className="grid grid-cols-2 gap-3"><label className="grid gap-2 text-xs font-bold text-[#59635c]">{locale === "ar" ? "الوزن التقريبي (كجم)" : "WEIGHT (KG)"}<input name="weight" type="number" min="0.1" step="0.1" placeholder="5" className="min-w-0 rounded-xl border border-[#e3e5df] bg-[#fafaf8] p-3.5 text-sm"/></label><label className="grid gap-2 text-xs font-bold text-[#59635c]">{locale === "ar" ? "عدد الطرود" : "PARCELS"}<input name="quantity" type="number" min="1" defaultValue="1" className="min-w-0 rounded-xl border border-[#e3e5df] bg-[#fafaf8] p-3.5 text-sm"/></label></div>
                  <button className="rounded-full bg-[#26372f] px-5 py-4 text-sm font-extrabold text-white hover:bg-[#3d5147]">{locale === "ar" ? "اطلب تكلفة الشحن" : "Request shipping quote"} <span aria-hidden="true">↗</span></button>
                </form>
                <p className="mt-4 text-xs leading-6 text-[#7a817c]">{locale === "ar" ? "السعر والموعد وقبول المحتويات تُؤكد بعد مراجعة تفاصيل الشحنة من الفريق." : "Price, schedule and acceptance are confirmed after the team reviews your parcel details."}</p>
              </div>
              <div className="rounded-3xl border border-[#e1e5df] bg-white p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-extrabold tracking-[.18em] text-[#9b7938]">{locale === "ar" ? "رحلة الشحنة" : "SHIPMENT JOURNEY"}</p><h3 className="mt-2 text-2xl font-extrabold text-[#202725]">{locale === "ar" ? "من الاستلام إلى التسليم" : "From collection to delivery"}</h3></div><span className="rounded-full bg-[#f7f1e3] px-3 py-2 text-[10px] font-bold text-[#80652f]">{locale === "ar" ? "خطوات إرشادية" : "PROCESS GUIDE"}</span></div>
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  {[[locale === "ar" ? "استلام التفاصيل" : "Shipment details",locale === "ar" ? "تحديد الاتجاه والمحتويات والوزن." : "Confirm route, contents and weight."],[locale === "ar" ? "مراجعة الشحنة" : "Parcel review",locale === "ar" ? "مراجعة إمكانية القبول والتغليف." : "Review acceptance and packaging."],[locale === "ar" ? "تأكيد التكلفة" : "Quote confirmation",locale === "ar" ? "تأكيد السعر والموعد وطريقة التسليم." : "Confirm price, timing and handover."],[locale === "ar" ? "المتابعة والتسليم" : "Follow-up and delivery",locale === "ar" ? "متابعة الحالة مع فريق سكني." : "Follow progress with Sakani."]].map((x,i)=><div key={x[0]} className="flex gap-3 rounded-2xl bg-[#f5f6f3] p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#26372f] text-xs font-extrabold text-[#e4c77f]">0{i+1}</span><div><h4 className="text-sm font-bold text-[#27342d]">{x[0]}</h4><p className="mt-1 text-xs leading-6 text-[#6c756e]">{x[1]}</p></div></div>)}
                </div>
                <div className="mt-6 rounded-2xl border border-[#eadfbe] bg-[#fbf7ec] p-4"><p className="text-xs font-bold text-[#80652f]">{locale === "ar" ? "هل لديك رقم تتبع؟" : "ALREADY HAVE A TRACKING NUMBER?"}</p><form action={`/${locale}/requests/new`} method="get" className="mt-3 flex flex-col gap-2 sm:flex-row"><input type="hidden" name="service" value="shipping"/><input name="tracking" required placeholder="SK-2026-00001" className="min-w-0 flex-1 rounded-xl border border-[#e3dfd2] bg-white px-4 py-3 text-sm"/><button className="rounded-xl bg-[#26372f] px-5 py-3 text-xs font-bold text-white">{locale === "ar" ? "طلب تحديث" : "Request update"}</button></form><p className="mt-2 text-[11px] leading-5 text-[#75684d]">{locale === "ar" ? "التتبع المباشر غير متصل حالياً؛ هذا الطلب يرسل رقمك للفريق للمراجعة." : "Live tracking is not connected; this sends your reference to the team for review."}</p></div>
              </div>
            </div>
          </div>}
          {key === "visas" && <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_.85fr]">
            <form action={`/${locale}/requests/new`} method="get" className="grid gap-4 sm:grid-cols-2"><input type="hidden" name="service" value="visas"/><label className="grid gap-2 text-xs font-bold">{locale === "ar" ? "الجنسية" : "NATIONALITY"}<input name="nationality" placeholder={locale === "ar" ? "مثال: سوداني" : "e.g. Sudanese"} className="rounded-xl border border-[#e2e4de] bg-[#faf9f6] p-3.5 text-sm font-normal"/></label><label className="grid gap-2 text-xs font-bold">{locale === "ar" ? "وجهة السفر" : "DESTINATION"}<input name="destination" placeholder="e.g. France" className="rounded-xl border border-[#e2e4de] bg-[#faf9f6] p-3.5 text-sm font-normal"/></label><label className="grid gap-2 text-xs font-bold">{locale === "ar" ? "نوع التأشيرة" : "VISA TYPE"}<select name="visaType" className="rounded-xl border border-[#e2e4de] bg-[#faf9f6] p-3.5 text-sm"><option value="">{locale === "ar" ? "اختر النوع" : "Choose type"}</option><option>Visit</option><option>Study</option><option>Business</option><option>Family reunification</option></select></label><label className="grid gap-2 text-xs font-bold">{locale === "ar" ? "موعد السفر المتوقع" : "EXPECTED TRAVEL"}<input name="travelDate" type="date" className="rounded-xl border border-[#e2e4de] bg-[#faf9f6] p-3.5 text-sm"/></label><button className="rounded-full bg-[#202725] px-5 py-3.5 font-bold text-white sm:col-span-2">{locale === "ar" ? "راجع ملف التأشيرة مع سكني" : "Review my visa file"}</button></form>
            <aside className="rounded-3xl bg-[#f7f5ef] p-5 sm:p-7"><p className="text-xs font-bold tracking-widest text-[#9b7938]">{locale === "ar" ? "مسار واضح" : "YOUR APPLICATION PATH"}</p><h3 className="mt-3 text-xl font-bold">{locale === "ar" ? "من تحديد الوجهة إلى تجهيز الملف" : "From destination to a ready file"}</h3><ol className="mt-5 grid gap-4 text-sm">{(locale === "ar" ? ["تحديد نوع التأشيرة والجهة المختصة","مراجعة قائمة الوثائق الرسمية","ترتيب الملف وحجز الموعد إن لزم","متابعة التقديم والقرار"] : ["Identify visa type and authority","Check official document list","Prepare file and appointment if required","Follow submission and decision"]).map((x,i)=><li key={x} className="flex gap-3"><span className="font-bold text-[#a47f37]">0{i+1}</span>{x}</li>)}</ol><p className="mt-5 text-xs leading-6 text-[#777e78]">{locale === "ar" ? "المتطلبات تختلف حسب الجنسية والوجهة وتتغير. لا نقدم ضماناً للموافقة ولا نمثل جهة رسمية." : "Requirements vary and change. Sakani is not an official authority and cannot guarantee approval."}</p></aside>
          </div>}
          {key === "universities" && <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_.85fr]">
            <form action={`/${locale}/requests/new`} method="get" className="grid gap-4 sm:grid-cols-2"><input type="hidden" name="service" value="universities"/><label className="grid gap-2 text-xs font-bold">{locale === "ar" ? "بلد الدراسة" : "STUDY DESTINATION"}<input name="country" placeholder="Ethiopia" className="rounded-xl border border-[#e2e4de] bg-[#faf9f6] p-3.5 text-sm font-normal"/></label><label className="grid gap-2 text-xs font-bold">{locale === "ar" ? "الدرجة العلمية" : "DEGREE"}<select name="degree" className="rounded-xl border border-[#e2e4de] bg-[#faf9f6] p-3.5 text-sm"><option>Bachelor</option><option>Master</option><option>PhD</option><option>Language course</option></select></label><label className="grid gap-2 text-xs font-bold sm:col-span-2">{locale === "ar" ? "التخصص المطلوب" : "FIELD OF STUDY"}<input name="major" placeholder="Business, Engineering, Medicine..." className="rounded-xl border border-[#e2e4de] bg-[#faf9f6] p-3.5 text-sm font-normal"/></label><button className="rounded-full bg-[#202725] px-5 py-3.5 font-bold text-white sm:col-span-2">{locale === "ar" ? "ابدأ ملف التقديم" : "Start my application"}</button></form>
            <aside className="rounded-3xl bg-[#202725] p-6 text-white"><p className="text-xs font-bold tracking-widest text-[#e4c77f]">{locale === "ar" ? "ملف الطالب" : "STUDENT APPLICATION"}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full w-1/4 rounded-full bg-[#c6a45b]"/></div><p className="mt-2 text-xs text-[#d4d9d5]">{locale === "ar" ? "مثال على تقدم الملف: 25٪" : "Illustrative profile progress: 25%"}</p><div className="mt-6 grid gap-3">{(locale === "ar" ? ["البيانات الشخصية","المؤهلات والسجل الأكاديمي","اختيار الجامعة والبرنامج","رفع الوثائق ومراجعة الطلب"] : ["Personal profile","Academic history","Institution and programme","Documents and review"]).map((x,i)=><div key={x} className="flex items-center gap-3 rounded-xl bg-white/10 p-3 text-sm"><span className="text-[#e4c77f]">{i===0?"✓":String(i+1).padStart(2,"0")}</span>{x}</div>)}</div><p className="mt-5 text-xs leading-6 text-[#d4d9d5]">{locale === "ar" ? "هذه واجهة توضيحية؛ لا يوجد إرسال إلكتروني للجامعات أو رفع مستندات في هذه المرحلة." : "Preview only: university submission and document upload are not connected yet."}</p></aside>
          </div>}
          {key === "visitUmrah" && <div className="p-6 sm:p-8">
            <div className="grid gap-4 md:grid-cols-3">{[{n:"01",t:locale==="ar"?"الرحلة":"TRAVEL",d:locale==="ar"?"الذهاب والعودة وعدد المعتمرين":"Dates and traveller count"},{n:"02",t:locale==="ar"?"الإقامة":"STAY",d:locale==="ar"?"مكة والمدينة ومستوى الفندق":"Makkah, Madinah and hotel level"},{n:"03",t:locale==="ar"?"الخدمات":"SERVICES",d:locale==="ar"?"النقل والإرشاد والمساندة":"Transfers and assistance"}].map(x=><div key={x.n} className="rounded-2xl border border-[#e7e1d6] p-5"><span className="text-xs font-bold text-[#a47f37]">{x.n}</span><h3 className="mt-3 font-bold">{x.t}</h3><p className="mt-2 text-sm leading-6 text-[#737b75]">{x.d}</p></div>)}</div>
            <form action={`/${locale}/requests/new`} method="get" className="mt-5 grid gap-4 rounded-3xl bg-[#f7f5ef] p-5 sm:grid-cols-2 sm:p-7"><input type="hidden" name="service" value="visitUmrah"/><label className="grid gap-2 text-xs font-bold">{locale==="ar"?"نوع الرحلة":"TRIP TYPE"}<select name="tripType" className="rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm"><option value="umrah">Umrah</option><option value="visit">Visit</option></select></label><label className="grid gap-2 text-xs font-bold">{locale==="ar"?"عدد المسافرين":"TRAVELLERS"}<input name="travellers" type="number" min="1" defaultValue="1" className="rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm"/></label><label className="grid gap-2 text-xs font-bold">{locale==="ar"?"تاريخ السفر المتوقع":"EXPECTED DEPARTURE"}<input name="departure" type="date" className="rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm"/></label><label className="grid gap-2 text-xs font-bold">{locale==="ar"?"مدة الإقامة (ليالٍ)":"NIGHTS"}<input name="nights" type="number" min="1" placeholder="7" className="rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm"/></label><button className="rounded-full bg-[#c6a45b] px-5 py-3.5 font-bold text-[#202725] sm:col-span-2">{locale==="ar"?"اطلب برنامجاً مناسباً":"Request a suitable itinerary"}</button></form>
            <p className="mt-4 text-xs leading-6 text-[#777e78]">{locale==="ar"?"لا توجد باقات أو أسعار مؤكدة معروضة قبل ربط الموردين والتحقق من متطلبات التصاريح الرسمية.":"No confirmed packages or prices are shown until suppliers and official permit requirements are verified."}</p>
          </div>}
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
      <footer className="border-t border-[#e5dfd4] px-5 py-7 text-center text-xs text-[#777d78]">{ui.back} · Sakani</footer>
    </main>
  );
}
