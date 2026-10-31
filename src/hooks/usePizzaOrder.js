import { useEffect, useMemo, useReducer, useRef } from "react";
import { BUILDER_BASE_PIZZA_ID, pizzaById, pizzas } from "../data/pizzas";
import { crustById } from "../data/crusts";
import { getPizzaPrice } from "../data/priceTiers";
import { EXTRA_TOPPING_PRICE, FREE_TOPPINGS, toppingById } from "../data/toppings";
import { isNewCut, normalizeCut } from "../lib/slices";
import { sanitizeName } from "../lib/share";

/**
 * حالة الـbuilder كلها في reducer واحد.
 * phase: idle → building → baking → slicing → done → (reset) building
 */
export const PHASES = ["idle", "building", "baking", "slicing", "done"];

/** الفرق بين كل مكوّن والتاني لما وصفة جاهزة بتتحط على العجينة */
const PRESET_STAGGER_MS = 120;

export const initialOrder = {
  phase: "idle",
  basePizzaId: BUILDER_BASE_PIZZA_ID,
  size: "medium",
  crust: "original",
  toppings: [], // ids بالترتيب اللي اتحطوا بيه
  orderId: null,
  // وصفة جاهزة لسه بتنزل على العجينة: المكونات اللي فاضلة بالترتيب (PRESET_STEP كل 120ms).
  // طول ما فيه حاجة هنا: الطلب والمقاس والعجينة متقفلين (REVIEW B2)
  presetPending: [],
  // بيزيد مع كل "تفضية" (ابدأ من جديد / وصفة جاهزة / اطلب تاني). Pizza وOrderCard بيعملوا key
  // للطبقات والبنود بيه، فالقديم يخرج بأنيميشن والجديد يتعمل mount نضيف حتى لو نفس الـid.
  generation: 0,
  // "قطّعها بنفسك": زوايا القطع بالدرجات [0, 180) — بحد أقصى 4 (8 شرايح). الشرايح = f(cuts) (lib/slices)
  cuts: [],
  // إيد الشيف (ChefHand): كل مكوّن بيتضاف بيستنى الإيد.
  //   placed  = المكوّن اتساب على البيتزا (الشكل بتاعه يظهر)
  //   handled = الإيد خلصت شغلها (الطابور يتحرك للي بعده)
  // الشيل والتفضية فوريين ومن غير إيد (بيشيلوا من الاتنين).
  placed: [],
  handled: [],
  // "سمّي بيتزاك" (24 حرف) — بيظهر في الإيصال وعلى غطا العلبة وفي لينك المشاركة
  name: "",
  // "شوفها بتتعمل" شغال: أي action من المستخدم بيتتجاهل (REVIEW-2 #1) — خطوات العرض نفسها بتيجي بـauto
  replaying: false,
};

/** actions المستخدم — وقت العرض (replaying) بتتجاهل إلا لو جاية من العرض نفسه (auto) */
const USER_ACTIONS = new Set([
  "START",
  "ADD_TOPPING",
  "REMOVE_TOPPING",
  "APPLY_PRESET",
  "PRESET_FINISH",
  "CLEAR_TOPPINGS",
  "SET_SIZE",
  "SET_CRUST",
  "SET_NAME",
  "PLACE_ORDER",
  "ADD_CUT",
  "FINISH_SLICING",
]);

/** البيتزا المتشاركة لازم يبقى فيها صوص عشان تتطلب — لو مفيش بنبدأ بالبيتزا صوص */
const withSauce = (ids) => (hasSauce(ids) ? ids : ["pizzaSauce", ...ids]);

/** المقاس + العجينة من اللينك (لو العجينة مش متاحة في المقاس → أوريجينال) */
const sharedBase = (state, p) => ({
  basePizzaId: p.basePizzaId ?? BUILDER_BASE_PIZZA_ID,
  size: p.size,
  crust: crustById[p.crust]?.sizes.includes(p.size) ? p.crust : "original",
  name: p.name,
});

/** placed/handled بيفضلوا جوه toppings بس (الصوص الحصري بيشيل اللي قبله، الشيل، التفضية) */
const keepIn = (list, toppings) => list.filter((id) => toppings.includes(id));
const syncHand = (st) => ({ ...st, placed: keepIn(st.placed, st.toppings), handled: keepIn(st.handled, st.toppings) });

/** إضافة مكوّن (الصوص حصري: بيشيل اللي قبله). null = مفيش تغيير */
function withTopping(toppingIds, id) {
  const topping = toppingById[id];
  if (!topping || toppingIds.includes(id)) return null;
  const next = topping.exclusive ? toppingIds.filter((x) => toppingById[x].category !== topping.category) : toppingIds;
  return [...next, id];
}

