import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { allAreas, regions } from "../../data/branches";
import BranchTicket from "../BranchTicket/BranchTicket";
import { useSelectedArea } from "../../hooks/useSelectedArea";
import "./BranchesMap.css";

/*
 * إسقاط بسيط lon/lat → إحداثيات الـviewBox (0 0 110 90): كل درجة = 8 وحدات.
 * الخريطة فيزيائية (شمال فوق، شرق يمين) ومابتتعكسش مع اتجاه الصفحة.
 */
const VB_W = 110;
const VB_H = 90;
const project = (lon, lat) => [(lon - 24) * 8, (32 - lat) * 8];

/** مصر مبسطة — [lon, lat] على الحدود بالترتيب */
const EGYPT = [
  [25.1, 31.55], // السلوم
  [27.2, 31.35], // مطروح
  [29.9, 31.2], // الإسكندرية
  [30.4, 31.45], // رشيد
  [31.8, 31.5], // دمياط
  [32.3, 31.25], // بورسعيد
  [34.25, 31.3], // رفح
  [34.9, 29.5], // طابا
  [34.3, 27.9], // شرم الشيخ
  [32.55, 29.95], // السويس
  [33.8, 27.2], // الغردقة
  [34.9, 25.1], // مرسى علم
  [36.9, 22.0], // حلايب
  [25.0, 22.0], // الحدود الجنوبية الغربية
];
const NILE = [
  [32.9, 21.9],
  [32.9, 24.1], // أسوان
  [32.7, 26.0], // الأقصر/قنا
  [31.2, 27.2], // أسيوط
  [30.75, 28.1], // المنيا
  [31.1, 29.07], // بني سويف
  [31.25, 30.05], // القاهرة
];
const DELTA_BRANCHES = [
  [[31.25, 30.05], [30.4, 31.45]],
  [[31.25, 30.05], [31.8, 31.5]],
];

/** خط "مرسوم بالإيد": كل ضلع منحنى بسيط بنقطة تحكم مزحزحة بقيمة ثابتة */
function wobblyPath(points, closed) {
  const pts = points.map(([lon, lat]) => project(lon, lat));
  const segs = closed ? pts.length : pts.length - 1;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < segs; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const wob = (i % 2 ? 1 : -1) * Math.min(1.6, len * 0.06);
    const cx = (x1 + x2) / 2 + (-(y2 - y1) / len) * wob;
    const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * wob;
    d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return closed ? `${d} Z` : d;
}

const OUTLINE_D = wobblyPath(EGYPT, true);
const NILE_D = wobblyPath(NILE, false);
const DELTA_D = DELTA_BRANCHES.map((b) => wobblyPath(b, false));

/** لفّة ثابتة لكل ستيكر بين -4° و4° */
function tilt(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return ((Math.abs(h) % 81) - 40) / 10;
}

const toPct = (r) => {
  const [x, y] = project(r.lon, r.lat);
  return { x: (x / VB_W) * 100, y: (y / VB_H) * 100 };
};

/**
 * "خريطة الفوطة": فوطة مطبخ كاروهات (زي اللي في الخلفية) وعليها مصر مرسومة بالأبيض،
 * 4 نقط بتنبض للمناطق. القاهرة الكبرى مفتوحة من الأول؛ hover/ضغطة على نقطة بتبدّل (وآخر واحدة بتفضل مفتوحة)
 * → المناطق بتطلع ستيكرز جنبها والنقطة تبقى خضرا.
 * تحت: سطر + كل المناطق كـchips (للموبايل والـaccessibility) — الضغط على chip بينوّر النقطة بتاعتها.
 * الضغط على ستيكر أو chip بيفتح BranchTicket بفروع المنطقة (popover جنب الفوطة / bottom sheet على الموبايل).
 */

const SHEET_QUERY = "(max-width: 760px)";

