import { motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { logoByLang } from "../../data/contact";
import { BOX_SIZES, responsive } from "../../lib/img";
import "./PizzaBox.css";

const SLIDE_TRANSITION = { duration: 0.9, ease: [0.22, 1, 0.36, 1] };
const LID_CLOSE_DELAY = 1.5;
const STICKER_DELAY = 2.5;

/**
 * علبة البيتزا المفتوحة (من فوق) — طبقتين منفصلتين عشان البيتزا تقعد بينهم:
 *   .pizza-box--base  (z 1) قاعدة العلبة ← تحت البيتزا
 *   .pizza-box--lid   (z 3) الغطا ← فوق البيتزا لما يتقفل
 * من غير wrapper (fragment) عشان الـz-index يتقارن مع البيتزا في نفس الـstacking context.
 * المقاس من --box (بيتعرّف في Scene).
 *
 * الغطا مفتوح ومفرود فوق القاعدة (rotateX 180° حوالين حافته العليا) وبيتقفل بـspring،
 * وبعدين ستيكر "في الطريق" بيتختم.
 * offscreen = مكان الدخول/الخروج (ناحية الـend).
 * fillDelay = ثواني زيادة قبل ما الغطا يتقفل (الشرايح بتقع في العلبة واحدة ورا التانية).
 * sealed = العلبة مقفولة بستيكراتها من الأول، من غير أي حركة (رحلة التوصيل).
 */
export default function PizzaBox({ offscreen, fillDelay = 0, name = "", sealed = false }) {
  const { t, lang } = useLang();
  const slide = sealed
    ? { initial: false }
    : {
        initial: { x: offscreen },
        animate: { x: 0 },
        exit: { x: offscreen, transition: { duration: 0.9, ease: "easeIn" } },
        transition: SLIDE_TRANSITION,
      };

  return (
    <>
      <motion.div className="pizza-box pizza-box--base" aria-hidden {...slide}>
        <img className="pizza-box__img" {...responsive("/box/base-inner", BOX_SIZES)} alt="" draggable={false} />
      </motion.div>

      <motion.div className="pizza-box pizza-box--lid" {...slide}>
        <motion.div
          className="pizza-box__lid"
          initial={sealed ? false : { rotateX: 180 }}
          animate={{ rotateX: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 14, delay: LID_CLOSE_DELAY + fillDelay }}
        >
          <div className="pizza-box__face pizza-box__face--outer">
            <img className="pizza-box__img" {...responsive("/box/lid-outer", BOX_SIZES)} alt="" draggable={false} />
            <span className="pizza-box__logo">
              <img src={logoByLang[lang]} alt={t("brand")} draggable={false} />
            </span>
            <motion.span
              className="pizza-box__sticker"
              initial={sealed ? false : { opacity: 0, scale: 1.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={{ type: "spring", stiffness: 320, damping: 15, delay: STICKER_DELAY + fillDelay }}
            >
              {t("builder.onItsWay")}
            </motion.span>
            {name && (
              <motion.span
                className="pizza-box__name"
                initial={sealed ? false : { opacity: 0, scale: 1.5, rotate: 4 }}
                animate={{ opacity: 1, scale: 1, rotate: 4 }}
                transition={{ type: "spring", stiffness: 320, damping: 15, delay: STICKER_DELAY + fillDelay + 0.35 }}
              >
                {t("share.boxName").replace("{name}", name)}
              </motion.span>
            )}
          </div>
          <div className="pizza-box__face pizza-box__face--inner" aria-hidden>
            <img className="pizza-box__img" {...responsive("/box/lid-inner", BOX_SIZES)} alt="" draggable={false} />
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}
