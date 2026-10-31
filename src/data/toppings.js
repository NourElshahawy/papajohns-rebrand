/**
 * مكونات الـbuilder — مستخرجة من المنيو الحقيقي.
 * الصور في public/toppings — WebP بيتعمل من assets-src/ بـscripts/optimize-images.mjs:
 *   chip  → صورة الطبق في البانل (256px)
 *   layer → طبقة كاملة للصوص والجبنة — base path: <layer>-600.webp / <layer>-1200.webp (lib/img.js responsive)
 *   piece → قطعة واحدة بتتكرر على البيتزا (256px؛ null = مفيش صورة → رشّة نقط بلون topping.color)
 *   available: false → مخفي من البانل والوصفات
 *
 * category:  sauce | cheese | meat | chicken | veg
 * zIndex:    عجينة 10 < صوص 20 < جبنة 25 < باقي المكونات 30+
 * pieces:    عدد القطع اللي بتتوزع على البيتزا (للمكونات اللي بتتحط قطع)
 * exclusive: الفئة دي اختيار واحد بس (صوص واحد)
 * EXTRA_TOPPING_PRICE: سعر التوبينج الإضافي (25 ج.م — اتأكد في مراجعة REVIEW.md J2)
 */

export const EXTRA_TOPPING_PRICE = 25;
export const FREE_TOPPINGS = 2; // بيتزا "3 تشيز 2X توبينج" بتيجي بتوبينجين مجانًا

const SPREAD_CATEGORIES = ["sauce", "cheese"];

const t = (id, ar, en, category, extra = {}) => ({
  id,
  name: { ar, en },
  category,
  chip: `/toppings/${id}-chip.webp`,
  layer: SPREAD_CATEGORIES.includes(category) ? `/toppings/${id}-layer` : null,
  piece: SPREAD_CATEGORIES.includes(category) ? null : `/toppings/${id}-piece.webp`,
  pieces: 1,
  color: "#ccc",
  ...extra,
});

export const toppings = [
  // --- الصوص (اختيار واحد) ---
  t("pizzaSauce", "بيتزا صوص", "Pizza Sauce", "sauce", { zIndex: 20, color: "#b8321a", exclusive: true, free: true }),
  t("ranch", "رانش", "Ranch", "sauce", { zIndex: 20, color: "#f3ead8", exclusive: true, free: true }),
  t("bbq", "باربكيو", "BBQ Sauce", "sauce", { zIndex: 20, color: "#5a2b17", exclusive: true, free: true }),
  t("cream", "كريمة", "Cream Sauce", "sauce", { zIndex: 20, color: "#f7f1e3", exclusive: true, free: true }),
  t("buffalo", "بافلو", "Buffalo Sauce", "sauce", { zIndex: 20, color: "#d8521f", exclusive: true, free: true }),

  // --- الجبنة ---
  t("mozzarella", "موزاريلا", "Mozzarella", "cheese", { zIndex: 25, color: "#fbe9b2", free: true }),
  t("cheddar", "شيدر", "Cheddar", "cheese", { zIndex: 26, color: "#f4a83a" }),
  t("gouda", "جودة", "Gouda", "cheese", { zIndex: 26, color: "#f6c766" }),
  t("smokedCheese", "جبنة مدخّنة", "Smoked Cheese", "cheese", { zIndex: 26, color: "#e3b35c" }),

  // --- اللحوم ---
  t("pepperoni", "بيبروني", "Pepperoni", "meat", { zIndex: 30, pieces: 9, color: "#9c2a2a" }),
  t("italianSausage", "سجق إيطالي", "Italian Sausage", "meat", { zIndex: 31, pieces: 10, color: "#7a3b2b" }),
  t("smokedBeef", "لحمة مدخّنة", "Smoked Beef", "meat", { zIndex: 31, pieces: 8, color: "#6b2f2f" }),
  t("beefBacon", "بيكون بقري", "Beef Bacon", "meat", { zIndex: 31, pieces: 8, color: "#8d4040" }),
  t("tuna", "تونة", "Tuna", "meat", { zIndex: 31, pieces: 8, color: "#b78a6a" }),

  // --- الفراخ ---
  t("grilledChicken", "فراخ مشوية", "Grilled Chicken", "chicken", { zIndex: 32, pieces: 9, color: "#d9a46a" }),
  t("chickenSausage", "سجق فراخ", "Chicken Sausage", "chicken", { zIndex: 32, pieces: 9, color: "#e0b07a" }),
  t("chickenPepperoni", "بيبروني فراخ", "Chicken Pepperoni", "chicken", { zIndex: 32, pieces: 9, color: "#c98a5c" }),
  t("chickenPoppers", "تشيكن بوبرز", "Chicken Poppers", "chicken", { zIndex: 33, pieces: 7, color: "#c88a3f" }),

  // --- الخضار ---
  t("tomato", "طماطم", "Tomato", "veg", { zIndex: 34, pieces: 8, color: "#e23b2e" }),
  t("onion", "بصل", "Onion", "veg", { zIndex: 35, pieces: 10, color: "#b57bc6" }),
  t("greenPepper", "فلفل أخضر", "Green Pepper", "veg", { zIndex: 35, pieces: 9, color: "#3f9a3f" }),
  t("mushroom", "مشروم", "Mushroom", "veg", { zIndex: 35, pieces: 9, color: "#cdb59a" }),
  t("blackOlives", "زيتون أسود", "Black Olives", "veg", { zIndex: 36, pieces: 12, color: "#262222" }),
  t("jalapeno", "هالبينو", "Jalapeño", "veg", { zIndex: 36, pieces: 8, color: "#5bb04a" }),
  t("basil", "ريحان", "Basil", "veg", { zIndex: 37, pieces: 6, color: "#2f7a3a" }),
  t("thyme", "زعتر", "Thyme", "veg", { zIndex: 37, pieces: 36, color: "#4f6b3a", piece: null }),
];

export const toppingById = Object.fromEntries(toppings.map((x) => [x.id, x]));

export const toppingCategories = [
  { id: "sauce", name: { ar: "الصوص", en: "Sauce" } },
  { id: "cheese", name: { ar: "الجبنة", en: "Cheese" } },
  { id: "meat", name: { ar: "اللحوم", en: "Meats" } },
  { id: "chicken", name: { ar: "الفراخ", en: "Chicken" } },
  { id: "veg", name: { ar: "الخضار", en: "Veggies" } },
];
