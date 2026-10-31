import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { m } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { contact } from "../../data/contact";
import { mapsUrl } from "../../data/branches";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import "./BranchTicket.css";

function PinIcon() {
  return (
    <svg className="branch-ticket__pin" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
      />
    </svg>
  );
}

/**
 * "تذكرة طلب" بيضا بفروع المنطقة: عنوان كل فرع + "افتح في الخرائط" + "اتصل 19277".
 * منطقة من غير فروع منشورة → "اتصل بالخط الساخن لأقرب فرع".
 * sheet = موبايل: bottom sheet فوق الصفحة (portal على الـbody عشان StackPage فيها backdrop-filter).
 * بيقفل بـEsc أو ضغطة برّه (ماعدا أزرار المناطق نفسها — [data-area-trigger] — دي بتبدّل المنطقة).
 * الفوكس بيروح لزرار القفل وTab بيلف جوّاه، ولما يتقفل بيرجع للستيكر/الـchip اللي فتحه (REVIEW G3).
 * الـsheet على الموبايل modal: aria-modal والصفحة ورا متقفلة.
 */
export default function BranchTicket({ area, sheet, onClose }) {
  const { t } = useLang();
  const ref = useRef(null);
  const tel = `tel:${contact.hotline}`;

  useFocusTrap(ref, { onEscape: onClose, initialFocus: ".branch-ticket__close" });

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current?.contains(e.target) || e.target.closest?.("[data-area-trigger]")) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [onClose]);

  useEffect(() => {
    if (!sheet) return undefined;
    const html = document.documentElement;
    html.setAttribute("data-scroll-locked", "");
    return () => html.removeAttribute("data-scroll-locked");
  }, [sheet]);

  const card = (
    <m.div
      ref={ref}
      className={`branch-ticket ${sheet ? "branch-ticket--sheet" : ""}`}
      role="dialog"
      aria-modal={sheet || undefined}
      aria-label={t("branches.branchesIn").replace("{area}", t(area.name))}
      initial={sheet ? { y: "100%" } : { opacity: 0, scale: 0.92, rotate: 2 }}
      animate={sheet ? { y: 0 } : { opacity: 1, scale: 1, rotate: 1 }}
      exit={sheet ? { y: "100%" } : { opacity: 0, scale: 0.92 }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
    >
      <div className="branch-ticket__head">
        <h3 className="branch-ticket__title">{t("branches.branchesIn").replace("{area}", t(area.name))}</h3>
        <button type="button" className="branch-ticket__close" onClick={onClose} aria-label={t("common.close")}>
          <span aria-hidden>×</span>
        </button>
      </div>

      {area.branches.length ? (
        <ul className="branch-ticket__list">
          {area.branches.map((b) => (
            <li key={b.address} className="branch-ticket__row">
              <PinIcon />
              <div className="branch-ticket__info">
                <strong className="branch-ticket__name">{t(b.name)}</strong>
                <p className="branch-ticket__address" lang="ar" dir="rtl">
                  {b.address}
                </p>
                <a className="branch-ticket__maps" href={mapsUrl(b.address)} target="_blank" rel="noreferrer">
                  {t("branches.openMaps")}{" "}
                  <span className="branch-ticket__ext" aria-hidden>
                    ↗
                  </span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="branch-ticket__none">{t("branches.noBranches").replace("{n}", contact.hotline)}</p>
      )}

      <a className="btn btn--primary branch-ticket__call" href={tel}>
        {t("branches.call").replace("{n}", contact.hotline)}
      </a>
    </m.div>
  );

  if (!sheet) return card;
  return createPortal(
    <>
      <m.div
        className="branch-ticket__scrim"
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      {card}
    </>,
    document.body,
  );
}
