
import type { Locale } from "./config";
import ar from "./dictionaries/ar.json";
import en from "./dictionaries/en.json";
import am from "./dictionaries/am.json";

export type Dictionary = typeof ar;
const dictionaries: Record<Locale, Dictionary> = { ar, en, am };
export const getDictionary = (l: Locale): Dictionary => dictionaries[l];
