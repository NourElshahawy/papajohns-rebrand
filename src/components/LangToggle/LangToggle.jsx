import { useLang } from "../../i18n/LangContext";
import "./LangToggle.css";

export default function LangToggle() {
  const { lang, toggle } = useLang();
  const next = lang === "ar" ? "English" : "العربية";
  return (
    <button type="button" className="lang-toggle" onClick={toggle} aria-label={`Switch to ${next}`}>
      <span className="lang-toggle__dot" />
      {next}
    </button>
  );
}
