import { motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { sectionLinks } from "../../routes";
import { contact, logoByLang } from "../../data/contact";
import { goToSection } from "../../lib/pager";
import { DROP } from "../../lib/drop";
import { useDaylightControl } from "../../hooks/useDaylight";
import "./Footer.css";

/** أيقونات السوشيال مرسومة بالطباشير (stroke بس) */
const socials = [
  {
    id: "facebook",
    label: "Facebook",
    href: contact.facebook,
    icon: <path d="M14 21v-7h3l.5-3.5H14V8.6c0-1 .4-1.7 1.7-1.7H18V3.8c-.4-.1-1.6-.2-3-.2-3 0-4.6 1.8-4.6 4.7v2.2H7.5V14h2.9v7" />,
  },
  {
    id: "instagram",
    label: "Instagram",
    href: contact.instagram,
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" />
      </>
    ),
  },
];

/**
 * الفوتر = سبورة طباشير في آخر الترابيزة: إطار خشب، اللينكات والخط الساخن مكتوبين بالطباشير،
 * خط متعرّج تحت "تابعنا"، وحتة طباشير وأستيكة على الحافة اللي تحت.
 */
export default function Footer() {
  const { t, lang } = useLang();
  const daylight = useDaylightControl();
  const dark = daylight.mode === "evening" || daylight.mode === "night";
  return (
    <motion.footer className="footer" {...DROP}>
      <div className="footer__board">
        <div className="footer__brand">
          <img className="footer__logo" src={logoByLang[lang]} alt={t("brand")} width="209" height="88" loading="lazy" />
          <p className="footer__tagline">{t("tagline")}</p>
        </div>

        <nav aria-label={t("footer.sections")}>
          <h2 className="footer__title">{t("footer.sections")}</h2>
          <ul className="footer__links">
            {sectionLinks.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={(e) => goToSection(e, s.id)}>
                  {t(s.key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__contact">
          <h2 className="footer__title">{t("nav.hotline")}</h2>
          <a className="footer__phone" href={`tel:${contact.hotline}`} dir="ltr">
            {contact.hotline}
          </a>
          <h2 className="footer__title footer__title--follow">
            {t("footer.follow")}
            <svg className="footer__underline" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 7c14-4 26 3 40-1s25-4 38 0 24 3 38-2" />
            </svg>
          </h2>
          <div className="footer__social">
            {socials.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
                  {s.icon}
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__rights">{t("common.rights")}</p>
          {/* "جرّب الإضاءة": تلقائي → الصبح → الضهر → المغرب → بالليل (للعرض) */}
          <button type="button" className="footer__daylight" onClick={daylight.cycle}>
            <svg className="footer__daylight-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              {dark ? (
                <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
              ) : (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
                </>
              )}
            </svg>
            <span>
              {t("daylight.try")}: {t(`daylight.${daylight.override ?? "auto"}`)}
            </span>
          </button>
          <a
            className="footer__credit"
            href={`${contact.creditWhatsapp}?text=${encodeURIComponent(t("footer.creditMessage"))}`}
            target="_blank"
            rel="noreferrer"
          >
            <svg className="footer__credit-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M4 20l1.3-4A8.3 8.3 0 1 1 8.4 19z" />
              <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 1c-1.3-.5-2.4-1.6-2.9-2.9l1-1-1-2z" />
            </svg>
            <span>{t("footer.credit")}</span>
            <svg className="footer__underline footer__credit-line" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 7c14-4 26 3 40-1s25-4 38 0 24 3 38-2" />
            </svg>
          </a>
        </div>
      </div>

      {/* الحافة اللي تحت + طباشير وأستيكة */}
      <div className="footer__ledge" aria-hidden>
        <span className="footer__chalk" />
        <span className="footer__eraser" />
      </div>
    </motion.footer>
  );
}
