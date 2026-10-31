import { useLang } from "../../i18n/LangContext";
import "./LangToggle.css";

/**
 * تذكرة اللغة: "EN" في العربي و"ع" في الإنجليزي (اسم اللغة التانية بلغتها).
 * الاسم المقروء = الكلام الظاهر + "التحويل للـ…" مخفي، الاتنين بلغة اللغة التانية (lang) — من غير aria-label
 * عشان الاسم يحتوي الكلام الظاهر (WCAG 2.5.3 / Lighthouse label-content-name-mismatch، REVIEW-2 G-47)
 */
export default function LangToggle() {
  const { lang, toggle, t } = useLang();
  const next = lang === "ar" ? "en" : "ar";
  return (
    <button type="button" className="lang-toggle" onClick={toggle} lang={next}>
      <span>{t("nav.langShort")}</span>
      <span className="visually-hidden"> {t("nav.switchLang")}</span>
    </button>
  );
}
