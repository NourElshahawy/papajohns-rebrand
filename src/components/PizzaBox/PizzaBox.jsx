import { m } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { logoByLang } from "../../data/contact";
import { BOX_SIZES, responsive } from "../../lib/img";
import { isPizzaName } from "../../lib/share";
import "./PizzaBox.css";

const SLIDE_TRANSITION = { duration: 0.9, ease: [0.22, 1, 0.36, 1] };
const LID_CLOSE_DELAY = 1.5;
const STICKER_DELAY = 2.5;
const NAME_STICKER_LAG = 0.12; // ستيكر الاسم بيتلزق بعد "في الطريق" بـ120ms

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
      <m.div className="pizza-box pizza-box--base" aria-hidden {...slide}>
        <img className="pizza-box__img" {...responsive("/box/base-inner", BOX_SIZES)} alt="" draggable={false} />
      </m.div>

      <m.div className="pizza-box pizza-box--lid" {...slide}>
        <m.div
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
            {/* الستيكرين عمود واحد متثبّت في نقطة واحدة ومايل كله −8° (لازقين في بعض)، مقاسهم من الغطا (cqi) */}
            <div className="pizza-box__stickers">
              <m.span
                className="pizza-box__sticker"
                initial={sealed ? false : { opacity: 0, scale: 1.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 15, delay: STICKER_DELAY + fillDelay }}
              >
                {t("builder.onItsWay")}
              </m.span>
              {name && (
                <m.span
                  className="pizza-box__name"
                  initial={sealed ? false : { opacity: 0, scale: 1.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 320, damping: 15, delay: STICKER_DELAY + fillDelay + NAME_STICKER_LAG }}
                >
                  {isPizzaName(name) ? name : t("share.boxName").replace("{name}", name)}
                </m.span>
              )}
            </div>
          </div>
          <div className="pizza-box__face pizza-box__face--inner" aria-hidden>
            <img className="pizza-box__img" {...responsive("/box/lid-inner", BOX_SIZES)} alt="" draggable={false} />
          </div>
        </m.div>
      </m.div>
    </>
  );
}
