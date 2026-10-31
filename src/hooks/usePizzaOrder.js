import { useEffect, useMemo, useReducer, useRef } from "react";
import { BUILDER_BASE_PIZZA_ID, pizzaById } from "../data/pizzas";
import { crustById } from "../data/crusts";
import { getPizzaPrice } from "../data/priceTiers";
import { EXTRA_TOPPING_PRICE, FREE_TOPPINGS, toppingById } from "../data/toppings";

/**
 * حالة الـbuilder كلها في reducer واحد.
 * phase: idle → building → baking → done → (reset) building
 */
export const PHASES = ["idle", "building", "baking", "done"];

/** الفرق بين كل مكوّن والتاني لما وصفة جاهزة بتتحط على العجينة */
const PRESET_STAGGER_MS = 120;

export const initialOrder = {
  phase: "idle",
  basePizzaId: BUILDER_BASE_PIZZA_ID,
  size: "medium",
  crust: "original",
  toppings: [], // ids بالترتيب اللي اتحطوا بيه
  orderId: null,
  // بيزيد مع كل "تفضية" (ابدأ من جديد / وصفة جاهزة / اطلب تاني). Pizza وOrderCard بيعملوا key
  // للطبقات والبنود بيه، فالقديم يخرج بأنيميشن والجديد يتعمل mount نضيف حتى لو نفس الـid.
  generation: 0,
};

export function orderReducer(state, action) {
  switch (action.type) {
    case "START":
      return state.phase === "idle" ? { ...state, phase: "building" } : state;

    case "ADD_TOPPING": {
      if (state.phase !== "building") return state;
      const topping = toppingById[action.id];
      if (!topping || state.toppings.includes(action.id)) return state;
      // الفئات الحصرية (الصوص): بنشيل اللي قبله
      const next = topping.exclusive
        ? state.toppings.filter((id) => toppingById[id].category !== topping.category)
        : state.toppings;
      return { ...state, toppings: [...next, action.id] };
    }

    case "REMOVE_TOPPING":
      if (state.phase !== "building") return state;
      return { ...state, toppings: state.toppings.filter((id) => id !== action.id) };

    // وصفة جاهزة: بنفضّي العجينة ونغيّر البيتزا الأساسية عشان السعر الحقيقي يتطبق.
    // المكونات نفسها بتتضاف واحدة واحدة من الـhook (ADD_TOPPING).
    case "APPLY_PRESET":
      if (state.phase !== "building" || !pizzaById[action.pizzaId]) return state;
      return { ...state, basePizzaId: action.pizzaId, toppings: [], generation: state.generation + 1 };

    // "ابدأ من جديد": عجينة فاضية والأساس يرجع للـbuilder
    case "CLEAR_TOPPINGS":
      if (state.phase !== "building") return state;
      return { ...state, toppings: [], basePizzaId: BUILDER_BASE_PIZZA_ID, generation: state.generation + 1 };

    case "SET_SIZE": {
      // لو العجينة الحالية مش متاحة في المقاس الجديد نرجع للأوريجينال
      const crustOk = crustById[state.crust]?.sizes.includes(action.size);
      return { ...state, size: action.size, crust: crustOk ? state.crust : "original" };
    }

    case "SET_CRUST":
      return { ...state, crust: action.crust };

    case "PLACE_ORDER":
      if (state.phase !== "building" || !hasSauce(state.toppings)) return state;
      return { ...state, phase: "baking", orderId: action.orderId ?? makeOrderId() };

    case "BAKE_DONE":
      return state.phase === "baking" ? { ...state, phase: "done" } : state;

    // "اطلب تاني": نرجع على البناء على طول (البانل يرجع)، مش على شاشة البداية
    case "RESET":
      return { ...initialOrder, phase: "building", generation: state.generation + 1 };

    default:
      return state;
  }
}

export function hasSauce(toppingIds) {
  return toppingIds.some((id) => toppingById[id]?.category === "sauce");
}

function makeOrderId() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/** الأسعار كلها derived — مش مخزّنة في الـstate. */
export function computeTotals(state) {
  const pizza = pizzaById[state.basePizzaId];
  // البيتزا "موجودة" من أول صوص — قبل كده الأساس مش محسوب والإجمالي 0
  const hasBase = hasSauce(state.toppings);
  const basePrice = hasBase ? (getPizzaPrice(pizza, state.crust, state.size) ?? 0) : 0;

  // مكونات البيتزا الأساسية داخلة في سعرها. الصوص والموزاريلا مجانًا دايمًا (free: true).
  // البيتزا القابلة للتعديل (3 تشيز 2X) بتيجي بـ FREE_TOPPINGS مجانًا؛ بعد كده EXTRA_TOPPING_PRICE.
  const included = new Set(pizza.ingredients);
  const freeSlots = pizza.customizable ? FREE_TOPPINGS : 0;
  const paidCandidates = state.toppings.filter((id) => !toppingById[id]?.free && !included.has(id));
  const lines = state.toppings.map((id) => {
    const t = toppingById[id];
    const paidIndex = paidCandidates.indexOf(id);
    const isFree = t.free || included.has(id) || (paidIndex > -1 && paidIndex < freeSlots);
    return { id, topping: t, price: isFree ? 0 : EXTRA_TOPPING_PRICE, isFree };
  });

  const extras = lines.reduce((sum, l) => sum + l.price, 0);
  return { pizza, hasBase, basePrice, lines, extras, total: basePrice + extras };
}

export function usePizzaOrder() {
  const [state, dispatch] = useReducer(orderReducer, initialOrder);
  const totals = useMemo(() => computeTotals(state), [state]);
  const presetTimers = useRef([]);

  const clearPresetTimers = () => {
    presetTimers.current.forEach(clearTimeout);
    presetTimers.current = [];
  };

  useEffect(() => clearPresetTimers, []);

  const actions = useMemo(
    () => ({
      start: () => dispatch({ type: "START" }),
      addTopping: (id) => dispatch({ type: "ADD_TOPPING", id }),
      removeTopping: (id) => dispatch({ type: "REMOVE_TOPPING", id }),
      toggleTopping: (id) =>
        dispatch({ type: state.toppings.includes(id) ? "REMOVE_TOPPING" : "ADD_TOPPING", id }),
      applyPreset: (pizzaId) => {
        clearPresetTimers();
        dispatch({ type: "APPLY_PRESET", pizzaId });
        pizzaById[pizzaId]?.ingredients.forEach((id, i) => {
          presetTimers.current.push(
            setTimeout(() => dispatch({ type: "ADD_TOPPING", id }), PRESET_STAGGER_MS * (i + 1)),
          );
        });
      },
      clearToppings: () => {
        clearPresetTimers();
        dispatch({ type: "CLEAR_TOPPINGS" });
      },
      setSize: (size) => dispatch({ type: "SET_SIZE", size }),
      setCrust: (crust) => dispatch({ type: "SET_CRUST", crust }),
      placeOrder: () => {
        clearPresetTimers();
        dispatch({ type: "PLACE_ORDER" });
      },
      bakeDone: () => dispatch({ type: "BAKE_DONE" }),
      reset: () => {
        clearPresetTimers();
        dispatch({ type: "RESET" });
      },
    }),
    [state.toppings],
  );

  return { state, totals, canOrder: state.phase === "building" && hasSauce(state.toppings), ...actions };
}
