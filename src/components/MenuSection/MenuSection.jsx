import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { menuCategories } from "../../routes";
import { menuItems } from "../../data/menu";
import { useHorizontalScroller } from "../../hooks/useHorizontalScroller";
import { DROP } from "../../lib/drop";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import ScrollArrows from "../ScrollArrows/ScrollArrows";
import "./MenuSection.css";

/** لكل طبق إزاحة وميل ثابتين (±8px، ±2°) عشان مايتقريش grid */
const JITTER_Y = [0, 8, -6, 4, -8, 6, -2, 7, -5, 3, -7, 5];
const TILT = [-2, 1.5, -1, 2, -1.5, 0.5, 1, -2, 2, -0.5, 1.5, -1];

/**
 * المنيو = أطباق على الرخامة. التابات = تذاكر طلب متشبّكة فوق. كل صنف = طبق سيراميك (CSS) والصورة جوّاه
 * مقصوصة دايرة، وتاج كرافت متعلق تحته (الاسم + الوصف بخط اليد + السعر أو المقاسات).
 * الأطباق صفين بيتسحبوا أفقي لو الصنف كتير. تغيير التاب: الأطباق تخرج ناحية الـend والجديدة تدخل من الـstart.
 */
export default function MenuSection() {
  const { t, isRtl } = useLang();
  const [cat, setCat] = useState(menuCategories[0].id);
  const items = menuItems[cat] ?? [];
  const scroller = useHorizontalScroller();
  const egp = t("common.egp");
  const startX = isRtl ? 140 : -140; // ناحية الـstart

  const plate = {
    hidden: { opacity: 0, x: startX },
    show: (i) => ({
      opacity: 1,
      x: 0,
      rotate: TILT[i % TILT.length],
      transition: { type: "spring", stiffness: 220, damping: 22, delay: i * 0.04 },
    }),
    exit: (i) => ({ opacity: 0, x: -startX, transition: { duration: 0.22, ease: "easeIn", delay: i * 0.04 } }),
  };

  return (
    <StackPage id="menu" className="menu-section" labelledBy="menu-title">
      <div className="container">
        <SectionHeading id="menu-title" title={t("menu.title")} subtitle={t("menu.subtitle")} />

        <motion.div className="menu-section__tabs" role="tablist" aria-label={t("menu.title")} {...DROP}>
          {menuCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              id={`menu-tab-${c.id}`}
              aria-selected={cat === c.id}
              aria-controls="menu-panel"
              className={`menu-section__tab ${cat === c.id ? "is-active" : ""}`}
              onClick={() => setCat(c.id)}
            >
              <span className="menu-section__clip" aria-hidden />
              {t(c.key)}
            </button>
          ))}
        </motion.div>

        <div id="menu-panel" role="tabpanel" aria-labelledby={`menu-tab-${cat}`}>
          <ScrollArrows scroller={scroller} prevLabel={t("common.prev")} nextLabel={t("common.next")}>
            <AnimatePresence mode="wait" initial={false}>
              {/* key = التاب: الأطباق القديمة تخرج قبل ما الجديدة تدخل، والشريط يبدأ من أوله */}
              <motion.ul
                key={cat}
                className="menu-section__table scroll-arrows__track"
                initial="hidden"
                whileInView="show"
                exit="exit"
                viewport={{ once: true, amount: 0.2 }}
                {...scroller.trackProps}
              >
                {items.map((item, i) => (
                  <motion.li
                    key={item.id}
                    className="menu-section__item"
                    style={{ "--jitter-y": `${JITTER_Y[i % JITTER_Y.length]}px` }}
                    custom={i}
                    variants={plate}
                  >
                    <div className="menu-section__plate">
                      <img
                        className="menu-section__img"
                        src={item.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width="450"
                        height="300"
                        draggable={false}
                      />
                    </div>
                    <div className="menu-section__tag">
                      <h3 className="menu-section__name">{t(item.name)}</h3>
                      {item.description && <p className="menu-section__desc">{t(item.description)}</p>}
                      {item.sizes ? (
                        <ul className="menu-section__sizes">
                          {item.sizes.map((s) => (
                            <li key={s.label.en} className="menu-section__size">
                              {t(s.label)} <strong>{s.price}</strong>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="menu-section__price">
                          {item.price} <small>{egp}</small>
                        </p>
                      )}
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </ScrollArrows>
        </div>
      </div>
    </StackPage>
  );
}
