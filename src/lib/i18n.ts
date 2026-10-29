import { site } from "../../site.config.mjs";

export type Lang = "tr" | "en";
export const LANGS = site.langs as Lang[];

export function pick<T>(value: T | { en: T; tr: T }, lang: Lang): T {
  if (value && typeof value === "object" && !Array.isArray(value) && "en" in (value as object)) {
    const v = value as { en: T; tr: T };
    return v[lang] ?? v.en;
  }
  return value as T;
}

export const UI = {
  tr: {
    tagline: "Yarış makinelerinin çalışan anatomisi",
    machines: "Makineler",
    about: "Hakkında",
    sources: "Kaynaklar",
    legal: "Yasal",
    theme: "Tema",
    light: "Açık",
    dark: "Koyu",
    open: "Anatomiyi aç",
    specs: "Teknik bilgiler",
    sourcesFor: "Bu sayfanın kaynakları",
    partOf: "Parçası olduğu araç",
    contains: "İçindeki sistem",
    car: "Araç",
    engine: "Motor",
    system: "Sistem",
    unofficial: "Resmî olmayan bir hayran ve eğitim sitesidir. Formula 1, FIA, Ferrari, Williams, BMW, Renault, McLaren, Mercedes-Benz, Brawn GP, Red Bull, Honda veya Audi ile hiçbir bağı yoktur ve onlar tarafından onaylanmamıştır.",
    skip: "İçeriğe geç",
    home: "Ana sayfa",
  },
  en: {
    tagline: "Working anatomy of racing machines",
    machines: "Machines",
    about: "About",
    sources: "Sources",
    legal: "Legal",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    open: "Open the anatomy",
    specs: "Specifications",
    sourcesFor: "Sources for this page",
    partOf: "Part of",
    contains: "Inside it",
    car: "Car",
    engine: "Engine",
    system: "System",
    unofficial: "An unofficial fan and education site. It is not affiliated with, endorsed by or connected to Formula 1, the FIA, Ferrari, Williams, BMW, Renault, McLaren, Mercedes-Benz, Brawn GP, Red Bull, Honda or Audi.",
    skip: "Skip to content",
    home: "Home",
  },
} as const;

export const otherLang = (lang: Lang): Lang => (lang === "tr" ? "en" : "tr");
export const href = (lang: Lang, path = "") => `/${lang}/${path ? `${path.replace(/^\/|\/$/g, "")}/` : ""}`;
