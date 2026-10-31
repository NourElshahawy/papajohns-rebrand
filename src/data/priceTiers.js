/**
 * مصفوفة الأسعار الحقيقية — المصدر: papajohnsegypt.com/pizzas.php (30 أكتوبر 2026)
 * الشكل: priceTiers[tier][crustId][sizeId] = السعر بالجنيه
 * null = المقاس غير متاح لنوع العجينة ده.
 */

export const SIZES = [
  { id: "small", name: { ar: "صغير", en: "Small" }, inches: 8 },
  { id: "medium", name: { ar: "وسط", en: "Medium" }, inches: 10 },
  { id: "large", name: { ar: "كبير", en: "Large" }, inches: 12 },
  { id: "family", name: { ar: "عائلي", en: "Family" }, inches: 16 },
];

// [small, medium, large] لكل نوع عجينة، بالترتيب ده
const CRUST_ORDER = [
  "original",
  "classicPan",
  "italianPan",
  "cheeseStuffed",
  "jalapenoCheeseStuffed",
  "pepperoniCheeseStuffed",
  "cheeseOnTop",
  "thinCrunchy",
  "twinThinCrunchy",
];

function grid(rows) {
  const out = {};
  CRUST_ORDER.forEach((crust, i) => {
    const [small, medium, large] = rows[i];
    out[crust] = { small, medium, large };
  });
  return out;
}

export const priceTiers = {
  1: grid([
    [178, 251, 339],
    [null, 251, 339],
    [null, 266, 364],
    [null, 326, 424],
    [null, 331, 429],
    [null, 356, 464],
    [null, 291, 394],
    [null, 251, 339],
    [null, 331, 489],
  ]),
  2: grid([
    [208, 281, 369],
    [null, 281, 369],
    [null, 296, 394],
    [null, 356, 454],
    [null, 361, 459],
    [null, 386, 494],
    [null, 321, 424],
    [null, 281, 369],
    [null, 361, 519],
  ]),
  3: grid([
    [212, 287, 377],
    [null, 287, 377],
    [null, 302, 402],
    [null, 362, 462],
    [null, 367, 467],
    [null, 392, 502],
    [null, 327, 432],
    [null, 287, 377],
    [null, 367, 527],
  ]),
  4: grid([
    [217, 294, 387],
    [null, 294, 387],
    [null, 309, 412],
    [null, 369, 472],
    [null, 374, 477],
    [null, 399, 512],
    [null, 334, 442],
    [null, 294, 387],
    [null, 374, 537],
  ]),
  5: grid([
    [123, 196, 284],
    [null, 196, 284],
    [null, 211, 309],
    [null, 271, 369],
    [null, 276, 374],
    [null, 301, 409],
    [null, 236, 339],
    [null, 196, 284],
    [null, 276, 434],
  ]),
  6: grid([
    [188, 256, 411],
    [null, 256, 411],
    [null, 271, 436],
    [null, 331, 496],
    [null, 336, 501],
    [null, 361, 536],
    [null, 296, 466],
    [null, 256, 411],
    [null, 336, 561],
  ]),
  7: grid([
    [222, 298, 390],
    [null, 298, 390],
    [null, 313, 415],
    [null, 373, 475],
    [null, 378, 480],
    [null, 403, 515],
    [null, 338, 445],
    [null, 298, 390],
    [null, 378, 540],
  ]),
};

/** سعر بيتزا حسب المستوى والعجينة والمقاس. العائلي سعره ثابت على البيتزا نفسها. */
export function getPizzaPrice(pizza, crustId, sizeId) {
  if (sizeId === "family") return pizza.familyPrice ?? null;
  if (pizza.fixedPrice != null) return pizza.fixedPrice;
  return priceTiers[pizza.tier]?.[crustId]?.[sizeId] ?? null;
}
