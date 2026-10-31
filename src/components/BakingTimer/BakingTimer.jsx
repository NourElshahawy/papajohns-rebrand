import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import "./BakingTimer.css";

const formatLeft = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * تايمر المطبخ: صورة حقيقية (public/ui/timer.png) + مؤشر أسود متحرك بيلف لفة كاملة في مدة الخَبز،
 * عداد ديجيتال تحت نص الميناء، "تكة" خفيفة كل ثانية، و"دينج" (scale pop) في الآخر → onDone.
 */
export default function BakingTimer({ seconds, onDone }) {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const [left, setLeft] = useState(seconds);
  const ding = left <= 0;

  useEffect(() => {
    if (ding) return undefined;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left, ding]);

  // من غير حركة مفيش pop نستناه
  useEffect(() => {
    if (ding && reduce) onDone?.();
  }, [ding, reduce, onDone]);

  return (
    <motion.div
      className="baking-timer"
      role="timer"
      aria-label={t("builder.timerLeft")}
      animate={ding ? { scale: [1, 1.06, 1] } : { scale: 1 }}
      transition={{ duration: 0.25 }}
      onAnimationComplete={() => ding && onDone?.()}
    >
      <div className={`baking-timer__body ${ding ? "" : "is-ticking"}`}>
        <img className="baking-timer__photo" src="/ui/timer.webp" width="400" height="400" alt="" draggable={false} />
        <span className="baking-timer__cover" aria-hidden />
        <motion.span
          className="baking-timer__pointer"
          aria-hidden
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{ duration: seconds, ease: "linear" }}
        />
        <span className="baking-timer__hub" aria-hidden />
        <span className="baking-timer__readout" dir="ltr">
          {formatLeft(Math.max(left, 0))}
        </span>
      </div>
    </motion.div>
  );
}
