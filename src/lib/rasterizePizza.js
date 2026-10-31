import { toppingById } from "../data/toppings";
import { PIZZA_GEOMETRY, piecePositions, sprinklePositions } from "./piecePositions";

/**
 * بيرسم البيتزا المستوية مرة واحدة على canvas (نفس أماكن/مقاسات/دوران الـDOM Pizza) → dataURL WebP.
 * كل الصور من نفس الـorigin فالـcanvas مش "tainted". بيتنادى مرة واحدة أول ما نوصل لـslicing.
 *
 *   size = عرض البيتزا الظاهر بالـpx (الـcanvas = 2× ده)
 *   rtl  = القطع في الـDOM بتتحط بـinset-inline-start، فني العربي x بيتعكس
 */
const SPREAD = ["sauce", "cheese"];
const BAKED_FILTER = "saturate(1.15) contrast(1.05)"; // نفس .pizza--baked .pizza__piece img

const cache = new Map();
function load(src) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = (e) => {
          cache.delete(src); // الفشل مايتخزنش — المحاولة الجاية تحمّل تاني (REVIEW-2 B-6)
          reject(e);
        };
        img.src = src;
      }),
    );
  }
  return cache.get(src);
}

/** object-fit: contain / cover جوه مربع (x, y, s) */
function fit(img, x, y, s, mode) {
  const r = img.naturalWidth / img.naturalHeight;
  const wide = mode === "cover" ? r < 1 : r > 1;
  const w = wide ? s : s * r;
  const h = wide ? s / r : s;
  return [x + (s - w) / 2, y + (s - h) / 2, w, h];
}

const MAX_SNAPSHOT = 1024;

export async function rasterizePizza(toppingIds, size, { rtl = false } = {}) {
  // دقة الرسمة = المقاس الظاهر × max(2, DPR) (موبايل DPR 3 كانت بتطلع باهتة شوية)، بحد أقصى 1024 (REVIEW-2 L-50)
  const scale = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
  const S = Math.min(MAX_SNAPSHOT, Math.round(size * scale));
  const variant = S > 600 ? 1200 : 600;
  const layers = toppingIds
    .map((id) => toppingById[id])
    .filter(Boolean)
    .sort((a, b) => a.zIndex - b.zIndex);

  const [dough, ...imgs] = await Promise.all([
    load(`/pizza/dough-baked-${variant}.webp`),
    ...layers.map((tp) =>
      SPREAD.includes(tp.category)
        ? tp.layer && load(`${tp.layer}-${variant}.webp`)
        : tp.piece && load(tp.piece),
    ),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";

  ctx.drawImage(dough, ...fit(dough, 0, 0, S, "contain"));

  layers.forEach((tp, i) => {
    const img = imgs[i];
    if (SPREAD.includes(tp.category)) {
      if (!img) return;
      const inset = (tp.category === "cheese" ? PIZZA_GEOMETRY.cheeseInset : PIZZA_GEOMETRY.sauceInset) * S;
      const d = S - 2 * inset;
      ctx.save();
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, d / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, ...fit(img, inset, inset, d, "cover"));
      ctx.restore();
      return;
    }
    const px = (p) => ((rtl ? 100 - p.x : p.x) / 100) * S;
    if (!img) {
      // رشّة (زي الزعتر): نقط صغيرة بلون المكوّن
      const r = (PIZZA_GEOMETRY.speck * S) / 2;
      ctx.fillStyle = tp.color;
      for (const p of sprinklePositions(tp.id, tp.pieces)) {
        ctx.beginPath();
        ctx.arc(px(p), (p.y / 100) * S, r, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    const s = PIZZA_GEOMETRY.piece * S;
    ctx.save();
    ctx.filter = BAKED_FILTER;
    for (const p of piecePositions(tp.id, tp.pieces)) {
      ctx.save();
      ctx.translate(px(p), (p.y / 100) * S);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.drawImage(img, ...fit(img, -s / 2, -s / 2, s, "contain"));
      ctx.restore();
    }
    ctx.restore();
  });

  return canvas.toDataURL("image/webp", 0.9);
}
