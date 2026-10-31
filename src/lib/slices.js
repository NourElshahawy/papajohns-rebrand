/**
 * هندسة "قطّعها بنفسك" — دوال صافية (من غير DOM) عشان الـreducer وSlicedPizza والإعادة بعدين
 * يطلعوا نفس النتيجة من نفس cuts.
 *
 * القطع = خط بيعدّي في نص البيتزا، بيتمثّل بزاويته بالدرجات في [0, 180) (إحداثيات الشاشة: x يمين، y تحت).
 * N قطع → 2N شريحة (0 قطع = بيتزا واحدة كاملة).
 */
export const MAX_CUTS = 3;
/** قطع أقرب من كده لقطع موجود = نفس القطع (مابيعملش حاجة) */
export const MIN_CUT_GAP = 20;
/** ترتيب القطع من زرار "اقطع" (كيبورد/لمس من غير سحب) */
const KEYBOARD_ORDER = [0, 90, 45, 135];

const mod = (a, m) => ((a % m) + m) % m;

/** زاوية خط → [0, 180) مقرّبة لدرجة واحدة */
export const normalizeCut = (deg) => mod(Math.round(deg), 180);

/** المسافة بين خطين (الخط في الاتجاهين واحد) */
const lineGap = (a, b) => {
  const d = mod(a - b, 180);
  return Math.min(d, 180 - d);
};

/** القطع ده جديد ولسه فيه مكان؟ */
export const isNewCut = (cuts, deg) =>
  cuts.length < MAX_CUTS && cuts.every((c) => lineGap(c, normalizeCut(deg)) >= MIN_CUT_GAP);

/** القطع الجاي من زرار "اقطع" (null لو خلص) */
export const nextKeyboardCut = (cuts) => KEYBOARD_ORDER.find((a) => isNewCut(cuts, a)) ?? null;

/**
 * الشرايح من القطع: [{ key, a0, a1, mid }] بالدرجات (a0 < a1، ممكن a1 > 360 للشريحة اللي بتلف).
 * 0 قطع → شريحة واحدة "whole".
 */
export function sectorsOf(cuts) {
  if (!cuts.length) return [{ key: "whole", a0: 0, a1: 360, mid: 0 }];
  const bounds = [...new Set(cuts.flatMap((c) => [mod(c, 360), mod(c + 180, 360)]))].sort((a, b) => a - b);
  return bounds.map((a0, i) => {
    const a1 = i === bounds.length - 1 ? bounds[0] + 360 : bounds[i + 1];
    return { key: `${a0}-${mod(a1, 360)}`, a0, a1, mid: (a0 + a1) / 2 };
  });
}

/** الشريحة اللي قبل آخر قطع وكانت شايلة الزاوية دي (عشان الشريحتين الجداد يبدأوا من مكانها) */
export function parentSector(cuts, deg) {
  if (cuts.length < 2) return sectorsOf([])[0];
  const prev = sectorsOf(cuts.slice(0, -1));
  if (prev.length === 1) return prev[0];
  const d = mod(deg, 360);
  return prev.find((s) => (d >= s.a0 && d < s.a1) || (d + 360 >= s.a0 && d + 360 < s.a1)) ?? prev[0];
}

/**
 * clip-path للشريحة: من السنتر لقوس من a0 لـa1 (12 نقطة) بنص قطر 75% — أكبر من البيتزا عشان القشرة
 * كلها جوّه (برّه البيتزا الصورة شفافة أصلًا). نسب مئوية من مربع الصورة.
 */
export function sectorPolygon({ a0, a1 }, points = 12) {
  if (a1 - a0 >= 360) return "none";
  const r = 75;
  const pts = ["50% 50%"];
  for (let i = 0; i < points; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (points - 1)) * Math.PI) / 180;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`);
  }
  return `polygon(${pts.join(", ")})`;
}

/** نقطة الشغل في أيقونة القطّاعة (حافة العجلة تحت) بالنسبة لـviewBox 48 — hotspot الكيرسر والـsprite */
export const CUTTER_TIP = { x: 18, y: 43, box: 48 };

/** متجه وحدة في اتجاه زاوية (للإزاحة على منصف الشريحة) */
export const unit = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
