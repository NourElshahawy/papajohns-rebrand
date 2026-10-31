import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import "./Lightbox.css";

/**
 * عرض صورة بالطول كله (بوسترات العروض). items = [{ id, src, title }].
 * Esc يقفل، ← → بين الصور (حسب اتجاه الصفحة)، الـscroll متقفل وهو مفتوح
 * (html[data-scroll-locked] — useSectionPager بيتجاهل العجلة والكيبورد ساعتها).
 * portal على الـbody: StackPage فيها backdrop-filter وده بيخلّي position: fixed جواها نسبةً ليها.
 */
export default function Lightbox({ items, index, onIndex, onClose }) {
  const { t, isRtl } = useLang();
  const closeRef = useRef(null);
  const item = items[index];
  const go = (dir) => onIndex((index + dir + items.length) % items.length);

  useEffect(() => {
    const html = document.documentElement;
    const prevFocus = document.activeElement;
    html.setAttribute("data-scroll-locked", "");
    closeRef.current?.focus();
    return () => {
      html.removeAttribute("data-scroll-locked");
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(isRtl ? -1 : 1);
      else if (e.key === "ArrowLeft") go(isRtl ? 1 : -1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  return createPortal(
    <motion.div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button ref={closeRef} type="button" className="lightbox__close" onClick={onClose} aria-label={t("common.close")}>
        <span aria-hidden>×</span>
      </button>

      {items.length > 1 && (
        <>
          <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label={t("common.prev")}>
            <span aria-hidden>{isRtl ? "›" : "‹"}</span>
          </button>
          <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label={t("common.next")}>
            <span aria-hidden>{isRtl ? "‹" : "›"}</span>
          </button>
        </>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.figure
          key={item.id}
          className="lightbox__figure"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.18 }}
        >
          <img className="lightbox__img" src={item.src} alt={item.title} />
          <figcaption className="lightbox__caption">
            {item.title}
            <span className="lightbox__count" dir="ltr">
              {index + 1} / {items.length}
            </span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
    </motion.div>,
    document.body,
  );
}
