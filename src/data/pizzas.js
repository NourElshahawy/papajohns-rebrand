/**
 * منيو البيتزا الحقيقي — المصدر: papajohnsegypt.com/pizzas.php (30 أكتوبر 2026)
 * tier → مصفوفة الأسعار في priceTiers.js
 * familyPrice → سعر المقاس العائلي (أوريجينال) لو متاح
 * ingredients → ids من toppings.js
 * shortName → اسم قصير لشريط "وصفات جاهزة" بس (الأسماء الطويلة المتشابهة بتتقص لنفس الكلام — REVIEW-2 #10)
 */

const p = (id, ar, en, tier, ingredients, extra = {}) => ({
  id,
  name: { ar, en },
  tier,
  ingredients,
  image: `/menu/pizzas/${id}.png`,
  ...extra,
});

export const pizzas = [
  p("family4x4Mix1", "فاميلي ٤×٤ ميكس ١", "Family 4×4 Mix 1", null, [], {
    fixedPrice: 460,
    familyPrice: 460,
    familyOnly: true,
    description: { ar: "٤ أنواع في بيتزا عائلية واحدة: سوبر بابا، تشيكن باربكيو، جاردن سبيشيال، مارجريتا", en: "Four pizzas in one family pizza: Super Papa, Chicken BBQ, Garden Special, Margherita" },
  }),
  p("family4x4Mix2", "فاميلي ٤×٤ ميكس ٢", "Family 4×4 Mix 2", null, [], {
    fixedPrice: 460,
    familyPrice: 460,
    familyOnly: true,
    description: { ar: "٤ أنواع في بيتزا عائلية واحدة: تشيكن سوبر بابا، بيبروني، مارجريتا، جاردن سبيشيال", en: "Four pizzas in one family pizza: Chicken Super Papa, Pepperoni, Margherita, Garden Special" },
  }),
  p("chickenRanchPepperoni", "تشيكن رانش - نكهة البيبروني", "Chicken Ranch – Pepperoni Flavor", 7, ["ranch", "grilledChicken", "tomato", "mushroom"], { familyPrice: 550, isNew: true, shortName: { ar: "رانش · بيبروني", en: "Ranch · Pepperoni" } }),
  p("chickenRanchSmoky", "تشيكن رانش - نكهة مدخنة", "Chicken Ranch – Smoky Flavor", 7, ["ranch", "grilledChicken", "tomato", "mushroom"], { familyPrice: 550, isNew: true, shortName: { ar: "رانش · مدخنة", en: "Ranch · Smoky" } }),
  p("chickenRanchKorean", "تشيكن رانش - نكهة كورية حارة", "Chicken Ranch – Spicy Korean", 7, ["ranch", "grilledChicken", "tomato", "mushroom"], { familyPrice: 550, isNew: true, shortName: { ar: "رانش · كوري", en: "Ranch · Korean" } }),
  p("margherita", "مارجريتا", "Margherita", 5, ["pizzaSauce", "mozzarella"], { familyPrice: 360 }),
  p("sixCheese", "6 تشيز", "6 Cheese", 2, ["pizzaSauce", "gouda", "cheddar", "mozzarella"], { familyPrice: 500, description: { ar: "جودة، شيدر، رومانو، موزاريلا، إيدام، إيمنتال", en: "Gouda, cheddar, Romano, mozzarella, Edam, Emmental" } }),
  p("smoked", "البيتزا المدخنة", "Smoked Pizza", 2, ["cream", "smokedBeef", "smokedCheese", "onion", "gouda", "cheddar"], { familyPrice: 500 }),
  p("threeCheese2x", "3 تشيز 2X توبينج", "3 Cheese 2X Topping", 2, ["pizzaSauce", "mozzarella", "cheddar", "gouda"], { customizable: true, description: { ar: "٣ أنواع جبنة + توبينجين من اختيارك", en: "Three cheeses plus two toppings of your choice" } }),
  p("spicyChickenRanch", "سبايسي تشيكن رانش", "Spicy Chicken Ranch", 3, ["ranch", "grilledChicken", "tomato", "mushroom", "jalapeno"], { familyPrice: 525 }),
  p("spicyPepperoniRanch", "سبايسي بيبروني رانش", "Spicy Pepperoni Ranch", 3, ["ranch", "pepperoni", "jalapeno", "mozzarella"]),
  p("smokyRanch", "سموكي رانش", "Smoky Ranch", 3, ["ranch", "smokedCheese", "greenPepper", "onion", "mozzarella", "grilledChicken", "chickenSausage"]),
  p("superPapa", "سوبر بابا", "Super Papa", 1, ["pizzaSauce", "pepperoni", "italianSausage", "smokedBeef", "onion", "greenPepper", "mushroom", "blackOlives"], { familyPrice: 535 }),
  p("pepperoni", "بيبروني", "Pepperoni", 1, ["pizzaSauce", "pepperoni", "mozzarella"], { familyPrice: 500 }),
  p("littleItaly", "ليتل إيطالي", "Little Italy", 1, ["pizzaSauce", "pepperoni", "italianSausage", "mushroom", "blackOlives", "thyme"]),
  // صوصها الحقيقي برجر صوص ومالوش صورة طبقة — مخفية من الوصفات لحد ما burgerSauce-layer.png تيجي
  // (وساعتها ضيف burgerSauce في toppings.js وفي المكونات هنا وشيل available: false)
  p("cheeseBurger", "تشيز برجر", "Cheese Burger", 1, ["italianSausage", "tomato", "onion", "mozzarella"], { available: false }),
  p("chickenSuperPapa", "تشيكن سوبر بابا", "Chicken Super Papa", 1, ["pizzaSauce", "grilledChicken", "chickenSausage", "chickenPepperoni", "onion", "greenPepper", "mushroom", "blackOlives"], { familyPrice: 500 }),
  p("chickenRanchSuperPapa", "تشيكن رانش سوبر بابا", "Chicken Ranch Super Papa", 1, ["ranch", "grilledChicken", "chickenSausage", "chickenPepperoni", "onion", "greenPepper", "mushroom", "blackOlives"], { familyPrice: 500 }),
  p("chickenBbq", "تشيكن باربكيو", "Chicken BBQ", 1, ["bbq", "grilledChicken", "onion", "mushroom"], { familyPrice: 500 }),
  p("baconSpicyRanchPoppers", "بيكون آند سبايسي رانش تشيكن بوبرز", "Bacon & Spicy Ranch Chicken Poppers", 4, ["ranch", "beefBacon", "chickenPoppers", "onion", "jalapeno", "mozzarella"]),
  p("baconBbqPoppers", "بيكون آند باربكيو تشيكن بوبرز", "Bacon & BBQ Chicken Poppers", 4, ["bbq", "beefBacon", "chickenPoppers", "onion", "mozzarella"]),
  p("baconBuffaloPoppers", "بيكون آند سبايسي بافلو تشيكن بوبرز", "Bacon & Spicy Buffalo Chicken Poppers", 4, ["buffalo", "beefBacon", "chickenPoppers", "onion", "jalapeno", "mozzarella"]),
  p("gardenSpecial", "جاردن سبيشيال", "Garden Special", 1, ["pizzaSauce", "tomato", "onion", "greenPepper", "mushroom", "blackOlives"], { familyPrice: 500 }),
  p("ranchGardenSpecial", "رانش جاردن سبيشيال", "Ranch Garden Special", 1, ["ranch", "tomato", "onion", "greenPepper", "mushroom", "blackOlives"], { familyPrice: 500 }),
  p("tuna", "بيتزا التونة", "Tuna Pizza", 6, ["pizzaSauce", "tuna", "tomato", "onion", "greenPepper"]),
  p("tunaRanch", "تونة رانش", "Tuna Ranch", 6, ["ranch", "tuna", "tomato", "onion", "greenPepper"]),
];

export const pizzaById = Object.fromEntries(pizzas.map((x) => [x.id, x]));

/** البيتزا اللي الـbuilder بيبني عليها */
export const BUILDER_BASE_PIZZA_ID = "threeCheese2x";
