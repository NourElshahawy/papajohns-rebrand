import { m } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { parentSector, sectorPolygon, sectorsOf, unit } from "../../lib/slices";
import "./SlicedPizza.css";

const GAP_PX = 7; // كل شريحة بتبعد عن السنتر على منصفها
const BOXED_GAP_PX = 2; // جوه العلبة بيلزقوا تاني
const SEPARATE = { type: "spring", stiffness: 220, damping: 18 };

/** إزاحة شريحة على منصف زاوية */
const offset = (deg, px) => {
  const [ux, uy] = unit(deg);
  return { x: ux * px, y: uy * px };
};

/** الشريحة الجديدة بتبدأ من مكان الشريحة اللي اتقسمت (قبل آخر قطع) */
function startOffset(cuts, s) {
  const p = parentSector(cuts, s.mid);
  return p.key === "whole" ? { x: 0, y: 0 } : offset(p.mid, GAP_PX);
}

/**
 * البيتزا متقطّعة: دالة صافية في (snapshot, cuts) — نفس المدخلات = نفس الشكل (جاهزة لإعادة بيتزا متشاركة).
 * كل شريحة = نفس الصورة (snapshot) جوه clip-path لقطاع الدايرة، ومتزحزحة لبرّه على منصفها.
 * الشرايح الجديدة بتبدأ من مكان الشريحة اللي اتقسمت (parentSector) وبتتفصل بـspring.
 * boxing = جوه العلبة: كل شريحة بتترفع وتقع في مكانها واحدة ورا التانية (stagger 60ms).
 */
export default function SlicedPizza({ snapshot, cuts, boxing = false, boxDelay = 0 }) {
  const sectors = sectorsOf(cuts);
  const whole = sectors.length === 1;
  const last = cuts[cuts.length - 1];
  const { t } = useLang();

  return (
    <div
      className={`sliced-pizza ${whole ? "sliced-pizza--whole" : ""}`}
      role="img"
      aria-label={whole ? t("builder.pizzaLabelStatic") : t("builder.slicedLabel").replace("{n}", sectors.length)}
    >
      {sectors.map((s, i) => {
        const sep = offset(s.mid, whole ? 0 : GAP_PX);
        const boxed = offset(s.mid, whole ? 0 : BOXED_GAP_PX);
        const lift = (whole ? 0 : 1) * (i % 2 ? -3 : 3);

        return (
          <m.div
            key={s.key}
            className="sliced-pizza__slice"
            initial={last === undefined ? false : startOffset(cuts, s)}
            animate={
              boxing
                ? {
                    x: [sep.x, sep.x * 3, boxed.x],
                    y: [sep.y, sep.y * 3 - 14, boxed.y],
                    rotate: [0, lift, 0],
                    scale: [1, 1.04, 1],
                  }
                : { ...sep, rotate: 0, scale: 1 }
            }
            transition={
              boxing
                ? { duration: 0.55, ease: "easeOut", delay: boxDelay + i * 0.06 }
                : SEPARATE
            }
          >
            <div className="sliced-pizza__clip" style={{ clipPath: sectorPolygon(s) }}>
              <img className="sliced-pizza__img" src={snapshot} alt="" draggable={false} />
            </div>
          </m.div>
        );
      })}
    </div>
  );
}
