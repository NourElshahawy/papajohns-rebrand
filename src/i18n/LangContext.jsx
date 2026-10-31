import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { strings } from "./strings";

const LangContext = createContext(null);
const STORAGE_KEY = "pj-lang";

function readInitialLang() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl === "ar" || fromUrl === "en") return fromUrl;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    /* localStorage ممكن يكون متقفل */
  }
  return "ar";
}

/** بيلف الموقع كله: اللغة + الاتجاه + دالة t() للنصوص. */
export function LangProvider({ children }) {
  const [lang, setLang] = useState(readInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    // العنوان والوصف باللغة الحالية (index.html فيه نسخة العربي للـcrawlers من غير JS)
    document.title = strings.meta.title[lang];
    document.querySelector('meta[name="description"]')?.setAttribute("content", strings.meta.description[lang]);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const toggle = useCallback(() => setLang((l) => (l === "ar" ? "en" : "ar")), []);

  const value = useMemo(() => {
    /** t("nav.home") أو t(obj بيحتوي {ar, en}) */
    const t = (key) => {
      const node = typeof key === "string" ? key.split(".").reduce((o, k) => o?.[k], strings) : key;
      if (!node) return typeof key === "string" ? key : "";
      return node[lang] ?? node.ar ?? "";
    };
    return { lang, dir: lang === "ar" ? "rtl" : "ltr", isRtl: lang === "ar", setLang, toggle, t };
  }, [lang, toggle]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside <LangProvider>");
  return ctx;
}
