import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import "./AnimatedNumber.css";

/** رقم بيعدّ للقيمة الجديدة (الإجمالي في كارت الطلب). */
export default function AnimatedNumber({ value, duration = 0.5 }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString("en-US"));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return undefined;
    }
    const controls = animate(mv, value, { duration, ease: "easeOut" });
    return () => controls.stop();
  }, [value, duration, reduce, mv]);

  return <motion.span className="animated-number">{text}</motion.span>;
}
