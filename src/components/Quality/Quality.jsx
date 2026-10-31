import { motion, useReducedMotion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { strings } from "../../i18n/strings";
import { DROP } from "../../lib/drop";
import SectionHeading from "../SectionHeading/SectionHeading";
import StackPage from "../StackPage/StackPage";
import "./Quality.css";

const WRITE_S = 0.7; // كل سطر بيتكتب في 700ms، ورا بعض

/**
 * الجودة = مكتوبة بالصباع في الدقيق: مساحة من الرخامة متغطية دقيق، والتلات سطور بخط اليد
 * بلون الرخامة اللي بانت تحت (multiply). كل سطر بيظهر بمسحة clip-path من الـstart للـend كأنه بيتكتب
 * (المسحة على الكلام نفسه، مش على السطر، عشان الدودل اللي برّه السطر مايتقصش).
 * "1984" جوه دايرة مرسومة على ناحية الـstart من أول سطر، في نصه رأسيًا.
 */
export default function Quality() {
  const { t, isRtl } = useLang();
  const reduce = useReducedMotion();
  // المسحة من ناحية الـstart: يمين في العربي، شمال في الإنجليزي
  const hidden = isRtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";

  return (
    <StackPage id="quality" className="quality" labelledBy="quality-title">
      <div className="container">
        <SectionHeading id="quality-title" title={t("quality.title")} />
        <motion.div className="quality__flour" {...DROP}>
          <motion.ol className="quality__lines" initial="hidden" whileInView="written" viewport={{ once: true, amount: 0.5 }}>
            {strings.quality.lines.map((line, i) => (
              <li key={i} className="quality__line">
                <motion.span
                  className="quality__text"
                  variants={
                  reduce
                    ? {}
                    : {
                        hidden: { clipPath: hidden },
                        written: {
                          clipPath: "inset(0 0 0 0)",
                          transition: { duration: WRITE_S, ease: "linear", delay: 0.4 + i * WRITE_S },
                        },
                      }
                  }
                >
                  {t(line)}
                </motion.span>
                {i === 0 && (
                  <span className="quality__year" aria-hidden>
                    {t("quality.year")}
                    <svg className="quality__doodle" viewBox="0 0 100 60" preserveAspectRatio="none">
                      <path d="M52 6C26 3 6 14 7 31s24 25 47 23 40-11 39-26C92 12 73 4 48 8" />
                    </svg>
                  </span>
                )}
              </li>
            ))}
          </motion.ol>
        </motion.div>
      </div>
    </StackPage>
  );
}
