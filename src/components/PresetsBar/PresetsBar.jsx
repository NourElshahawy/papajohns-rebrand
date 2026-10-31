import { useLang } from "../../i18n/LangContext";
import { pizzas } from "../../data/pizzas";
import { toppingById } from "../../data/toppings";
import { useHorizontalScroller } from "../../hooks/useHorizontalScroller";
import ScrollArrows from "../ScrollArrows/ScrollArrows";
import "./PresetsBar.css";

/**
 * البيتزا اللي ليها مكونات — من غير الفاميلي ميكس، ومن غير اللي مخفية (available: false زي تشيز برجر)
 * أو فيها مكوّن مش متاح (buffalo).
 */
const presets = pizzas.filter(
  (p) =>
    !p.familyOnly &&
    p.available !== false &&
    p.ingredients.length > 0 &&
    p.ingredients.every((id) => toppingById[id]?.available !== false),
);

/**
 * شريط "وصفات جاهزة" تحت العجينة. الـthumbnails صور جاهزة 96px (public/presets/<id>.webp) بترسمها
 * scripts/optimize-images.mjs بنفس أماكن القطع — مش Pizza components (كانت بتنزّل ~15MB صور طبقات).
 */
export default function PresetsBar({ activeId, onSelect }) {
  const { t, lang } = useLang();
  // العجلة الرأسية بتحرك الشريط هنا (جوه الـbuilder) — في الأقسام التانية العجلة للـpager
  const scroller = useHorizontalScroller({ wheel: true });

  return (
    <div className="presets-bar">
      <h2 className="presets-bar__title" id="presets-title">
        {t("builder.presets")}
      </h2>
      <ScrollArrows
        scroller={scroller}
        prevLabel={t("builder.presetsPrev")}
        nextLabel={t("builder.presetsNext")}
        arrowsTop="calc(var(--sp-1) + 32px)"
      >
        <ul className="presets-bar__list scroll-arrows__track" aria-labelledby="presets-title" {...scroller.trackProps}>
          {presets.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={`presets-bar__item ${activeId === p.id ? "is-active" : ""}`}
                title={p.name[lang]}
                aria-pressed={activeId === p.id}
                onClick={() => onSelect(p.id)}
                draggable={false}
              >
                <img
                  className="presets-bar__thumb"
                  src={`/presets/${p.id}.webp`}
                  alt=""
                  width="96"
                  height="96"
                  decoding="async"
                  draggable={false}
                />
                <span className="presets-bar__name">{(p.shortName ?? p.name)[lang]}</span>
              </button>
            </li>
          ))}
        </ul>
      </ScrollArrows>
    </div>
  );
}
