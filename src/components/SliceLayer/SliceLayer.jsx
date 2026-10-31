import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CUTTER_TIP, isNewCut, normalizeCut, unit } from "../../lib/slices";
import CutterIcon from "../CutterIcon/CutterIcon";
import CursorFollower from "../CursorFollower/CursorFollower";
import "./SliceLayer.css";

const SPRITE = 40;
const TRAVEL_S = 0.35;
const MIN_LENGTH = 0.6; // × قطر البيتزا
const MIN_INSIDE = 0.4; // الجزء اللي جوه الدايرة من السحبة × القطر
const CRUMBS = [0, 1, 2, 3, 4, 5];

/** الجزء من القطعة [p0→p1] اللي جوه دايرة (c, r) — بالـpx */
function insideLength(p0, p1, c, r) {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const fx = p0.x - c.x;
  const fy = p0.y - c.y;
  const a = dx * dx + dy * dy;
  const b = 2 * (fx * dx + fy * dy);
  const k = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * a * k;
  if (!a || disc <= 0) return 0;
  const s = Math.sqrt(disc);
  const t0 = Math.max(0, (-b - s) / (2 * a));
  const t1 = Math.min(1, (-b + s) / (2 * a));
  return t1 > t0 ? (t1 - t0) * Math.sqrt(a) : 0;
}

/**
 * طبقة القطع فوق المشهد (وقت slicing): سحبة بالماوس/اللمس عرض البيتزا = قطع.
 *  - وإنت بتسحب: خط متقطع خفيف من نقطة البداية للصباع، والقطّاعة (CursorFollower) مكان الماوس
 *  - إفلات صح (عدّى في الدايرة، طوله ≥ 60% من القطر، مش قريب من قطع موجود):
 *    القطّاعة بتمشي على خط القطع (350ms) وسايبة خط بيبهت + فتافيت عند الخروج، وبعدين onCut(angle)
 *  - إفلات غلط: الخط بيبهت بس
 * apiRef.current.cut(angle) = نفس الحركة من زرار "اقطع" (كيبورد/لمس من غير سحب).
 * الإحداثيات كلها بالنسبة للطبقة نفسها (inset 0 جوه المشهد).
 */
export default function SliceLayer({ pizzaRef, cuts, onCut, onDragging, apiRef }) {
  const layerRef = useRef(null);
  const [drag, setDrag] = useState(null); // { x0, y0, x, y, mouse }
  const [fading, setFading] = useState(null); // آخر خط مرشد بيبهت
  const [stroke, setStroke] = useState(null); // { id, x1, y1, x2, y2 }
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const geometry = () => {
    const L = layerRef.current.getBoundingClientRect();
    const P = pizzaRef.current.getBoundingClientRect();
    return { L, c: { x: P.left - L.left + P.width / 2, y: P.top - L.top + P.height / 2 }, r: P.width * 0.48 };
  };

  /** القطّاعة بتعدّي على خط القطع (من ناحية السحبة للناحية التانية) */
  const playCut = (angle, ux, uy) => {
    const { c, r } = geometry();
    const id = Date.now();
    setStroke({ id, x1: c.x - ux * r * 1.08, y1: c.y - uy * r * 1.08, x2: c.x + ux * r * 1.08, y2: c.y + uy * r * 1.08 });
    timers.current.push(setTimeout(() => onCut(angle), TRAVEL_S * 1000 - 50));
    timers.current.push(setTimeout(() => setStroke((s) => (s?.id === id ? null : s)), 1100));
  };

  useEffect(() => {
    if (!apiRef) return undefined;
    apiRef.current = {
      cut: (angle) => {
        const [ux, uy] = unit(angle);
        playCut(angle, ux, uy);
      },
    };
    return () => {
      apiRef.current = null;
    };
  });

  const point = (e) => {
    const L = layerRef.current.getBoundingClientRect();
    return { x: e.clientX - L.left, y: e.clientY - L.top };
  };

  const onPointerDown = (e) => {
    if (e.button !== 0 || stroke) return;
    const p = point(e);
    layerRef.current.setPointerCapture(e.pointerId);
    setFading(null);
    setDrag({ x0: p.x, y0: p.y, x: p.x, y: p.y, mouse: e.pointerType === "mouse", cx: e.clientX, cy: e.clientY });
    onDragging?.(true);
  };

  const onPointerMove = (e) => {
    if (!drag) return;
    const p = point(e);
    setDrag((d) => d && { ...d, x: p.x, y: p.y });
  };

  const end = (e) => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    onDragging?.(false);
    layerRef.current.releasePointerCapture?.(e.pointerId);
    if (e.type === "pointercancel") return;
    const p1 = point(e);
    const { c, r } = geometry();
    const dx = p1.x - d.x0;
    const dy = p1.y - d.y0;
    const len = Math.hypot(dx, dy);
    const angle = normalizeCut((Math.atan2(dy, dx) * 180) / Math.PI);
    const valid =
      len >= MIN_LENGTH * 2 * r &&
      insideLength({ x: d.x0, y: d.y0 }, p1, c, r) >= MIN_INSIDE * 2 * r &&
      isNewCut(cuts, angle);
    if (valid) playCut(angle, dx / len, dy / len);
    else {
      setFading({ ...d, x: p1.x, y: p1.y, id: Date.now() });
      timers.current.push(setTimeout(() => setFading(null), 450));
    }
  };

  const guide = drag ?? fading;
  // مكان الـsprite: حافة العجلة (CUTTER_TIP) على الخط
  const tipX = (CUTTER_TIP.x / CUTTER_TIP.box) * SPRITE;
  const tipY = (CUTTER_TIP.y / CUTTER_TIP.box) * SPRITE;

  return (
    <div
      ref={layerRef}
      className={`slice-layer ${stroke ? "is-cutting" : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <svg className="slice-layer__svg" aria-hidden="true">
        {guide && (
          <line
            key={guide.id ?? "live"}
            className={`slice-layer__guide ${drag ? "" : "is-fading"}`}
            x1={guide.x0}
            y1={guide.y0}
            x2={guide.x}
            y2={guide.y}
          />
        )}
        {stroke && (
          <motion.line
            key={stroke.id}
            className="slice-layer__cut"
            x1={stroke.x1}
            y1={stroke.y1}
            x2={stroke.x2}
            y2={stroke.y2}
            initial={{ pathLength: 0, opacity: 0.9 }}
            animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
            transition={{ pathLength: { duration: TRAVEL_S, ease: "easeOut" }, opacity: { duration: 1, times: [0, 0.4, 1] } }}
          />
        )}
      </svg>

      <AnimatePresence>
        {stroke && (
          <motion.div
            key={stroke.id}
            className="slice-layer__sprite"
            initial={{ x: stroke.x1 - tipX, y: stroke.y1 - tipY, opacity: 1 }}
            animate={{ x: stroke.x2 - tipX, y: stroke.y2 - tipY }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: TRAVEL_S, ease: "easeOut" }}
          >
            <CutterIcon size={SPRITE} />
          </motion.div>
        )}
      </AnimatePresence>

      {stroke && (
        <span key={`crumbs-${stroke.id}`} className="slice-layer__crumbs" style={{ left: stroke.x2, top: stroke.y2 }} aria-hidden>
          {CRUMBS.map((i) => (
            <span key={i} className="slice-layer__crumb" style={{ "--a": `${i * 60 + 15}deg` }} />
          ))}
        </span>
      )}

      {drag?.mouse && <CursorFollower start={{ x: drag.cx, y: drag.cy }} variant="cutter" />}
    </div>
  );
}
