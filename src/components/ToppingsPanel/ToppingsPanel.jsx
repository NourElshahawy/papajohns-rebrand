import { useEffect, useRef, useState } from "react";
import { useLang } from "../../i18n/LangContext";
import { toppingCategories, toppings } from "../../data/toppings";
import ToppingChip from "../ToppingChip/ToppingChip";
import "./ToppingsPanel.css";

export default function ToppingsPanel({ selected, onToggle, onDrop, onDragState }) {
  const { t, lang } = useLang();
  // الموبايل: صف التابات بيعمل scroll بالعرض — فيد على ناحية الـend لما فيه تابات لسه (REVIEW E3)
  const tabsRef = useRef(null);
  const [tabsMore, setTabsMore] = useState(false);
  const checkTabs = () => {
    const el = tabsRef.current;
    if (!el) return;
    const left = Math.abs(el.scrollLeft); // RTL: scrollLeft سالب
    setTabsMore(el.scrollWidth - el.clientWidth - left > 4);
  };
  // عرض التابات بيتغير مع اللغة → نقيس تاني
  useEffect(() => {
    checkTabs();
    window.addEventListener("resize", checkTabs);
    return () => window.removeEventListener("resize", checkTabs);
    // checkTabs بتقرا الـref بس
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  const [cat, setCat] = useState("sauce");
  const list = toppings.filter((x) => x.category === cat && x.available !== false);

  return (
    <div className="toppings-panel">
      <h2 className="toppings-panel__title">{t("builder.ingredients")}</h2>
      <p className="toppings-panel__hint toppings-panel__hint--drag">{t("builder.dragHint")}</p>
      <p className="toppings-panel__hint toppings-panel__hint--tap">{t("builder.tapHint")}</p>

      <div
        ref={tabsRef}
        className={`toppings-panel__tabs ${tabsMore ? "has-more" : ""}`}
        role="tablist"
        aria-label={t("builder.ingredients")}
        onScroll={checkTabs}
      >
        {toppingCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            id={`toppings-tab-${c.id}`}
            aria-selected={cat === c.id}
            aria-controls="toppings-grid"
            className={`toppings-panel__tab ${cat === c.id ? "is-active" : ""}`}
            onClick={() => setCat(c.id)}
          >
            {c.name[lang]}
          </button>
        ))}
      </div>

      <div id="toppings-grid" className="toppings-panel__grid" role="tabpanel" aria-labelledby={`toppings-tab-${cat}`}>
        {list.map((topping) => (
          <ToppingChip
            key={topping.id}
            topping={topping}
            selected={selected.includes(topping.id)}
            onToggle={onToggle}
            onDrop={onDrop}
            onDragState={onDragState}
          />
        ))}
      </div>
    </div>
  );
}
