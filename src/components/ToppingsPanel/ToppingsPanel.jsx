import { useState } from "react";
import { useLang } from "../../i18n/LangContext";
import { toppingCategories, toppings } from "../../data/toppings";
import ToppingChip from "../ToppingChip/ToppingChip";
import "./ToppingsPanel.css";

export default function ToppingsPanel({ selected, onToggle, onDrop, onDragState }) {
  const { t, lang } = useLang();
  const [cat, setCat] = useState("sauce");
  const list = toppings.filter((x) => x.category === cat && x.available !== false);

  return (
    <div className="toppings-panel">
      <h2 className="toppings-panel__title">{t("builder.ingredients")}</h2>
      <p className="toppings-panel__hint toppings-panel__hint--drag">{t("builder.dragHint")}</p>
      <p className="toppings-panel__hint toppings-panel__hint--tap">{t("builder.tapHint")}</p>

      <div className="toppings-panel__tabs" role="tablist" aria-label={t("builder.ingredients")}>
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
