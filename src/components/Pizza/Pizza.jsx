import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { toppingById } from "../../data/toppings";
import "./Pizza.css";

/**
 * البيتزا من فوق: العجينة (صورة) + طبقات المكونات مترتبة بالـzIndex من toppings.js.
 *   - صوص/جبنة: صورة طبقة كاملة (topping.layer) ~78% من العجينة، بتتفرد من النص.
 *     مفيش صورة → مفيش طبقة (المكوّن نفسه مخفي من البانل، شوف available في toppings.js).
 *   - قطع: topping.pieces نسخة من topping.piece على حلقتين، أماكن ثابتة لكل مكوّن (seed من الـid).
 *     مفيش صورة (thyme) → رشّة نقط صغيرة بلون topping.color.
 * still = نسخة صغيرة ثابتة (thumbnails) من غير أي motion.
 * generation (من الـreducer): الطبقات key = `${generation}-${id}`. لما generation يزيد (تفضية)
 * كل الطبقات القديمة بتخرج بالعكس (آخر قطعة الأول) كـ"أشباح" مش بتتلمس، والجديدة بتتعمل mount
 * نضيف على طول — حتى لو نفس الـid. الـgeneration الحالي بيوصل للعناصر الخارجة عن طريق
 * AnimatePresence custom، فالـexit variants دوال.
 */

const DOUGH_RAW = "/pizza/dough-raw.png";
const DOUGH_BAKED = "/pizza/dough-baked.png";
const SPREAD_CATEGORIES = ["sauce", "cheese"];

/** PRNG ثابت (mulberry32) — نفس الـseed = نفس الأماكن في كل render */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromId(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h;
}

const positionsCache = new Map();

/** نقاط القطع (نسبة مئوية من عرض البيتزا) — حلقة جوه + حلقة بره، بلفّة وإزاحة ثابتة لكل مكوّن */
function piecePositions(id, count) {
  const cacheKey = `${id}:${count}`;
  if (positionsCache.has(cacheKey)) return positionsCache.get(cacheKey);

  const rand = rng(seedFromId(id));
  const inner = count <= 6 ? 0 : Math.round(count * 0.38);
  const rings = [
    { r: 15, n: inner },
    { r: count <= 6 ? 24 : 29, n: count - inner },
  ];
  const offset = rand() * Math.PI * 2;
  const pts = [];
  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.n; i++) {
      const step = (Math.PI * 2) / ring.n;
      const a = offset + ri * step * 0.5 + i * step + (rand() - 0.5) * step * 0.35;
      const r = ring.r + (rand() - 0.5) * 4;
      pts.push({ x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, rot: Math.round((rand() - 0.5) * 70) });
    }
  });
  positionsCache.set(cacheKey, pts);
  return pts;
}

/** رشّة (للمكونات اللي مالهاش صورة قطعة) — نقط صغيرة جوه دايرة الصوص */
function sprinklePositions(id, count) {
  const cacheKey = `sprinkle:${id}:${count}`;
  if (positionsCache.has(cacheKey)) return positionsCache.get(cacheKey);
  const rand = rng(seedFromId(id));
  const pts = Array.from({ length: count }, () => {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 33;
    return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, rot: Math.round(rand() * 180) };
  });
  positionsCache.set(cacheKey, pts);
  return pts;
}

const placeStyle = (p) => ({ insetInlineStart: `${p.x}%`, insetBlockStart: `${p.y}%` });

export default function Pizza({ toppings, baked = false, interactive = false, onRemove, still = false, generation = 0 }) {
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
      const content = <img className="pizza__layer-img" src={tp.layer} alt="" draggable={false} decoding="async" />;
      const className = `pizza__layer pizza__layer--spread pizza__layer--${tp.category}`;
      if (still) {
        return (
          <div key={key} className={className} style={{ zIndex: tp.zIndex }}>
            {content}
          </div>
        );
      }
      return (
        <motion.div
          key={key}
          className={className}
          style={{ zIndex: tp.zIndex }}
          initial={{ opacity: 0, scale: 0.2 }}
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
        </motion.div>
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
        <img src={tp.piece} alt="" draggable={false} decoding="async" />
      );
      if (still) {
        return (
          <span key={i} className={pieceClass} style={{ ...placeStyle(p), rotate: `${p.rot}deg` }}>
            {inner}
          </span>
        );
      }
      return (
        <motion.span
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
        </motion.span>
      );
    };

    const className = `pizza__layer pizza__layer--pieces pizza__layer--${tp.id}`;
    if (still) {
      return (
        <div key={key} className={className} style={{ zIndex: tp.zIndex }}>
          {pts.map(renderPiece)}
        </div>
      );
    }
    return (
      <motion.div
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
      </motion.div>
    );
  };

  return (
    <div
      className={`pizza ${baked ? "pizza--baked" : ""} ${interactive ? "pizza--interactive" : ""} ${still ? "pizza--still" : ""}`}
      role={still ? undefined : "img"}
      aria-label={still ? undefined : t("builder.pizzaLabel")}
    >
      <img
        className="pizza__dough"
        src={baked ? DOUGH_BAKED : DOUGH_RAW}
        alt=""
        draggable={false}
        decoding="async"
        loading={still ? "lazy" : undefined}
      />
      {still ? (
        layers.map(renderTopping)
      ) : (
        <AnimatePresence custom={generation}>{layers.map(renderTopping)}</AnimatePresence>
      )}
    </div>
  );
}
