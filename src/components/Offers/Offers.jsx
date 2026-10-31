import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { offers } from "../../data/offers";
import { useHorizontalScroller } from "../../hooks/useHorizontalScroller";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import ScrollArrows from "../ScrollArrows/ScrollArrows";
import Lightbox from "../Lightbox/Lightbox";
import "./Offers.css";

/**
 * العروض — شريط أفقي بالبوسترات (3:4، عرض البوستر كله) والاسم فوق gradient تحت.
 * الضغط على بوستر بيفتحه في Lightbox بالطول كله. من غير صورة → كارت أحمر (مش بيفتح).
 */
export default function Offers() {
  const { t } = useLang();
  const scroller = useHorizontalScroller();
  const [open, setOpen] = useState(null); // index جوه posters
  const posters = offers.filter((o) => o.image).map((o) => ({ id: o.id, src: o.image, title: t(o.name) }));

  return (
    <StackPage id="offers" className="offers" labelledBy="offers-title">
      <div className="container">
        <SectionHeading id="offers-title" title={t("offers.title")} subtitle={t("offers.subtitle")} />
        <ScrollArrows scroller={scroller} prevLabel={t("common.prev")} nextLabel={t("common.next")}>
          <ul className="offers__track scroll-arrows__track" aria-labelledby="offers-title" {...scroller.trackProps}>
            {offers.map((o) => {
              const posterIndex = posters.findIndex((p) => p.id === o.id);
              return (
                <li key={o.id} className="offers__item">
                  <button
                    type="button"
                    className={`offers__card ${o.image ? "offers__card--image" : ""}`}
                    onClick={posterIndex > -1 ? () => setOpen(posterIndex) : undefined}
                    disabled={posterIndex < 0}
                    aria-label={t(o.name)}
                  >
                    {o.image && (
                      <img className="offers__img" src={o.image} alt="" loading="lazy" decoding="async" width="800" height="1132" />
                    )}
                    <span className="offers__caption">
                      <span className="offers__eyebrow">{t("offers.eyebrow")}</span>
                      <span className="offers__name">{t(o.name)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </ScrollArrows>
      </div>

      <AnimatePresence>
        {open !== null && <Lightbox items={posters} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </StackPage>
  );
}
