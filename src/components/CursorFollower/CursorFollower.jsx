import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, useSpring } from "framer-motion";
import CutterIcon from "../CutterIcon/CutterIcon";
import { CUTTER_TIP } from "../../lib/slices";
import "./CursorFollower.css";

/** المسافة بين نص الإيد ونص المكوّن المسحوب (المكوّن "جوه" الإيد) */
const HAND_ABOVE_CHIP = 10;

/**
 * كيرسر السحب: جوانتي "grab" 40px بظل بينبض — صور الكيرسر مابتتحركش، فده عنصر بيمشي ورا الماوس بـspring.
 * بيتعمل mount بس وقت السحب، والكيرسر الأصلي بيستخبى (Scene.css: .scene.is-dragging).
 * start = { x, y } نقطة بداية السحب + { ox, oy } المسافة من الماوس لنص المكوّن،
 * عشان الإيد تقعد فوق المكوّن مش فوق نقطة المسك.
 * portal على الـbody: المشهد stacking context (z 0) فجوّاه مايقدرش يعدّي فوق الهيدر.
 * variant="cutter": قطّاعة البيتزا وقت القطع — حافة العجلة (CUTTER_TIP) هي اللي على الماوس.
 */
const SIZE = 40;

export default function CursorFollower({ start, variant = "glove" }) {
  const cutter = variant === "cutter";
  // العنصر متسنتر على النقطة (margin −20)؛ الإزاحة بتحط الجزء الصح منه على الماوس
  const ox = cutter ? SIZE / 2 - (CUTTER_TIP.x / CUTTER_TIP.box) * SIZE : (start.ox ?? 0);
  const oy = cutter ? SIZE / 2 - (CUTTER_TIP.y / CUTTER_TIP.box) * SIZE : (start.oy ?? 0) - HAND_ABOVE_CHIP;
  const x = useMotionValue(start.x + ox);
  const y = useMotionValue(start.y + oy);
  const sx = useSpring(x, { stiffness: 700, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 700, damping: 40, mass: 0.4 });

  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX + ox);
      y.set(e.clientY + oy);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y, ox, oy]);

  return createPortal(
    <motion.div className={`cursor-follower cursor-follower--${variant}`} style={{ x: sx, y: sy }} aria-hidden>
      <span className="cursor-follower__shadow" />
      {cutter ? (
        <CutterIcon size={SIZE} className="cursor-follower__cutter" />
      ) : (
        <svg className="cursor-follower__glove" width="40" height="40" viewBox="0 0 48 48">
          <g className="cursor-follower__hand">
            <path d="M12 28c0-4 3-6 6-6h18c4 0 7 3 7 7v3c0 5-4 8-9 8H21c-5 0-9-3-9-8z" />
            <path d="M18 23v-4a3 3 0 0 1 6 0v3M24 22v-5a3 3 0 0 1 6 0v5M30 22v-3a3 3 0 0 1 6 0v4" />
            <path d="M12 30l-3-3a3 3 0 0 1 4-4l5 4" />
          </g>
          <path className="cursor-follower__cuff" d="M13 40h25v4a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" />
        </svg>
      )}
    </motion.div>,
    document.body,
  );
}
