import { useLang } from "../../i18n/LangContext";
import "./LangToggle.css";

/** تذكرة اللغة: "EN" في العربي و"ع" في الإنجليزي (اسم اللغة التانية بلغتها) */
export default function LangToggle() {
  const { lang, toggle, t } = useLang();
  const next = lang === "ar" ? "en" : "ar";
  return (
    <button type="button" className="lang-toggle" onClick={toggle} aria-label={t("nav.switchLang")}>
      <span lang={next}>{t("nav.langShort")}</span>
    </button>
  );
}
