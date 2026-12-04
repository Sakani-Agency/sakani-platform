
export const locales = ["ar", "en", "am"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";
// Arabic is RTL; English and Amharic are LTR (per project spec).
export const dirOf = (l: Locale): "rtl" | "ltr" => (l === "ar" ? "rtl" : "ltr");
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
