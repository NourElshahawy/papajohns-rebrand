import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import "./ToppingChip.css";

/** الماوس بس هو اللي بيسحب — على اللمس الضغط بيضيف (وسكرول الصف يفضل شغال) */
const canDrag = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** نقطة الإفلات بإحداثيات الشاشة (viewport) */
function clientPoint(event, info) {
  const e = event?.changedTouches?.[0] ?? event;
  if (e && typeof e.clientX === "number") return { x: e.clientX, y: e.clientY };
  return { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY };
}

/**
 * المكوّن الواحد في البانل.
 * - اسحبه على العجينة → onDrop(id, point)؛ لو برّه بيرجع مكانه (dragSnapToOrigin).
 * - ضغطة / Enter / Space → onToggle(id).
 */
export default function ToppingChip({ topping, selected, onToggle, onDrop, onDragState }) {
  const { lang } = useLang();
  const [draggable] = useState(canDrag);
  const [dragging, setDragging] = useState(false);
  const justDragged = useRef(false);
  const chipRef = useRef(null);

  return (
    <motion.button
      ref={chipRef}
      type="button"
      className={`topping-chip ${selected ? "is-selected" : ""} ${dragging ? "is-dragging" : ""}`}
      aria-pressed={selected}
      drag={draggable}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.1, zIndex: 50 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.95 }}
      onDragStart={(event, info) => {
        justDragged.current = true;
        setDragging(true);
        const p = clientPoint(event, info);
        const r = chipRef.current.getBoundingClientRect();
        // المسافة من الماوس لنص المكوّن — CursorFollower بيحط الإيد فوق المكوّن
        onDragState?.({ ...p, ox: r.left + r.width / 2 - p.x, oy: r.top + r.height / 2 - p.y });
      }}
      onDragEnd={(event, info) => {
        setDragging(false);
        onDragState?.(null);
        onDrop?.(topping.id, clientPoint(event, info));
        // الـclick (لو جه) بييجي في نفس الـtask بعد pointerup — بعدها نرجّع الضغط طبيعي
        setTimeout(() => {
          justDragged.current = false;
        }, 0);
      }}
      onClick={() => {
        if (justDragged.current) return; // ده آخر السحب، مش ضغطة
        onToggle(topping.id);
      }}
    >
      <span className="topping-chip__dish">
        <img src={topping.chip} alt="" draggable={false} decoding="async" />
      </span>
      <span className="topping-chip__name">{topping.name[lang]}</span>
      {selected && (
        <span className="topping-chip__check" aria-hidden>
          ✓
        </span>
      )}
    </motion.button>
  );
}
