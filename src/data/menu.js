/**
 * المنيو (غير البيتزا) — الأصناف والأسعار الحقيقية من papajohnsegypt.com (31 أكتوبر 2026).
 * المفتاح = category في src/routes.js (menuCategories).
 *
 * image  = WebP 800px في public/menu/<category>/<id>.webp — الأصل بيتنزل لـassets-src/menu بـscripts/fetch-menu-images.mjs
 *          وبعدين scripts/optimize-images.mjs بيعمل الـWebP
 * remote = الصورة الأصلية على الموقع الرسمي (السكريبت بينزل منها)
 * price  = سعر واحد بالجنيه، أو sizes = [{ label, price }] لأكتر من حجم
 */

export const MENU_IMAGE_BASE = "https://www.papajohnsegypt.com/images/Products/";

const item = (category, id, ar, en, img, extra = {}) => ({
  id,
  name: { ar, en },
  image: `/menu/${category}/${id}.webp`,
  remote: `${MENU_IMAGE_BASE}${img}.jpg`,
  description: null,
  price: null,
  sizes: null,
  ...extra,
});

const size = (ar, en, price) => ({ label: { ar, en }, price });
const desc = (ar, en) => ({ description: { ar, en } });

const EIGHT_PIECES = desc("8 قطع", "8 pieces");
const roll = (id, ar, en, img) => item("rollsSquad", id, ar, en, img, { price: 170, ...EIGHT_PIECES });