function useIsSheet() {
  const [sheet, setSheet] = useState(() => window.matchMedia(SHEET_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(SHEET_QUERY);
    const on = () => setSheet(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return sheet;
}
export default function BranchesMap() {
  const { t, lang } = useLang();
  // الفوطة عمرها ما تبقى فاضية: القاهرة الكبرى مفتوحة من الأول، وآخر منطقة اتفتحت بتفضل مفتوحة
  const [active, setActive] = useState(regions[0].id);
  const [activeArea, setActiveArea] = useState(null);
  const [ticket, setTicket] = useState(null); // area id
  const { setAreaId } = useSelectedArea();
  const isSheet = useIsSheet();
  const activeRegion = regions.find((r) => r.id === active);
  const ticketArea = allAreas.find((a) => a.id === ticket);
  const closeTicket = useCallback(() => setTicket(null), []);

  const showArea = (a, regionId) => {
    setActive(regionId);
    setActiveArea(a.id);
    setTicket(a.id);
    setAreaId(a.id);
  };
  // أرقام لاتيني في الاتنين (زي الأسعار والإجماليات) — REVIEW D1
  const count = allAreas.length.toLocaleString(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US");

  const open = (id) => {
    setActive(id);
    setActiveArea(null);
    setTicket(null); // تذكرة المنطقة القديمة بتتقفل مع تغيير المحافظة (REVIEW B5)
  };

  return (
    <div className="branches-map">
      <div className="branches-map__stage">
        <div className="branches-map__towel">
          <div className="branches-map__canvas" role="group" aria-label={t("branches.mapLabel")}>
            <svg className="branches-map__svg" viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden>
              <path className="branches-map__egypt" d={OUTLINE_D} />
              <path className="branches-map__nile" d={NILE_D} />
              {DELTA_D.map((d, i) => (
                <path key={i} className="branches-map__nile" d={d} />
              ))}
            </svg>

            {regions.map((r) => {
              const p = toPct(r);
              const isActive = active === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`branches-map__dot ${isActive ? "is-active" : ""}`}
                  style={{ "--x": `${p.x}%`, "--y": `${p.y}%` }}
                  aria-label={t(r.name)}
                  aria-expanded={isActive}
                  aria-controls={isActive ? `branches-pop-${r.id}` : undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && open(r.id)}
                  onClick={() => open(r.id)}
                />
              );
            })}

            <AnimatePresence>
              {activeRegion && (
                <m.ul
                  key={activeRegion.id}
                  id={`branches-pop-${activeRegion.id}`}
                  className={`branches-map__pop ${toPct(activeRegion).x > 50 ? "is-west" : ""}`}
                  style={{ "--x": `${toPct(activeRegion).x}%`, "--y": `${toPct(activeRegion).y}%` }}
                  aria-label={t(activeRegion.name)}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                >
                  <m.li
                    className="branches-map__sticker branches-map__sticker--title"
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1, rotate: -3 }}
                    transition={{ type: "spring", stiffness: 380, damping: 20 }}
                  >
                    {t(activeRegion.name)}
                  </m.li>
                  {activeRegion.areas.map((a, i) => (
                    <m.li
                      key={a.id}
                      initial={{ opacity: 0, scale: 0.4, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0, rotate: tilt(a.id) }}
                      transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.03 * (i + 1) }}
                    >
                      <button
                        type="button"
                        data-area-trigger
                        className={`branches-map__sticker branches-map__sticker--area ${activeArea === a.id ? "is-current" : ""}`}
                        aria-haspopup="dialog"
                        onClick={() => showArea(a, activeRegion.id)}
                      >
                        {t(a.name)}
                      </button>
                    </m.li>
                  ))}
                </m.ul>
              )}
            </AnimatePresence>
          </div>
        </div>

        <AnimatePresence>
          {ticketArea && <BranchTicket key={ticketArea.id} area={ticketArea} sheet={isSheet} onClose={closeTicket} />}
        </AnimatePresence>
      </div>

      {/* فوطة تانية أصغر متطبّقة تحت الكبيرة: عليها كل المناطق كـchips (مش طايرة على الرخامة) */}
      <div className="branches-map__strip">
        <p className="branches-map__count">{t("branches.count").replace("{n}", count)}</p>
        <ul className="branches-map__areas">
          {allAreas.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                data-area-trigger
                className={`branches-map__chip ${active === a.regionId ? "is-region" : ""} ${activeArea === a.id ? "is-current" : ""}`}
                aria-pressed={activeArea === a.id}
                aria-haspopup="dialog"
                onClick={() => showArea(a, a.regionId)}
              >
                {t(a.name)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
