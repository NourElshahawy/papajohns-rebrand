import { useState } from "react";
import { useLang } from "../../i18n/LangContext";
import { menuCategories } from "../../routes";
import { menuItems } from "../../data/menu";
import { useHorizontalScroller } from "../../hooks/useHorizontalScroller";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import ScrollArrows from "../ScrollArrows/ScrollArrows";
import "./MenuSection.css";

/** المنيو (غير البيتزا) — تابات بالأقسام، والكروت في شريط أفقي جوه التاب (src/data/menu.js). */
export default function MenuSection() {
  const { t } = useLang();
  const [cat, setCat] = useState(menuCategories[0].id);
  const items = menuItems[cat] ?? [];
  const scroller = useHorizontalScroller();
  const egp = t("common.egp");

  return (
    <StackPage id="menu" className="menu-section" labelledBy="menu-title">
      <div className="container">
        <SectionHeading id="menu-title" title={t("menu.title")} subtitle={t("menu.subtitle")} />

        <div className="menu-section__tabs" role="tablist" aria-label={t("menu.title")}>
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
              {t(c.key)}
            </button>
          ))}
        </div>

        <div id="menu-panel" role="tabpanel" aria-labelledby={`menu-tab-${cat}`}>
          <ScrollArrows scroller={scroller} prevLabel={t("common.prev")} nextLabel={t("common.next")} arrowsTop="96px">
            {/* key = التاب: شريط جديد بيبدأ من أوله */}
            <ul key={cat} className="menu-section__track scroll-arrows__track" {...scroller.trackProps}>
              {items.map((item) => (
                <li key={item.id} className="menu-section__card">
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
                  <div className="menu-section__body">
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
                </li>
              ))}
            </ul>
          </ScrollArrows>
        </div>
      </div>
    </StackPage>
  );
}
