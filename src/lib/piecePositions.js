/**
 * أماكن القطع على البيتزا — ثابتة لكل مكوّن (seed من الـid) عشان مايبانش عشوائي كل render.
 * مشترك بين Pizza.jsx وscripts/optimize-images.mjs (اللي بيرسم thumbnails الوصفات بنفس الأماكن).
 * x/y نسبة مئوية من عرض البيتزا من ناحية الـinline-start، rot بالدرجات.
 */

/** PRNG ثابت (mulberry32) — نفس الـseed = نفس الأماكن */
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

const cache = new Map();

/** نقاط القطع — حلقة جوه + حلقة بره، بلفّة وإزاحة ثابتة لكل مكوّن */
export function piecePositions(id, count) {
  const cacheKey = `${id}:${count}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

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
  cache.set(cacheKey, pts);
  return pts;
}

/** رشّة (للمكونات اللي مالهاش صورة قطعة) — نقط صغيرة جوه دايرة الصوص */
export function sprinklePositions(id, count) {
  const cacheKey = `sprinkle:${id}:${count}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  const rand = rng(seedFromId(id));
  const pts = Array.from({ length: count }, () => {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 33;
    return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, rot: Math.round(rand() * 180) };
  });
  cache.set(cacheKey, pts);
  return pts;
}

/** مقاسات الطبقات/القطع كنسبة من عرض البيتزا (لازم تطابق Pizza.css) */
export const PIZZA_GEOMETRY = {
  sauceInset: 0.11,
  cheeseInset: 0.13,
  piece: 0.11,
  speck: 0.018,
};
