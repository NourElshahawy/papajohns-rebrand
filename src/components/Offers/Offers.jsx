import { Suspense, lazy, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { offers } from "../../data/offers";
import { useHorizontalScroller } from "../../hooks/useHorizontalScroller";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { IN_VIEW, dropProps } from "../../lib/drop";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import ScrollArrows from "../ScrollArrows/ScrollArrows";
import { loadLightbox } from "../../lib/lazyChunks";

const Lightbox = lazy(loadLightbox);
import "./Offers.css";

/** لكل بوستر: ميل ثابت (−6..6°) وحجم (200–240px نسبةً لـ220) — "صور" متلزقة على التلاجة مش grid */
const TILT = [-5, 3, -2, 6, -4, 2, -6];
/** تفاوت بسيط في الحجم (±6%) — أكبر من كده الصفين مايتلمّوش في الباب */
const SIZE = [1.04, 0.96, 1.06, 0.95, 1.03, 0.97, 1.05];
const MAGNET = ["red", "white", "red", "red", "white", "red", "white"];

const HOVER = { y: -6, rotate: 0, transition: { type: "spring", stiffness: 380, damping: 24 } };

/**
 * العروض = باب تلاجة (public/bg/fridge) بيدخل من ناحية الـstart، والبوسترات متلزقة عليه زي صور بولارويد
 * بمغناطيس، صفين متداخلين على ~85% من عرض الباب. تاج "العروض" برّه الباب: على الرخامة فوق ركن الـstart
 * وراكب على حافته 12px. البوستر بيقع على الباب واحد ورا التاني. الضغط → Lightbox.
 * موبايل/تابلت (≤960px): التلاجة بعرض الشاشة والبوسترات صف واحد بيتسحب (useHorizontalScroller).
 */
export default function Offers() {
  const { t, isRtl } = useLang();
  // تابلت وموبايل: صف بيتسحب (4 بوسترات في صف مايتلمّوش في عرض تابلت)
  const mobile = useMediaQuery("(max-width: 960px)");
  const scroller = useHorizontalScroller();
  const [open, setOpen] = useState(null); // index جوه posters
  const posters = offers.filter((o) => o.image).map((o) => ({ id: o.id, src: o.image, title: t(o.name) }));

  const poster = (o, i) => {
    const posterIndex = posters.findIndex((p) => p.id === o.id);
    return (
      <m.li
        key={o.id}
        className="offers__item"
        style={{ "--poster-scale": SIZE[i % SIZE.length] }}
        {...dropProps(i, 0.09, { rotate: TILT[i % TILT.length] })}
        whileHover={HOVER}
      >
        <span className={`offers__magnet offers__magnet--${MAGNET[i % MAGNET.length]}`} aria-hidden />
        <button
          type="button"
          className="offers__card"
          onClick={posterIndex > -1 ? () => setOpen(posterIndex) : undefined}
          onPointerEnter={loadLightbox}
          onFocus={loadLightbox}
          disabled={posterIndex < 0}
        >
          {o.image && (
            <img className="offers__img" src={o.image} alt="" loading="lazy" decoding="async" width="800" height="1132" />
          )}
          <span className="offers__name">{t(o.name)}</span>
        </button>
      </m.li>
    );
  };

  return (
    <StackPage id="offers" className="offers" labelledBy="offers-title">
      <m.div
        className="offers__fridge"
        initial={{ x: isRtl ? "45vw" : "-45vw", opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={IN_VIEW}
        transition={{ type: "spring", stiffness: 90, damping: 18 }}
      >
        <SectionHeading id="offers-title" title={t("offers.title")} subtitle={t("offers.subtitle")} />

        {mobile ? (
          <ScrollArrows scroller={scroller} prevLabel={t("common.prev")} nextLabel={t("common.next")}>
            <ul className="offers__row offers__row--scroll scroll-arrows__track" aria-labelledby="offers-title" {...scroller.trackProps}>
              {offers.map(poster)}
            </ul>
          </ScrollArrows>
        ) : (
          <div className="offers__door">
            <ul className="offers__row" aria-labelledby="offers-title">
              {offers.slice(0, 4).map((o, i) => poster(o, i))}
            </ul>
            <ul className="offers__row offers__row--second" aria-labelledby="offers-title">
              {offers.slice(4).map((o, i) => poster(o, i + 4))}
            </ul>
          </div>
        )}
      </m.div>

      <AnimatePresence>
        {open !== null && (
          <Suspense fallback={null}>
            <Lightbox items={posters} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
          </Suspense>
        )}
      </AnimatePresence>
    </StackPage>
  );
}
