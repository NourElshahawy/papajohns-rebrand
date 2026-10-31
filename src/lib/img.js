/**
 * صور الـbuild (scripts/optimize-images.mjs): الصور الكبيرة ليها نسختين WebP — <base>-600.webp و<base>-1200.webp.
 * responsive(base, sizes) → props جاهزة لـ<img>: المتصفح بيختار حسب المقاس الظاهر والـDPR.
 */
export const responsive = (base, sizes) => ({
  src: `${base}-600.webp`,
  srcSet: `${base}-600.webp 600w, ${base}-1200.webp 1200w`,
  sizes,
});

/** المقاس الظاهر للعجينة/العلبة (Scene.css: --dough ≤ 420px، موبايل ≤ 62vw) */
export const DOUGH_SIZES = "(max-width: 960px) 62vw, 420px";
/** طبقة الصوص/الجبنة = ~78% من العجينة */
export const LAYER_SIZES = "(max-width: 960px) 48vw, 330px";
/** العلبة = 1.12 × العجينة */
export const BOX_SIZES = "(max-width: 960px) 70vw, 470px";