export const menuItems = {
  rollsSquad: [
    roll("cheeseBurgerRolls", "تشيز برجر رولز", "Cheeseburger Rolls", "product_149_1782796264"),
    roll("smokyRolls", "سموكي رولز", "Smoky Rolls", "product_153_1782796281"),
    roll("spicyThreeCheeseRolls", "سبايس ثري تشيز رولز", "Spicy Three Cheese Rolls", "product_154_1782796295"),
    roll("chickenRanchSmokedRolls", "تشيكن رانش نكهة الجبنة المدخنة رولز", "Chicken Ranch Smoked Cheese Rolls", "product_150_1782796313"),
    roll("chickenRanchPepperoniRolls", "تشيكن رانش نكهة البيبروني رولز", "Chicken Ranch Pepperoni Rolls", "product_151_1782796328"),
    roll("chickenRanchKoreanRolls", "تشيكن رانش نكهة كورية حارة رولز", "Chicken Ranch Spicy Korean Rolls", "product_152_1782796349"),
    roll("tunaRanchRolls", "تونة رانش رولز", "Tuna Ranch Rolls", "product_155_1782796872"),
    roll("gardenRanchRolls", "جاردن سبيشيال رانش رولز", "Garden Special Ranch Rolls", "product_156_1782797072"),
    roll("spicyChickenRanchRolls", "سبايسي تشيكن رانش رولز", "Spicy Chicken Ranch Rolls", "product_157_1782797276"),
    roll("pepperoniRolls", "بيبروني رولز", "Pepperoni Rolls", "product_158_1782799220"),
    roll("spicyPepperoniRanchRolls", "سبايسي بيبروني رانش رولز", "Spicy Pepperoni Ranch Rolls", "product_159_1782799239"),
    roll("threeCheeseRolls", "ثري تشيز رولز", "Three Cheese Rolls", "product_160_1782799180"),
  ],

  appetizers: [
    item("appetizers", "breadSticks", "بريد ستيكس", "Breadsticks", "product_76_1768356147", {
      price: 56,
      ...desc(
        "اصابع من عجينة بابا جونز الطازجة مخبوزة وتقدم مع صوص الباربيكيو",
        "Baked sticks of fresh Papa John's dough, served with BBQ sauce",
      ),
    }),
    item("appetizers", "cheesyBreadSticks", "تشيزي بريد ستيكس", "Cheesy Breadsticks", "product_129_1768368508", { price: 86 }),
    item("appetizers", "cheeseSticks", "تشيز ستيكس", "Cheese Sticks", "product_77_1768357879", {
      price: 111,
      ...desc(
        "عجينة بابا جونز الطازجة مع خليط من صوص الثوم والموتزاريلا تقدم مع صوص الباربيكيو",
        "Fresh Papa John's dough with garlic sauce and mozzarella, served with BBQ sauce",
      ),
    }),
    item("appetizers", "potatoWedges", "بطاطس ودجز", "Potato Wedges", "product_84_1768358353", { price: 95 }),
    item("appetizers", "papaPlatter", "بابا بلاتر", "Papa Platter", "product_143_1768368484", {
      price: 300,
      ...desc(
        "بطاطس ويدجز + تشيز رولز 8 قطع + تشيكن بوبرز 5 قطع + أجنحة دجاج 6 قطع + صوص",
        "Potato wedges + 8 cheese rolls + 5 chicken poppers + 6 chicken wings + sauce",
      ),
    }),
    item("appetizers", "grilledWings", "أجنحة الدجاج المشوية", "Grilled Chicken Wings", "product_78_1768425596", {
      sizes: [size("6 قطع", "6 pcs", 140), size("10 قطع", "10 pcs", 226)],
      ...desc("أورجينال، باربكيو، أو بافلو", "Original, BBQ or Buffalo"),
    }),
    item("appetizers", "chickenPoppers", "تشيكن بوبرز", "Chicken Poppers", "product_116_1768425550", {
      sizes: [size("9 قطع", "9 pcs", 188)],
    }),
  ],

  papadias: [
    item("papadias", "spicyChickenRanchPapadia", "كرانشي بابادياس تشيكن رانش حار", "Spicy Chicken Ranch Papadia", "product_139_1768532136", { price: 170 }),
    item("papadias", "smokyChickenRanchPapadia", "كرانشي بابادياس سموكي تشيكن رانش", "Smoky Chicken Ranch Papadia", "product_138_1768532151", { price: 170 }),
    item("papadias", "spicyItalianPapadia", "كرانشي بابادياس إيطالية حارة", "Spicy Italian Papadia", "product_137_1768532161", { price: 200 }),
    item("papadias", "pepperoniSausagePapadia", "بابادياس مقرمشة بيبروني وسجق", "Pepperoni & Sausage Papadia", "product_141_1768532176", { price: 200 }),
    item("papadias", "gardenPapadia", "جاردن كرانشي بابادياس", "Garden Papadia", "product_140_1768532186", { price: 130 }),
  ],

  salads: [
    item("salads", "saladBox", "سالاد بوكس", "Salad Box", "product_66_1768465213", { price: 155 }),
    item("salads", "greenBeans", "جرين بينز", "Green Beans", "product_91_1768489651", { price: 48 }),
    item("salads", "coleslaw", "كول سلو", "Coleslaw", "product_99_1768465224", { price: 48 }),
    item("salads", "potatoMayo", "بوتيتو مايو", "Potato Mayo", "product_101_1768489172", { price: 48 }),
  ],

  sauces: [
    item("sauces", "spicyGarlicSauce", "سبايسي جارلك صوص", "Spicy Garlic Sauce", "Spicy-Garlic-Sauce", { price: 25 }),
    item("sauces", "bbqSauce", "باربيكيو صوص", "BBQ Sauce", "product_12_1768452802", { price: 25 }),
    item("sauces", "ranchSauce", "رانش صوص", "Ranch Sauce", "product_13_1768452814", { price: 25 }),
    item("sauces", "garlicSauce", "جارلك صوص", "Garlic Sauce", "product_11_1768452971", { price: 25 }),
  ],

  beverages: [
    item("beverages", "cola", "كولا", "Cola", "Coca-Cola-website", {
      sizes: [size("300 مل", "300 ml", 30), size("500 مل", "500 ml", 40), size("1 لتر", "1 L", 60)],
    }),
    item("beverages", "water", "مياه معدنية", "Mineral Water", "Dasani-Logo", {
      sizes: [size("صغيرة", "Small", 20)],
    }),
  ],

  desserts: [
    item("desserts", "cookiesCreamPapadia", "كوكيز اند كريم كرانشي بابادياس", "Cookies & Cream Papadia", "product_136_1768536996", {
      price: 120,
      ...desc(
        "كريسبي ساندويتش محشو بحشوة التشيز كيك وكوكيز مفرومة مع صلصة الشوكولاتة",
        "Crispy sandwich filled with cheesecake cream and crushed cookies, with chocolate sauce",
      ),
    }),
    item("desserts", "cookiesCreamRolls", "كوكيز اند كريم رولز", "Cookies & Cream Rolls", "product_92_1768546628", { price: 110 }),
    item("desserts", "chocolatePie", "فطيرة شيكولاتة", "Chocolate Pie", "product_86_1768536959", { price: 95 }),
    item("desserts", "chocoRolls", "شوكو رولز", "Choco Rolls", "product_133_1768536973", { price: 79 }),
  ],
};
