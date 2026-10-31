/** أنواع العجينة الحقيقية — papajohnsegypt.com */
export const crusts = [
  { id: "original", name: { ar: "أوريجينال كرست", en: "Original Crust" }, sizes: ["small", "medium", "large", "family"] },
  { id: "classicPan", name: { ar: "كلاسيك بان كرست", en: "Classic Pan Crust" }, sizes: ["medium", "large"] },
  { id: "italianPan", name: { ar: "إيطاليان بان كرست", en: "Italian Pan Crust" }, sizes: ["medium", "large"] },
  { id: "cheeseStuffed", name: { ar: "تشيز ستافد كرست", en: "Cheese Stuffed Crust" }, sizes: ["medium", "large"] },
  { id: "jalapenoCheeseStuffed", name: { ar: "هالبينو تشيز ستافد كرست", en: "Jalapeño Cheese Stuffed Crust" }, sizes: ["medium", "large"] },
  { id: "pepperoniCheeseStuffed", name: { ar: "بيبروني تشيز ستافد كرست", en: "Pepperoni Cheese Stuffed Crust" }, sizes: ["medium", "large"] },
  { id: "cheeseOnTop", name: { ar: "تشيز أون توب كرست", en: "Cheese on Top Crust" }, sizes: ["medium", "large"] },
  { id: "thinCrunchy", name: { ar: "ثن آند كرنشي كرست", en: "Thin & Crunchy Crust" }, sizes: ["medium", "large"] },
  { id: "twinThinCrunchy", name: { ar: "توين ثن آند كرنشي كرست", en: "Twin Thin & Crunchy Crust" }, sizes: ["medium", "large"] },
];

export const crustById = Object.fromEntries(crusts.map((c) => [c.id, c]));
