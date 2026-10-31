import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { sectionLinks } from "../../routes";
import { contact, logoByLang } from "../../data/contact";
import { currentPage, getPages, goToSection } from "../../lib/pager";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import LangToggle from "../LangToggle/LangToggle";
import "./Header.css";

/** ميل كل تذكرة على الشريط (بالترتيب)؛ اللوجو −2° ثابت */
const TILTS = [-2.5, 1.5, -1, 2, -1.5, 1];
const tiltAt = (i) => TILTS[i % TILTS.length];

const SWING = { type: "spring", stiffness: 300, damping: 10 };
const DROP = { type: "spring", stiffness: 420, damping: 22 };
/** التذاكر بتنزل على الشريط بعد ما العجينة تستقر */
const ENTRANCE_DELAY = 0.6;
const ENTRANCE_STEP = 0.06;

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.54-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"
      />
    </svg>
  );
}

/**
 * تذكرة ورق متعلقة على الشريط بمشبك. الميل ثابت (tilt) والمحور عند المشبك (فوق في النص).
 * hover/focus جوّاها → بتتمرجح لـtilt±2° وترجع. active → بتنزل 3px وعليها ختم ✓.
 * index = ترتيب نزولها على الشريط أول ما الصفحة تفتح.
 */
function Ticket({ tilt, index, active = false, variant = "", children }) {
  const [swing, setSwing] = useState(false);
  const dir = index % 2 ? -1 : 1;
  return (
    <motion.li
      className="header__slot"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ ...DROP, delay: ENTRANCE_DELAY + index * ENTRANCE_STEP }}
    >
      <motion.div
        className={`header__ticket ${variant ? `header__ticket--${variant}` : ""} ${active ? "is-active" : ""}`}
        style={{ originX: 0.5, originY: 0 }}
        initial={false}
        animate={{ rotate: tilt + (swing ? 2 * dir : 0), y: active ? 3 : 0 }}
        transition={{ rotate: SWING, y: DROP }}
        onPointerEnter={() => setSwing(true)}
        onPointerLeave={() => setSwing(false)}
        onFocus={() => setSwing(true)}
        onBlur={() => setSwing(false)}
      >
        <span className="header__clip" aria-hidden />
        {children}
        <AnimatePresence>
          {active && (
            <motion.span
              className="header__stamp"
              aria-hidden
              initial={{ opacity: 0, scale: 1.8 }}
              animate={{ opacity: 0.7, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 16 }}
            >
              ✓
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.li>
  );
}

/** القسم الظاهر (id) — للتذكرة النشطة */
function useActiveSection() {
  const [active, setActive] = useState("builder");
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setActive(getPages()[currentPage()]?.id ?? "builder"));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return active;
}

/**
 * الهيدر = شريط التذاكر في المطبخ: شريط ستانلس رفيع فوق، وكل لينك تذكرة ورق متعلقة عليه.
 * اللوجو تذكرة حمرا، الخط الساخن تذكرة خضرا، اللغة تذكرة صغيرة. الخلفية الكريمي بتظهر بعد أول scroll.
 * موبايل: اللوجو + الخط الساخن + تذكرة "المنيو ☰" — الضغط عليها بينزّل باقي التذاكر في عمود تحتها
 * (focus trap، Esc وضغطة برّه بيقفلوا).
 */