const sameSet = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

/**
 * المكونات بقت بالظبط بيتزا حقيقية؟ → الأساس يبقى هي (مارجريتا + بيبروني = بيبروني 251، REVIEW C2).
 * لو الأساس الحالي نفسه مطابق بيفضل (6 تشيز و3 تشيز 2X ليهم نفس المكونات، وكذلك وصفات التشيكن رانش).
 * غير كده الأساس مايتغيرش: سعر الوصفة + 25 لكل مكوّن برّه مكوناتها.
 */
function matchBase(state) {
  if (state.presetPending.length) return state;
  const current = pizzaById[state.basePizzaId];
  if (sameSet(current.ingredients, state.toppings)) return state;
  const candidates = pizzas.filter((p) => !p.familyOnly && p.available !== false && p.ingredients.length);
  const match =
    candidates.find((p) => p.id === BUILDER_BASE_PIZZA_ID && sameSet(p.ingredients, state.toppings)) ??
    candidates.find((p) => sameSet(p.ingredients, state.toppings));
  return match ? { ...state, basePizzaId: match.id } : state;
}

export function orderReducer(state, action) {
  if (state.replaying && USER_ACTIONS.has(action.type) && !action.auto) return state;
  switch (action.type) {
    case "START":
      return state.phase === "idle" ? { ...state, phase: "building" } : state;

    case "ADD_TOPPING": {
      if (state.phase !== "building") return state;
      const toppings = withTopping(state.toppings, action.id);
      if (!toppings) return state;
      return syncHand(
        matchBase({ ...state, toppings, presetPending: state.presetPending.filter((id) => id !== action.id) }),
      );
    }

    case "REMOVE_TOPPING":
      if (state.phase !== "building") return state;
      return syncHand(
        matchBase({
          ...state,
          toppings: state.toppings.filter((id) => id !== action.id),
          presetPending: state.presetPending.filter((id) => id !== action.id),
        }),
      );

    // الإيد ساب المكوّن على البيتزا / خلصت ومشيت
    case "TOPPING_PLACED":
      if (!state.toppings.includes(action.id) || state.placed.includes(action.id)) return state;
      return { ...state, placed: [...state.placed, action.id] };

    case "HAND_DONE":
      if (!state.toppings.includes(action.id) || state.handled.includes(action.id)) return state;
      return {
        ...state,
        placed: state.placed.includes(action.id) ? state.placed : [...state.placed, action.id],
        handled: [...state.handled, action.id],
      };

    // وصفة جاهزة: بنفضّي العجينة ونغيّر البيتزا الأساسية عشان السعر الحقيقي يتطبق.
    // المكونات بتنزل واحدة واحدة (PRESET_STEP من الـhook)، أو كلها مرة واحدة (PRESET_FINISH).
    case "APPLY_PRESET": {
      const pizza = pizzaById[action.pizzaId];
      if (state.phase !== "building" || !pizza) return state;
      return {
        ...state,
        basePizzaId: action.pizzaId,
        toppings: [],
        presetPending: [...pizza.ingredients],
        placed: [],
        handled: [],
        generation: state.generation + 1,
      };
    }

    case "PRESET_STEP": {
      if (state.phase !== "building" || !state.presetPending.length) return state;
      const [id, ...rest] = state.presetPending;
      return syncHand(
        matchBase({ ...state, toppings: withTopping(state.toppings, id) ?? state.toppings, presetPending: rest }),
      );
    }

    case "PRESET_FINISH": {
      if (state.phase !== "building" || !state.presetPending.length) return state;
      const toppings = state.presetPending.reduce((acc, id) => withTopping(acc, id) ?? acc, state.toppings);
      return syncHand(matchBase({ ...state, toppings, presetPending: [] }));
    }

    // "ابدأ من جديد": عجينة فاضية والأساس يرجع للـbuilder
    case "CLEAR_TOPPINGS":
      if (state.phase !== "building") return state;
      return {
        ...state,
        toppings: [],
        presetPending: [],
        placed: [],
        handled: [],
        basePizzaId: BUILDER_BASE_PIZZA_ID,
        generation: state.generation + 1,
      };

    // المقاس والعجينة بيتغيروا في البناء بس (REVIEW B3 / REVIEW-2 #8)
    case "SET_SIZE": {
      if (state.phase !== "building" || state.presetPending.length) return state;
      // لو العجينة الحالية مش متاحة في المقاس الجديد نرجع للأوريجينال
      const crustOk = crustById[state.crust]?.sizes.includes(action.size);
      return { ...state, size: action.size, crust: crustOk ? state.crust : "original" };
    }

    case "SET_CRUST":
      if (state.phase !== "building" || state.presetPending.length) return state;
      return { ...state, crust: action.crust };

    case "PLACE_ORDER":
      if (state.phase !== "building" || !hasSauce(state.toppings) || state.presetPending.length) return state;
      return { ...state, phase: "baking", orderId: action.orderId ?? makeOrderId() };

    case "SET_NAME":
      return { ...state, name: sanitizeName(action.name) };

    // "شوفها بتتعمل": نفس الوصفة الجاهزة — المكونات بتنزل واحدة واحدة (PRESET_STEP) والإيد بتحطها
    case "REPLAY_START":
      return {
        ...initialOrder,
        ...sharedBase(state, action.pizza),
        phase: "building",
        presetPending: withSauce(action.pizza.toppings),
        generation: state.generation + 1,
        replaying: true,
      };

    // "تخطي" وسط العرض: على طول للعلبة المقفولة بالشكل النهائي
    case "REPLAY_SKIP": {
      const toppings = withSauce(action.pizza.toppings).reduce((acc, id) => withTopping(acc, id) ?? acc, []);
      const st = matchBase({ ...initialOrder, ...sharedBase(state, action.pizza), toppings });
      return {
        ...st,
        phase: "done",
        placed: toppings,
        handled: toppings,
        cuts: action.pizza.cuts.reduce((acc, a) => (isNewCut(acc, a) ? [...acc, normalizeCut(a)] : acc), []),
        orderId: state.orderId ?? makeOrderId(),
        generation: state.generation + 1,
        replaying: false,
      };
    }

    // الفرن خلص → البيتزا ترجع النص وتستنى السكينة
    case "BAKE_DONE":
      return state.phase === "baking" ? { ...state, phase: "slicing", cuts: [] } : state;

    case "ADD_CUT":
      if (state.phase !== "slicing" || !isNewCut(state.cuts, action.angle)) return state;
      return { ...state, cuts: [...state.cuts, normalizeCut(action.angle)] };

    // "عبّيها في العلبة" / "تخطي"
    case "FINISH_SLICING":
      // العرض بيخلص هنا — من بعدها الاسم والمشاركة بتوع الزائر
      return state.phase === "slicing" ? { ...state, phase: "done", replaying: false } : state;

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
  // البيتزا "موجودة" من أول صوص — قبل كده مفيش أي سعر: لا أساس ولا إضافات (REVIEW C1)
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
    return { id, topping: t, price: isFree || !hasBase ? 0 : EXTRA_TOPPING_PRICE, isFree };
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

  const finishPreset = () => {
    clearPresetTimers();
    dispatch({ type: "PRESET_FINISH" });
  };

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
        pizzaById[pizzaId]?.ingredients.forEach((_, i) => {
          presetTimers.current.push(setTimeout(() => dispatch({ type: "PRESET_STEP" }), PRESET_STAGGER_MS * (i + 1)));
        });
      },
      // الوصفة لسه بتنزل والعميل داس "اطلب": نخلّصها على طول (والطلب نفسه بضغطة تانية)
      finishPreset,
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
      // خطوات العرض نفسه (بتعدّي من قفل replaying)
      replayPlaceOrder: () => dispatch({ type: "PLACE_ORDER", auto: true }),
      replayCut: (angle) => dispatch({ type: "ADD_CUT", angle, auto: true }),
      replayFinishSlicing: () => dispatch({ type: "FINISH_SLICING", auto: true }),
      bakeDone: () => dispatch({ type: "BAKE_DONE" }),
      addCut: (angle) => dispatch({ type: "ADD_CUT", angle }),
      setName: (name) => dispatch({ type: "SET_NAME", name }),
      startReplay: (pizza) => {
        clearPresetTimers();
        dispatch({ type: "REPLAY_START", pizza });
        withSauce(pizza.toppings).forEach((_, i) => {
          presetTimers.current.push(setTimeout(() => dispatch({ type: "PRESET_STEP" }), PRESET_STAGGER_MS * (i + 1)));
        });
      },
      skipReplay: (pizza) => {
        clearPresetTimers();
        dispatch({ type: "REPLAY_SKIP", pizza });
      },
      toppingPlaced: (id) => dispatch({ type: "TOPPING_PLACED", id }),
      handDone: (id) => dispatch({ type: "HAND_DONE", id }),
      finishSlicing: () => dispatch({ type: "FINISH_SLICING" }),
      reset: () => {
        clearPresetTimers();
        dispatch({ type: "RESET" });
      },
    }),
    [state.toppings],
  );

  const presetBusy = state.presetPending.length > 0;
  return {
    state,
    totals,
    presetBusy,
    canOrder: state.phase === "building" && hasSauce(state.toppings) && !presetBusy,
    ...actions,
  };
}
