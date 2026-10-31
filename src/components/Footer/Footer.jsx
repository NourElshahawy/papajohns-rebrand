import { useLang } from "../../i18n/LangContext";
import { sectionLinks } from "../../routes";
import { contact, logoByLang } from "../../data/contact";
import { goToSection } from "../../lib/pager";
import "./Footer.css";

const socials = [
  {
    id: "facebook",
    label: "Facebook",
    href: contact.facebook,
    path: "M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.6V4.46A21 21 0 0 0 14.27 4.3c-2.3 0-3.87 1.4-3.87 3.97v2.23H7.8v3h2.6V21h3.1Z",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: contact.instagram,
    path: "M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2Zm6.1-8.1a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8.1c-.1-1.6-.4-3-1.6-4.1C18.3 2.9 16.9 2.6 15.3 2.5c-1.6-.1-5.1-.1-6.6 0-1.6.1-3 .4-4.1 1.5S3.1 6.5 3 8.1c-.1 1.6-.1 6.2 0 7.8.1 1.6.4 3 1.6 4.1 1.1 1.1 2.5 1.4 4.1 1.5 1.6.1 5.1.1 6.6 0 1.6-.1 3-.4 4.1-1.5 1.1-1.1 1.5-2.5 1.6-4.1.1-1.6.1-6.2 0-7.8Zm-2.1 9.5a3.1 3.1 0 0 1-1.8 1.8c-1.2.5-4.1.4-5.1.4s-3.9.1-5.1-.4a3.1 3.1 0 0 1-1.8-1.8c-.5-1.2-.4-4.1-.4-5.6s-.1-4.4.4-5.6a3.1 3.1 0 0 1 1.8-1.8c1.2-.5 4.1-.4 5.1-.4s3.9-.1 5.1.4a3.1 3.1 0 0 1 1.8 1.8c.5 1.2.4 4.1.4 5.6s.1 4.4-.4 5.6Z",
  },
];

export default function Footer() {
  const { t, lang } = useLang();
  return (
    <footer className="footer">
      <div className="container footer__grid">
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

        <div>
          <h2 className="footer__title">{t("nav.hotline")}</h2>
          <a className="footer__phone" href={`tel:${contact.hotline}`} dir="ltr">
            {contact.hotline}
          </a>
          <h2 className="footer__title footer__title--follow">{t("footer.follow")}</h2>
          <div className="footer__social">
            {socials.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                  <path fill="currentColor" d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <div className="container">{t("common.rights")}</div>
      </div>
    </footer>
  );
}