export default function Header() {
  const { t, lang } = useLang();
  const mobile = useMediaQuery("(max-width: 900px)");
  const [menuOpen, setOpen] = useState(false);
  const open = menuOpen && mobile; // على الديسكتوب مفيش منيو تتفتح
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const activeId = useActiveSection();
  const close = () => setOpen(false);

  // منيو الموبايل: Tab بيلف جوّاه، Esc وضغطة برّه بيقفلوه، والفوكس يرجع لتذكرة المنيو (REVIEW G4)
  useFocusTrap(headerRef, { active: open, onEscape: close, initialFocus: ".header__drop .header__link" });
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !headerRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id) => (e) => {
    goToSection(e, id);
    close();
  };

  const sectionTickets = (offset) =>
    sectionLinks.map((s, i) => (
      <Ticket key={s.id} tilt={tiltAt(i)} index={offset + i} active={activeId === s.id}>
        <a href={`#${s.id}`} className="header__link" aria-current={activeId === s.id ? "location" : undefined} onClick={go(s.id)}>
          {t(s.key)}
        </a>
      </Ticket>
    ));

  const langTicket = (index) => (
    <Ticket key="lang" tilt={tiltAt(index)} index={index} variant="lang">
      <LangToggle />
    </Ticket>
  );

  const hotlineTicket = (index) => (
    <Ticket key="hotline" tilt={tiltAt(index)} index={index} variant="hotline">
      <a className="header__phone-wa" href={contact.whatsappUrl} target="_blank" rel="noreferrer" aria-label={t("nav.whatsapp")}>
        <WhatsAppIcon />
      </a>
      <a className="header__phone-num" href={`tel:${contact.hotline}`} aria-label={`${t("nav.call")} ${contact.hotline}`} dir="ltr">
        {contact.hotline}
      </a>
    </Ticket>
  );

  return (
    <header ref={headerRef} className={`header ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <div className="header__rail" aria-hidden />

      <ul className="header__inner">
        <Ticket tilt={-2} index={0} variant="logo">
          <a href="#builder" className="header__logo" onClick={go("builder")} aria-label={t("brand")}>
            <img src={logoByLang[lang]} alt="" width="209" height="88" />
          </a>
        </Ticket>

        {mobile ? (
          <>
            <li className="header__spacer" aria-hidden />
            {hotlineTicket(1)}
            <Ticket tilt={tiltAt(2)} index={2} variant="menu" active={false}>
              <button
                type="button"
                className="header__menu-btn"
                aria-expanded={open}
                aria-controls="header-nav"
                onClick={() => setOpen((v) => !v)}
              >
                {t("nav.menuTicket")} <span aria-hidden>☰</span>
              </button>
            </Ticket>
          </>
        ) : (
          <>
            <li className="header__nav">
              <nav id="header-nav" aria-label={t("nav.primary")}>
                <ul className="header__links">{sectionTickets(1)}</ul>
              </nav>
            </li>
            {hotlineTicket(sectionLinks.length + 1)}
            {langTicket(sectionLinks.length + 2)}
          </>
        )}
      </ul>

      {/* موبايل: باقي التذاكر بتنزل من الشريط في عمود */}
      {mobile && (
        <AnimatePresence>
          {open && (
            <motion.nav
              id="header-nav"
              key="drop"
              className="header__drop"
              aria-label={t("nav.primary")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { delay: 0.25, duration: 0.15 } }}
            >
              <motion.ul
                className="header__drop-list"
                initial="up"
                animate="down"
                exit="up"
                variants={{
                  down: { transition: { staggerChildren: 0.05 } },
                  up: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
                }}
              >
                {[...sectionLinks.map((s) => ({ id: s.id, key: s.key })), { id: "lang" }].map((item, i) => (
                  <motion.li
                    key={item.id}
                    className={`header__drop-item header__ticket ${item.id === "lang" ? "header__ticket--lang" : ""} ${activeId === item.id ? "is-active" : ""}`}
                    style={{ originY: 0, rotate: tiltAt(i) }}
                    variants={{ up: { y: -36, opacity: 0 }, down: { y: 0, opacity: 1, transition: DROP } }}
                  >
                    <span className="header__clip" aria-hidden />
                    {item.id === "lang" ? (
                      <LangToggle />
                    ) : (
                      <a
                        href={`#${item.id}`}
                        className="header__link"
                        aria-current={activeId === item.id ? "location" : undefined}
                        onClick={go(item.id)}
                      >
                        {t(item.key)}
                      </a>
                    )}
                    {activeId === item.id && (
                      <span className="header__stamp" aria-hidden>
                        ✓
                      </span>
                    )}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.nav>
          )}
        </AnimatePresence>
      )}
    </header>
  );
}
