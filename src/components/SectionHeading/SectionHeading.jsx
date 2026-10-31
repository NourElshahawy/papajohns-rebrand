import { motion } from "framer-motion";
import { DROP } from "../../lib/drop";
import "./SectionHeading.css";

/**
 * عنوان القسم = تاج كرافت متقطّع الحواف ومربوط بخيط أحمر، "متحط" على الترابيزة (بيقع من فوق ويستقر).
 * الوصف تحته بخط اليد.
 */
export default function SectionHeading({ id, title, subtitle }) {
  return (
    <motion.div className="section-heading" {...DROP}>
      <div className="section-heading__tag">
        <span className="section-heading__string" aria-hidden />
        <h2 className="section-heading__title" id={id}>
          {title}
        </h2>
      </div>
      {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
    </motion.div>
  );
}
