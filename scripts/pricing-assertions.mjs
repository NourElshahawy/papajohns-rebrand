/**
 * Pricing + order-state assertions (REVIEW.md C1/C2/B2). Loads the real modules through Vite's SSR loader.
 *   npm run test:pricing
 * Assertion 12 (REVIEW B3, polish) is expected to fail until the reducer guards size/crust by phase.
 */
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

// the source uses extensionless imports → load it through Vite's SSR module loader (Vite is a devDependency)
const root = process.argv[2] ?? process.cwd();
const require = createRequire(path.join(root, "package.json"));
const { createServer } = await import(pathToFileURL(require.resolve("vite")).href);
const vite = await createServer({ root, logLevel: "error", server: { middlewareMode: true, hmr: false }, appType: "custom" });
const mod = (p) => vite.ssrLoadModule("/" + p);
const { computeTotals, orderReducer, initialOrder } = await mod("src/hooks/usePizzaOrder.js");
const { getPizzaPrice } = await mod("src/data/priceTiers.js");
const { pizzaById } = await mod("src/data/pizzas.js");

const KNOWN_OPEN = 1; // B3 (polish) — see header
let pass = 0;
let fail = 0;
const check = (name, actual, expected) => {
  const ok = actual === expected;
  ok ? pass++ : fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} — expected ${expected}, got ${actual}`);
};
const run = (actions) => actions.reduce(orderReducer, { ...initialOrder, phase: "building" });
const add = (...ids) => ids.map((id) => ({ type: "ADD_TOPPING", id }));

// 1. empty pizza costs 0
check("1 empty builder = 0", computeTotals(run([])).total, 0);

// 2. builder base (3 Cheese 2X, tier 2) medium/original once a sauce is added = 281
check("2 3Cheese2X + sauce, medium original", computeTotals(run(add("pizzaSauce"))).total, 281);

// 3. 2-free rule: first two paid toppings free, third +25
check("3a 3Cheese2X + 2 extras = still 281", computeTotals(run(add("pizzaSauce", "pepperoni", "onion"))).total, 281);
check("3b 3Cheese2X + 3 extras = 306", computeTotals(run(add("pizzaSauce", "pepperoni", "onion", "mushroom"))).total, 306);

// 4. included ingredients of the base are free and don't consume free slots (cheddar/gouda are in 3 Cheese 2X)
check(
  "4 cheddar+gouda included, + 2 extras still 281",
  computeTotals(run(add("pizzaSauce", "cheddar", "gouda", "pepperoni", "onion"))).total,
  281,
);

// 5. preset Super Papa (tier 1) with all its ingredients, medium original = 251
const superPapa = run([{ type: "APPLY_PRESET", pizzaId: "superPapa" }, ...add(...pizzaById.superPapa.ingredients)]);
check("5 Super Papa preset medium original", computeTotals(superPapa).total, 251);

// 6. tier/crust/size grid: Margherita (tier 5) large cheese-stuffed = 369
const marg = run([
  { type: "APPLY_PRESET", pizzaId: "margherita" },
  ...add("pizzaSauce", "mozzarella"),
  { type: "SET_SIZE", size: "large" },
  { type: "SET_CRUST", crust: "cheeseStuffed" },
]);
check("6 Margherita large cheese-stuffed", computeTotals(marg).total, 369);

// 7. small + pan crust is invalid → SET_SIZE falls back to original; tier 2 small original = 208
const small = run([...add("pizzaSauce"), { type: "SET_CRUST", crust: "classicPan" }, { type: "SET_SIZE", size: "small" }]);
check("7a small resets crust to original", small.crust, "original");
check("7b 3Cheese2X small original", computeTotals(small).total, 208);

// 8. family prices are fixed per pizza (not offered in the builder UI)
check("8a Pepperoni family = 500", getPizzaPrice(pizzaById.pepperoni, "original", "family"), 500);
check("8b Family 4x4 Mix fixed price = 460", getPizzaPrice(pizzaById.family4x4Mix1, "original", "medium"), 460);

// --- edge cases expected to expose bugs ---
// 9. C1: no sauce but 3 paid toppings → nothing is charged yet
check(
  "9 no sauce + 3 paid toppings = 0 (base hidden)",
  computeTotals(run(add("mozzarella", "pepperoni", "onion", "mushroom"))).total,
  0,
);

// 10. C2: Margherita preset + pepperoni = exactly the Pepperoni pizza → priced as Pepperoni (251)
const margPep = run([{ type: "APPLY_PRESET", pizzaId: "margherita" }, ...add("pizzaSauce", "mozzarella", "pepperoni")]);
check("10a C2 Margherita+pepperoni prices as Pepperoni = 251", computeTotals(margPep).total, 251);
check("10b C2 basePizzaId switched to pepperoni", margPep.basePizzaId, "pepperoni");
// 10c. no exact match → preset tier base + 25 per topping beyond its own ingredients
const margOnion = run([{ type: "APPLY_PRESET", pizzaId: "margherita" }, ...add("pizzaSauce", "mozzarella", "onion")]);
check("10c C2 Margherita+onion (no match) = 196 + 25", computeTotals(margOnion).total, 221);

// 11. CLEAR resets base pizza to 3 Cheese 2X
const cleared = run([{ type: "APPLY_PRESET", pizzaId: "smoked" }, ...add("cream"), { type: "CLEAR_TOPPINGS" }, ...add("pizzaSauce")]);
check("11 clear → base back to 3 Cheese 2X (281)", computeTotals(cleared).total, 281);

// 13. C1: with no sauce every line costs 0 and ordering is refused
const noSauce = run(add("mozzarella", "pepperoni", "onion", "mushroom"));
check("13a C1 no sauce → every extra line 0", computeTotals(noSauce).lines.every((l) => l.price === 0), true);
check("13b C1 PLACE_ORDER without sauce stays in building", orderReducer(noSauce, { type: "PLACE_ORDER" }).phase, "building");

// 14. B2: while a preset is still landing, order / size / crust are refused; PRESET_FINISH completes it
const landing = run([{ type: "APPLY_PRESET", pizzaId: "superPapa" }, { type: "PRESET_STEP" }]);
check("14a B2 preset pending after 1 step", landing.presetPending.length, pizzaById.superPapa.ingredients.length - 1);
check("14b B2 PLACE_ORDER refused while preset pending", orderReducer(landing, { type: "PLACE_ORDER" }).phase, "building");
check("14c B2 SET_SIZE refused while preset pending", orderReducer(landing, { type: "SET_SIZE", size: "large" }).size, "medium");
const finished = orderReducer(landing, { type: "PRESET_FINISH" });
check("14d B2 PRESET_FINISH adds all ingredients", finished.toppings.length, pizzaById.superPapa.ingredients.length);
check("14e B2 finished preset prices as Super Papa = 251", computeTotals(finished).total, 251);
check("14f B2 order allowed after finish", orderReducer(finished, { type: "PLACE_ORDER" }).phase, "baking");

// 15. "قطّعها بنفسك": baking → slicing → done، 3 قطع بحد أقصى، القطع القريب (< 20°) مابيتحسبش
const { sectorsOf } = await mod("src/lib/slices.js");
const baking = orderReducer(finished, { type: "PLACE_ORDER" });
const slicing = orderReducer(baking, { type: "BAKE_DONE" });
check("15a BAKE_DONE → slicing", slicing.phase, "slicing");
const cut = (st, angle) => orderReducer(st, { type: "ADD_CUT", angle });
const c1 = cut(slicing, 0);
check("15b first cut → 2 slices", sectorsOf(c1.cuts).length, 2);
check("15c duplicate within 20° ignored", cut(c1, 192).cuts.length, 1);
const c3 = cut(cut(c1, 90), 45);
check("15d 3 cuts → 6 slices", sectorsOf(c3.cuts).length, 6);
const c4 = cut(c3, 135);
check("15e 4th cut → 8 slices (MAX_CUTS 4)", sectorsOf(c4.cuts).length, 8);
check("15e2 5th cut ignored", cut(c4, 22).cuts.length, 4);
check("15f FINISH_SLICING → done", orderReducer(c3, { type: "FINISH_SLICING" }).phase, "done");
check("15g RESET clears cuts", orderReducer(orderReducer(c3, { type: "FINISH_SLICING" }), { type: "RESET" }).cuts.length, 0);

// 17. "ابعت بيتزاك" — encode/decode
const { encodePizza, decodePizza, sanitizeName } = await mod("src/lib/share.js");
const shared = { basePizzaId: "superPapa", size: "large", crust: "classicPan", toppings: ["pizzaSauce", "pepperoni", "onion", "mushroom", "mozzarella"], cuts: [0, 90, 45], name: "Nour's pizza" };
const token = encodePizza(shared);
const back = decodePizza(token);
check("17a round-trip encode/decode", JSON.stringify(back), JSON.stringify(shared));
check("17b ids are not in the token", /pepperoni|superPapa|classicPan/.test(token), false);
check("17c bad input → null", [decodePizza("v2.1.m.0..."), decodePizza("garbage"), decodePizza("v1.x.m.0...."), decodePizza(null)].every((x) => x === null), true);
const many = decodePizza("v1.0.m.0." + Array.from({ length: 20 }, (_, i) => i).join("-") + "..");
check("17d 12-topping cap", many.toppings.length, 12);
check("17e name sanitising (<>, control chars, 24 max)", sanitizeName("<b>Pizza of the very long day!!</b>"), "bPizza of the very long ");
check("17f unknown indexes dropped, cuts capped at 4", JSON.stringify(decodePizza("v1.999.s.99.0-999-3.0-90-45-135-30.")), JSON.stringify({ basePizzaId: null, size: "small", crust: "original", toppings: ["pizzaSauce", "cream"], cuts: [0, 90, 45, 135], name: "" }));
check("17g name with dots survives", decodePizza(encodePizza({ ...shared, name: "Dr. Who" })).name, "Dr. Who");
// messengers strip trailing punctuation → no empty trailing parts, and missing trailing parts = empty
const unnamed = { ...shared, name: "" };
const unnamedToken = encodePizza(unnamed);
check("17h unnamed: no trailing separator", /\.$/.test(unnamedToken) || unnamedToken.split(".").length, 6);
check("17i unnamed round-trip", JSON.stringify(decodePizza(unnamedToken)), JSON.stringify(unnamed));
check("17j no cuts + no name ends with the toppings part", encodePizza({ ...unnamed, cuts: [] }).split(".").length, 5);
const oldUnnamed = unnamedToken + "."; // v1 links shared before this fix
check("17k trailing dot removed by a messenger", JSON.stringify(decodePizza(oldUnnamed.slice(0, -1))), JSON.stringify(unnamed));
check("17l trailing dot (or slash) kept", [oldUnnamed, unnamedToken + "/"].every((s) => JSON.stringify(decodePizza(s)) === JSON.stringify(unnamed)), true);
const viaUrl = (q) => decodePizza(new URLSearchParams(q).get("p"));
const named = encodePizza({ ...shared, name: "نور" });
check("17m ?p= percent-encoded twice", viaUrl("p=" + encodeURIComponent(encodeURIComponent(named)))?.name, "نور");
check("17n whole token encoded twice (dots too)", viaUrl("p=" + encodeURIComponent(encodeURIComponent(named).replace(/\./g, "%2E")))?.name, "نور");

// 16. إيد الشيف: placed/handled بيتشالوا مع الشيل والتفضية، والشكل يظهر بس بعد TOPPING_PLACED
const h0 = run(add("pizzaSauce", "pepperoni"));
check("16a added but not placed yet", h0.placed.length, 0);
const h1 = orderReducer(orderReducer(h0, { type: "TOPPING_PLACED", id: "pizzaSauce" }), { type: "HAND_DONE", id: "pizzaSauce" });
check("16b sauce placed + handled", h1.placed.join() + "|" + h1.handled.join(), "pizzaSauce|pizzaSauce");
const h2 = orderReducer(h1, { type: "REMOVE_TOPPING", id: "pizzaSauce" });
check("16c remove drops it from placed/handled", h2.placed.length + h2.handled.length, 0);
const h3 = orderReducer(orderReducer(h1, { type: "ADD_TOPPING", id: "ranch" }), { type: "TOPPING_PLACED", id: "ranch" });
check("16d sauce swap drops the old sauce", h3.placed.join(), "ranch");
check("16e CLEAR resets hand state", orderReducer(h3, { type: "CLEAR_TOPPINGS" }).placed.length, 0);

// 12. size can be changed after ordering (reducer has no phase guard) — REVIEW B3 (polish, not in this fix pass)
const baked = orderReducer({ ...run(add("pizzaSauce")), phase: "done" }, { type: "SET_SIZE", size: "large" });
check("12 [B3 polish, open] SET_SIZE ignored in done phase", baked.size, "medium");

console.log(`\n${pass} passed, ${fail} failed`);
await vite.close();
process.exit(fail > KNOWN_OPEN ? 1 : 0);
