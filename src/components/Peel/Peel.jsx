import { motion } from "framer-motion";
import "./Peel.css";

/**
 * مضرب البيتزا الخشب (من فوق) — CSS بس، من غير صور.
 * الإيد ناحية الـstart (يمين في العربي) لأن المضرب داخل وخارج من الناحية دي (الفرن).
 * الحركة كلها بتيجي من Scene: x + transition + onAnimationComplete.
 */
export default function Peel({ x, from, transition, onAnimationComplete }) {
  return (
    <motion.div
      className="peel"
      aria-hidden
      initial={{ x: from }}
      animate={{ x }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={transition}
      onAnimationComplete={onAnimationComplete}
    >
      <span className="peel__handle" />
      <span className="peel__blade" />
    </motion.div>
  );
}
