import { useEffect, useRef } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { toppingById } from "../../data/toppings";
import { piecePositions, sprinklePositions } from "../../lib/piecePositions";
import { DOUGH_SIZES, LAYER_SIZES, responsive } from "../../lib/img";
import "./Pizza.css";

/**
 * البيتزا من فوق: العجينة (صورة) + طبقات المكونات مترتبة بالـzIndex من toppings.js.
 *   - صوص/جبنة: صورة طبقة كاملة (topping.layer) ~78% من العجينة، بتتفرد من النص.
 *     مفيش صورة → مفيش طبقة (المكوّن نفسه مخفي من البانل، شوف available في toppings.js).
 *   - قطع: topping.pieces نسخة من topping.piece على حلقتين، أماكن ثابتة لكل مكوّن (seed من الـid).
 *     مفيش صورة (thyme) → رشّة نقط صغيرة بلون topping.color.
 * الصور WebP بمقاسين (lib/img responsive) — thumbnails الوصفات صور جاهزة، مش Pizza (شوف PresetsBar).
 * generation (من الـreducer): الطبقات key = `${generation}-${id}`. لما generation يزيد (تفضية)
 * كل الطبقات القديمة بتخرج بالعكس (آخر قطعة الأول) كـ"أشباح" مش بتتلمس، والجديدة بتتعمل mount
 * نضيف على طول — حتى لو نفس الـid. الـgeneration الحالي بيوصل للعناصر الخارجة عن طريق
 * AnimatePresence custom، فالـexit variants دوال.
 */

const DOUGH_RAW = "/pizza/dough-raw";
const DOUGH_BAKED = "/pizza/dough-baked";
const SPREAD_CATEGORIES = ["sauce", "cheese"];

const placeStyle = (p) => ({ insetInlineStart: `${p.x}%`, insetBlockStart: `${p.y}%` });

export default function Pizza({ toppings, baked = false, interactive = false, onRemove, generation = 0 }) {
  const { t } = useLang();
  const layers = toppings
    .map((id) => toppingById[id])
    .filter(Boolean)
    .sort((a, b) => a.zIndex - b.zIndex);

  const currentGen = useRef(generation);
  useEffect(() => {
    currentGen.current = generation;
  }, [generation]);

  const renderTopping = (tp, idx) => {
    const myGen = generation;
    const key = `${myGen}-${tp.id}`;
    // شبح من generation قديم؟ (بيتحسب وقت الخروج من custom)
    const cleared = (gen) => gen !== myGen;
    // الضغطة على شبح خارج مالهاش أثر (ممكن يكون فيه مكوّن جديد بنفس الـid)
    const remove = interactive ? () => currentGen.current === myGen && onRemove?.(tp.id) : undefined;
    // التأخير العكسي وقت التفضية: آخر مكوّن اتحط بيطلع الأول
    const clearDelay = Math.min((layers.length - 1 - idx) * 0.05, 0.3);

    // ---- صوص / جبنة: طبقة واحدة بتتفرد ----
    if (SPREAD_CATEGORIES.includes(tp.category)) {
      if (!tp.layer) return null;
      const content = (
        <img className="pizza__layer-img" {...responsive(tp.layer, LAYER_SIZES)} alt="" draggable={false} decoding="async" />
      );
      const className = `pizza__layer pizza__layer--spread pizza__layer--${tp.category}`;
      return (
        <m.div
          key={key}
          className={className}
          style={{ zIndex: tp.zIndex }}
          initial={{ opacity: 0, scale: tp.category === "cheese" ? 0.6 : 0.2 }}
          animate={{ opacity: 1, scale: 1 }}
          variants={{
            exit: (gen) =>
              cleared(gen)
                ? { opacity: 0, scale: 0.4, transition: { delay: clearDelay + 0.2, duration: 0.25 } }
                : { opacity: 0, scale: 0.9, transition: { duration: 0.25 } },
          }}
          exit="exit"
          transition={{ duration: 0.55, ease: "easeOut" }}
          onClick={remove}
        >
          {content}
        </m.div>
      );
    }

    // ---- قطع (أو رشّة لو مفيش صورة) ----
    const isSprinkle = !tp.piece;
    const pts = isSprinkle ? sprinklePositions(tp.id, tp.pieces) : piecePositions(tp.id, tp.pieces);
    const pieceDelay = (i) => clearDelay + Math.min((pts.length - 1 - i) * 0.015, 0.2);
    const pieceClass = isSprinkle ? "pizza__speck" : "pizza__piece";
    const renderPiece = (p, i) => {
      const inner = isSprinkle ? (
        <span className="pizza__speck-dot" style={{ backgroundColor: tp.color }} />
      ) : (
        <img src={tp.piece} width="256" height="256" alt="" draggable={false} decoding="async" />
      );
      return (
        <m.span
          key={i}
          className={pieceClass}
          style={{ ...placeStyle(p), rotate: p.rot }}
          initial={{ opacity: 0, scale: 1.6, y: -30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          variants={{
            exit: (gen) =>
              cleared(gen) ? { opacity: 0, scale: 0.3, y: -16, transition: { delay: pieceDelay(i), duration: 0.2 } } : {},
          }}
          exit="exit"
          transition={{ type: "spring", stiffness: 420, damping: 22, delay: Math.min(i * 0.035, 0.5) }}
        >
          {inner}
        </m.span>
      );
    };

    const className = `pizza__layer pizza__layer--pieces pizza__layer--${tp.id}`;
    return (
      <m.div
        key={key}
        className={className}
        style={{ zIndex: tp.zIndex }}
        variants={{
          exit: (gen) =>
            cleared(gen)
              ? { opacity: 0, transition: { delay: clearDelay + 0.45, duration: 0.1 } }
              : { opacity: 0, scale: 0.96, transition: { duration: 0.25 } },
        }}
        exit="exit"
        onClick={remove}
      >
        {pts.map(renderPiece)}
      </m.div>
    );
  };

  return (
    <div
      className={`pizza ${baked ? "pizza--baked" : ""} ${interactive ? "pizza--interactive" : ""}`}
      role="img"
      aria-label={t(interactive ? "builder.pizzaLabel" : "builder.pizzaLabelStatic")}
    >
      <img
        className="pizza__dough"
        {...responsive(baked ? DOUGH_BAKED : DOUGH_RAW, DOUGH_SIZES)}
        width="600"
        height="600"
        alt=""
        draggable={false}
        // العجينة النية = أكبر صورة في أول شاشة (LCP) — index.html بيعملها preload كمان
        fetchPriority={baked ? "auto" : "high"}
      />
      <AnimatePresence custom={generation}>{layers.map(renderTopping)}</AnimatePresence>
    </div>
  );
}
