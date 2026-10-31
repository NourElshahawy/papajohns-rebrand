import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { usePizzaOrder } from "../../hooks/usePizzaOrder";
import Pizza from "../Pizza/Pizza";
import PizzaBox from "../PizzaBox/PizzaBox";
import Peel from "../Peel/Peel";
import ToppingsPanel from "../ToppingsPanel/ToppingsPanel";
import PresetsBar from "../PresetsBar/PresetsBar";
import BakingTimer from "../BakingTimer/BakingTimer";
import FlourDust from "../FlourDust/FlourDust";
import CursorFollower from "../CursorFollower/CursorFollower";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import {
  loadChefHand,
  loadJourney,
  loadOrderCard,
  loadRasterize,
  loadSlicedPizza,
  loadSliceLayer,
  loadSlicing,
} from "../../lib/lazyChunks";
import { MAX_CUTS, nextKeyboardCut, sectorsOf } from "../../lib/slices";
import { isPizzaName, shareUrl, takeIncomingPizza } from "../../lib/share";

/** البيتزا اللي جاية في اللينك (?p=) — بتتقري مرة واحدة لما الموقع يفتح والـparam بيتشال من العنوان */
const INCOMING_LINK = takeIncomingPizza();
const INCOMING = INCOMING_LINK?.pizza ?? null;
const LINK_BROKEN = Boolean(INCOMING_LINK) && !INCOMING;
const BROKEN_TOAST_MS = 3500;
/** القطّاعة بتعدّي على البيتزا في ~350ms (SliceLayer TRAVEL_S) وبعدها القطع بيتسجل */
const CUT_TRAVEL_MS = 450;
const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;
/** العرض: تايمر أقصر، والقطع بفرق 300ms بعد حركة القطّاعة (350ms) */
const REPLAY_BAKE_SECONDS = 1;
const REPLAY_CUT_GAP_MS = 650;
const BAKE_ORDER = ["peelIn", "toOven", "timer", "return", "peelOut"];
import { goToSection } from "../../lib/pager";
import "./Scene.css";

// مش في أول رسمة (REVIEW-2 #11): الإيصال والإيد بعد "ابدأ طلبك"، التقطيع بعد الفرن، الرحلة بعد العلبة
const OrderCard = lazy(loadOrderCard);
const ChefHand = lazy(loadChefHand);
const SlicedPizza = lazy(loadSlicedPizza);
const SliceLayer = lazy(loadSliceLayer);
const DeliveryJourney = lazy(loadJourney);

const BAKE_SECONDS = 4;

/**
 * خطوات الفرن جوه phase "baking":
 *   peelIn  → المضرب بيدخل تحت البيتزا من ناحية الـstart
 *   toOven  → المضرب + البيتزا بيخرجوا من الشاشة (الفرن)
 *   timer   → تايمر المطبخ في النص
 *   return  → المضرب راجع شايل البيتزا المستوية
 *   peelOut → المضرب بيخرج والبيتزا فاضلة في النص → BAKE_DONE
 */
const NEXT_BAKE_STEP = { peelIn: "toOven", toOven: "timer", return: "peelOut" };
const OVEN_STEPS = ["toOven", "timer"];
const BAKED_STEPS = ["timer", "return", "peelOut"];

const PEEL_TRANSITIONS = {
  peelIn: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  toOven: { duration: 0.8, ease: "easeIn" },
  timer: { duration: 0 },
  return: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  peelOut: { duration: 0.6, ease: "easeIn" },
};

/** المقاس بيكبّر/يصغّر البيتزا نفسها (العجينة + المكونات) */
const SIZE_SCALE = { small: 0.82, medium: 1, large: 1.16 };
const SIZE_SPRING = { type: "spring", stiffness: 140, damping: 18 };

const BREATHE = { scale: [1, 1.004, 1] };
const BREATHE_TRANSITION = { duration: 6, repeat: Infinity, ease: "easeInOut" };

/**
 * المشهد: الترابيزة من فوق (الـhero والمنتج في نفس الوقت).
 * idle → building → baking → slicing ("قطّعها بنفسك") → done.
 * slicing: البيتزا بتترسم مرة واحدة على canvas (snapshot) وبعدها SlicedPizza = f(snapshot, cuts). الـScene هو الوحيد اللي ماسك الـstate؛ الباقي presentational.
 */
export default function Scene() {
  const order = usePizzaOrder();
  const { state, totals, canOrder } = order;
  const { phase } = state;
  const { t, isRtl } = useLang();
  const sizerRef = useRef(null);
  const sceneRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const mobile = useMediaQuery("(max-width: 960px)");
  const [bakeStep, setBakeStep] = useState("peelIn");
  const [round, setRound] = useState(0);
  const [dragPoint, setDragPoint] = useState(null); // نقطة بداية السحب، null = مفيش سحب
  const [scrolled, setScrolled] = useState(false);
  // اتجاه الرحلة (المضرب/العلبة) واتجاه المشهد بيتجمّدوا من لحظة الطلب لحد "اطلب تاني":
  // تغيير اللغة وسط الخَبز مايقلبش الحركة (REVIEW B1). null = تبع اللغة الحالية
  const [frozenDir, setFrozenDir] = useState(null);
  const [snapshot, setSnapshot] = useState(null); // dataURL للبيتزا المستوية (slicing)
  const [cutting, setCutting] = useState(false); // سحبة قطع شغالة
  const sliceApi = useRef(null);
  // "ابعت بيتزاك": incoming = بيتزا جاية من لينك (قبل ما يدوس شوفها)، replay = العرض الشغال/اللي خلص
  const [incoming, setIncoming] = useState(INCOMING);
  const [replay, setReplay] = useState(null);
  // ?p= موجود بس مش بيتفك → toast صغير بدل ما نسكت
  const [linkBroken, setLinkBroken] = useState(LINK_BROKEN);
  useEffect(() => {
    if (!linkBroken) return undefined;
    const id = setTimeout(() => setLinkBroken(false), BROKEN_TOAST_MS);
    return () => clearTimeout(id);
  }, [linkBroken]);
  const replaying = Boolean(replay) && phase !== "done";
  const replayingRef = useRef(replaying);
  replayingRef.current = replaying;
  // رحلة التوصيل: العلبة اتحركت من مكانها → علبة المشهد بتستخبى (الرحلة بترسم نفس العلبة في نفس المكان)
  const [departed, setDeparted] = useState(false);
  // الإيصال بيختفي أول ما العلبة تتحرك على الطريق وبيرجع مع "اطلب تاني" بس (REVIEW-2 #9) —
  // تاج "وصلت" في آخر الرحلة فيه "اطلب تاني" والطلب الحقيقي
  const [receiptGone, setReceiptGone] = useState(false);
  useEffect(() => {
    if (departed) setReceiptGone(true);
  }, [departed]);

  // تغيير المرحلة بيشيل الزرار اللي عليه الفوكس (ابدأ طلبك، اطلب دلوقتي، عبّيها…) — الفوكس كان بيقع على <body>.
  // لو حصل ده بس: نوديه على الخطوة الجاية (REVIEW-2 G-21). مابناخدش الفوكس من حاجة لسه عليها
  const FOCUS_NEXT = { building: ".toppings-panel__tab.is-active", slicing: ".order-card__cta", done: ".order-card__cta" };
  const firstPhase = useRef(true);
  useEffect(() => {
    if (firstPhase.current) {
      firstPhase.current = false;
      return undefined;
    }
    const target = FOCUS_NEXT[phase];
    if (!target || replaying) return undefined;
    const id = setTimeout(() => {
      const lost = !document.activeElement || document.activeElement === document.body;
      if (lost) sceneRef.current?.querySelector(target)?.focus({ preventScroll: true });
    }, 450);
    return () => clearTimeout(id);
    // بيشتغل مع تغيير المرحلة بس
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // الـchunks بتتحمّل قبل ما تتطلب بمرحلة: الإيصال والإيد من أول ما فيه طلب جاي (لينك متشارك) —
  // ومع hover/focus على "ابدأ طلبك" — التقطيع من أول الفرن (أو العرض)، الرحلة من أول التقطيع
  const prefetchBuilder = () => {
    loadOrderCard();
    loadChefHand();
  };
  useEffect(() => {
    if (incoming || phase !== "idle") prefetchBuilder();
  }, [incoming, phase]);
  useEffect(() => {
    if (phase === "baking" || (replay && phase !== "idle")) loadSlicing();
    if (phase === "slicing" || phase === "done") loadJourney();
  }, [phase, replay]);

  // سهم "انزل" بيختفي بعد أول scroll — وبيرجع في done ("اتفرج على التوصيل")
  useEffect(() => {
    if (phase === "done") setScrolled(window.scrollY > 10);
  }, [phase]);
  useEffect(() => {
    if (scrolled) return undefined;
    const onScroll = () => window.scrollY > 10 && setScrolled(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrolled]);

  // الـstart يمين في العربي (+x) وشمال في الإنجليزي (-x)
  const startSign = (frozenDir ?? (isRtl ? "rtl" : "ltr")) === "rtl" ? 1 : -1;
  const startOff = `${startSign * 110}vw`;
  const endOff = `${-startSign * 110}vw`;

  const isBaking = phase === "baking";
  // إيد الشيف: في البناء بس ومن غير reduced-motion. الطابور = المكونات اللي الإيد لسه ماخلصتهاش،
  // والبيتزا بتعرض اللي الإيد سابته بس (placed). برّه البناء كله بيظهر على طول.
  const handOn = phase === "building" && !reduceMotion;
  const handQueue = handOn ? state.toppings.filter((id) => !state.handled.includes(id)) : [];
  const visibleToppings = handOn ? state.toppings.filter((id) => state.placed.includes(id)) : state.toppings;

  const isSlicing = phase === "slicing";
  const baked = phase === "done" || isSlicing || (isBaking && BAKED_STEPS.includes(bakeStep));
  const { cuts } = state;
  // الشرايح بتتعرض من أول ما الـsnapshot يجهز؛ في done من غير قطع البيتزا بتدخل العلبة زي الأول
  const showSliced = Boolean(snapshot) && (isSlicing || (phase === "done" && cuts.length > 0));
  const sliceCount = sectorsOf(cuts).length;
  /** الغطا بيستنى الشرايح تقع في العلبة (stagger 60ms + 0.55s) */
  const boxFillDelay = phase === "done" && cuts.length ? sliceCount * 0.06 + 0.55 : 0;

  // أول ما نوصل لـslicing: نرسم البيتزا مرة واحدة (2× المقاس الظاهر) — بعدها الـDOM Pizza بيتشال.
  // وكمان لو "تخطي" وصّلنا لـdone على طول بقطع (العلبة لازم تتملى شرايح)
  const needSnapshot = isSlicing || (phase === "done" && cuts.length > 0);
  useEffect(() => {
    if (!needSnapshot || snapshot) return undefined;
    const el = sizerRef.current;
    if (!el) return undefined;
    let alive = true;
    const rtl = getComputedStyle(el).direction === "rtl";
    Promise.all([loadRasterize(), loadSlicedPizza()])
      .then(([{ rasterizePizza }]) => rasterizePizza(state.toppings, el.getBoundingClientRect().width, { rtl }))
      .then((url) => alive && setSnapshot(url))
      .catch(() => {
        // لو الرسم فشل: البيتزا تفضل DOM والقطع بيتسجل بس — والعرض مايقفش في التقطيع: يكمّل للعلبة (REVIEW-2 B-6)
        if (alive && replayingRef.current) order.replayFinishSlicing();
      });
    return () => {
      alive = false;
    };
    // order.replayFinishSlicing = dispatch ثابت؛ replaying بيتقري من ref
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needSnapshot, snapshot, state.toppings]);

  /** زرار "اقطع": القطع الجاي بالترتيب (0°، 90°، 45°…) بنفس حركة السحب */
  // قطعات لسه القطّاعة ماشية بيها (~350ms قبل ما تتسجل) — ضغطة تانية بسرعة بتاخد الزاوية اللي بعدها مش نفس الزاوية (REVIEW-2 B-5)
  const pendingCuts = useRef([]);
  const keyboardCut = () => {
    if (replaying) return; // العرض بيقطع لوحده
    const planned = [...cuts, ...pendingCuts.current];
    if (planned.length >= MAX_CUTS) return;
    const angle = nextKeyboardCut(planned);
    if (angle === null) return;
    pendingCuts.current.push(angle);
    setTimeout(() => {
      pendingCuts.current = pendingCuts.current.filter((a) => a !== angle);
    }, CUT_TRAVEL_MS);
    if (sliceApi.current) sliceApi.current.cut(angle);
    else order.addCut(angle);
  };
  const inOven = isBaking && OVEN_STEPS.includes(bakeStep);
  const peelX = bakeStep === "peelIn" || bakeStep === "return" ? 0 : startOff;

  /** auto = العرض هو اللي بيطلب (بيعدّي من قفل replaying في الـreducer) */
  const submitOrder = (auto) => {
    if (!canOrder) return;
    setFrozenDir((d) => d ?? (isRtl ? "rtl" : "ltr"));
    setBakeStep("peelIn");
    if (auto) order.replayPlaceOrder();
    else order.placeOrder();
  };
  const placeOrder = () => submitOrder(false);

  const onPeelSettled = () => {
    if (bakeStep === "peelOut") order.bakeDone();
    else setBakeStep((s) => NEXT_BAKE_STEP[s] ?? s);
  };

  const onTimerDone = useCallback(() => setBakeStep((s) => (s === "timer" ? "return" : s)), []);

  const reset = () => {
    // الرحلة بتتشال مع done — نرجع لأول المشهد الأول عشان الصفحة ماتتنطش للعروض
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
    setRound((r) => r + 1);
    setFrozenDir(null);
    setSnapshot(null);
    setReplay(null);
    setReceiptGone(false);
    order.reset();
  };

  // ---------- العرض: نفس الماكينة بتاعة المستخدم، خطوة ورا خطوة ----------
  const startReplay = () => {
    const pizza = incoming;
    setIncoming(null);
    setReplay({ pizza });
    setFrozenDir(isRtl ? "rtl" : "ltr"); // تغيير اللغة وسط العرض مايقلبش الحركة
    setBakeStep("peelIn");
    setSnapshot(null);
    order.startReplay(pizza);
  };

  const skipReplay = () => {
    setSnapshot(null);
    order.skipReplay(replay.pizza);
  };

  // البناء خلص (الوصفة نزلت والإيد خلصت) → اطلب
  const builtForReplay = replaying && phase === "building" && !state.presetPending.length && !handQueue.length;
  useEffect(() => {
    if (!builtForReplay) return undefined;
    const id = setTimeout(() => submitOrder(true), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builtForReplay]);

  // التقطيع: القطّاعة بتعدّي على كل قطع بالترتيب، وبعدين على العلبة
  const sliceReplay = replaying && isSlicing && Boolean(snapshot);
  useEffect(() => {
    if (!sliceReplay) return undefined;
    const angles = replay.pizza.cuts;
    const cutAt = (a) => (sliceApi.current ? sliceApi.current.cut(a) : order.replayCut(a));
    const timers = angles.map((a, i) => setTimeout(() => cutAt(a), 400 + i * REPLAY_CUT_GAP_MS));
    timers.push(setTimeout(order.replayFinishSlicing, 400 + angles.length * REPLAY_CUT_GAP_MS + 300));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sliceReplay]);

  /** شريط التقدم فوق المشهد (0 → 1) */
  const replayProgress = !replaying
    ? 0
    : phase === "building"
      ? 0.05 + 0.3 * (state.handled.length / Math.max(1, state.toppings.length + state.presetPending.length))
      : phase === "baking"
        ? 0.35 + 0.35 * (BAKE_ORDER.indexOf(bakeStep) / BAKE_ORDER.length)
        : 0.7 + 0.28 * (cuts.length / Math.max(1, replay.pizza.cuts.length));

  /** الإفلات جوه دايرة العجينة؟ (إحداثيات الشاشة، بالمقاس بعد الـscale) */
  const handleDrop = (id, point) => {
    const el = sizerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dist = Math.hypot(point.x - (r.left + r.width / 2), point.y - (r.top + r.height / 2));
    if (dist <= r.width * 0.46) order.addTopping(id);
  };

  return (
    <>
      <section
        ref={sceneRef}
        id="builder"
        data-page
        dir={frozenDir ?? undefined}
        className={`scene scene--${phase} ${dragPoint || cutting ? "is-dragging" : ""} ${replaying ? "scene--replay" : ""}`}
        aria-label={t("nav.build")}
      >
        {/* العرض شغال: كل التحكم جوه المشهد مقفول (inert = لا ماوس ولا كيبورد) — والـreducer بيتجاهل أي action من المستخدم */}
        <div className="scene__layout" inert={replaying}>
          {/* ---------- start: المكونات ---------- */}
          <div className="scene__side scene__side--start">
            <AnimatePresence>
              {phase === "building" && (
                <m.aside
                  key="panel"
                  className="scene__panel"
                  initial={{ opacity: 0, x: startSign * 80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: startSign * 80 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ToppingsPanel
                    selected={state.toppings}
                    onToggle={order.toggleTopping}
                    onDrop={handleDrop}
                    onDragState={setDragPoint}
                  />
                </m.aside>
              )}
            </AnimatePresence>
          </div>

          {/* ---------- النص: العجينة على الرخامة ---------- */}
          {/* layout="position": على الموبايل المسرح بيتحرك بين المراحل (transform) بدل ما يتنط */}
          <m.div className="scene__stage" layout="position" transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <div className="scene__spot-area">
              <div className="scene__spot">
                <div className="scene__spotlight" aria-hidden />
                <div className={`scene__shift ${phase === "done" && departed ? "is-departed" : ""}`}>
                  <AnimatePresence>
                    {isBaking && (
                      <Peel
                        key="peel"
                        from={startOff}
                        x={peelX}
                        transition={PEEL_TRANSITIONS[bakeStep]}
                        onAnimationComplete={onPeelSettled}
                      />
                    )}
                  </AnimatePresence>

                  <AnimatePresence>{phase === "done" && <PizzaBox key={state.orderId} offscreen={endOff} fillDelay={boxFillDelay} name={state.name} />}</AnimatePresence>

                  <AnimatePresence>
                    <m.div
                      key={round}
                      className="scene__carrier"
                      // أول تحميل: العجينة (LCP) بتترسم على طول من غير fade (REVIEW-2 #7) — الـfade للجولات اللي بعد كده بس
                      initial={round > 0 ? { opacity: 0, scale: 0.97 } : false}
                      animate={{ opacity: 1, x: inOven ? startOff : 0, scale: phase === "done" ? 0.92 : 1 }}
                      exit={{ x: endOff, transition: { duration: 0.9, ease: "easeIn" } }}
                      transition={{
                        x: PEEL_TRANSITIONS[bakeStep],
                        scale: { duration: 0.6, delay: phase === "done" ? 0.9 : 0 },
                        opacity: { duration: 0.6, delay: round > 0 ? 0.7 : 0.1 },
                      }}
                    >
                      <m.div
                        className="scene__breathe"
                        animate={phase === "idle" ? BREATHE : { scale: 1 }}
                        transition={phase === "idle" ? BREATHE_TRANSITION : { duration: 0.3 }}
                      >
                        <m.div
                          className="scene__sizer"
                          ref={(el) => {
                            if (el) sizerRef.current = el;
                          }}
                          animate={{ scale: phase === "done" ? 1 : SIZE_SCALE[state.size] }}
                          transition={SIZE_SPRING}
                        >
                          {showSliced ? (
                            <Suspense fallback={<Pizza toppings={visibleToppings} generation={state.generation} baked />}>
                              <SlicedPizza snapshot={snapshot} cuts={cuts} boxing={phase === "done"} boxDelay={0.9} />
                            </Suspense>
                          ) : (
                            <Pizza
                              toppings={visibleToppings}
                              generation={state.generation}
                              baked={baked}
                              interactive={phase === "building"}
                              onRemove={order.removeTopping}
                            />
                          )}
                        </m.div>
                      </m.div>
                    </m.div>
                  </AnimatePresence>
                </div>

                {phase === "idle" && <FlourDust />}

                <AnimatePresence>
                  {isBaking && bakeStep === "timer" && (
                    <m.div
                      key="timer"
                      className="scene__timer"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                      <BakingTimer seconds={replaying ? REPLAY_BAKE_SECONDS : BAKE_SECONDS} onDone={onTimerDone} />
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="scene__slot">
              <AnimatePresence mode="wait">
                {phase === "idle" && incoming && (
                  <m.div
                    key="incoming"
                    className="scene__incoming"
                    initial={{ opacity: 0, scale: 1.1, y: -20, rotate: -3 }}
                    animate={{ opacity: 1, scale: 1, y: 0, rotate: -1.5 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  >
                    <h1 className="scene__incoming-title">
                      {!incoming.name
                        ? t("share.sentAnon")
                        : t(isPizzaName(incoming.name) ? "share.sentPizza" : "share.sentFrom").replace("{name}", incoming.name)}
                    </h1>
                    <div className="scene__incoming-actions">
                      <button type="button" className="btn btn--primary" onClick={startReplay}>
                        {t("share.watch")}
                      </button>
                      <button type="button" className="btn btn--ghost" onClick={() => setIncoming(null)}>
                        {t("share.makeYours")}
                      </button>
                    </div>
                  </m.div>
                )}
                {phase === "idle" && !incoming && (
                  <m.div
                    key="intro"
                    className="scene__intro"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h1 className="scene__title">{t("builder.makeItYours")}</h1>
                    <p className="scene__subtitle">{t("tagline")}</p>
                    <button
                      type="button"
                      className="btn btn--primary scene__cta"
                      onClick={order.start}
                      onPointerEnter={prefetchBuilder}
                      onFocus={prefetchBuilder}
                    >
                      {t("builder.startOrder")}
                    </button>
                  </m.div>
                )}
                {phase === "building" && (
                  <m.div
                    key="presets"
                    className="scene__presets"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 40 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <PresetsBar activeId={state.basePizzaId} onSelect={order.applyPreset} />
                  </m.div>
                )}
                {/* slicing: "اسحب…" قبل أول قطع + زرار كرافت تحت البيتزا يخلّص المرحلة من غير الإيصال
                    ("تخطي" قبل أي قطع، "عبّيها في العلبة" بعدها) — الموبايل عنده الزرار في شريط الـsheet */}
                {isSlicing && (
                  <m.div
                    key="slice-finish"
                    className="scene__finish"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {!cuts.length && <p className="scene__hint">{t("builder.sliceHint")}</p>}
                    {!replaying &&
                      (cuts.length ? (
                        <button type="button" className="scene__finish-btn" onClick={order.finishSlicing}>
                          {t("builder.boxIt")}
                        </button>
                      ) : (
                        <button type="button" className="scene__finish-skip" onClick={order.finishSlicing}>
                          {t("builder.skip")}
                        </button>
                      ))}
                  </m.div>
                )}
              </AnimatePresence>
              {phase !== "idle" && <h1 className="visually-hidden">{t("builder.makeItYours")}</h1>}
            </div>
          </m.div>

          {/* ---------- end: كارت الطلب ---------- */}
          <div className={`scene__side scene__side--end ${receiptGone ? "is-gone" : ""}`} inert={receiptGone}>
            <AnimatePresence>
              {phase !== "idle" && (
                <m.aside
                  key="order"
                  className="scene__order"
                  initial={{ opacity: 0, x: -startSign * 80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -startSign * 80 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Suspense fallback={null}>
                  <OrderCard
                    phase={phase}
                    size={state.size}
                    crust={state.crust}
                    totals={totals}
                    orderId={state.orderId}
                    canOrder={canOrder}
                    cuts={cuts.length}
                    canCut={cuts.length < MAX_CUTS}
                    onCut={keyboardCut}
                    onFinishSlicing={order.finishSlicing}
                    presetBusy={order.presetBusy}
                    onFinishPreset={order.finishPreset}
                    onSize={order.setSize}
                    onCrust={order.setCrust}
                    onRemove={order.removeTopping}
                    generation={state.generation}
                    onClear={order.clearToppings}
                    onPlaceOrder={placeOrder}
                    onReset={reset}
                    name={state.name}
                    onName={order.setName}
                    shareLink={phase === "done" ? shareUrl(SITE_URL, state) : ""}
                    againLabel={replay ? t("share.makeYours") : undefined}
                    locked={replaying}
                  />
                  </Suspense>
                </m.aside>
              )}
            </AnimatePresence>
          </div>
        </div>

        {phase === "idle" && !scrolled && (
          <a
            href="#offers"
            className="scene__scroll-hint"
            aria-label={t("builder.scrollHint")}
            onClick={(e) => goToSection(e, "offers")}
          >
            <span aria-hidden>↓</span>
          </a>
        )}
        {phase === "done" && !scrolled && (
          <button
            type="button"
            className="scene__scroll-hint scene__scroll-hint--journey"
            onClick={() => window.scrollTo({ top: window.innerHeight * 0.6, behavior: reduceMotion ? "instant" : "smooth" })}
          >
            <span aria-hidden>↓</span> {t("journey.hint")}
          </button>
        )}

        {isSlicing && cuts.length < MAX_CUTS && (
          <Suspense fallback={null}>
          <SliceLayer
            pizzaRef={sizerRef}
            cuts={cuts}
            onCut={replaying ? order.replayCut : order.addCut}
            onDragging={setCutting}
            apiRef={sliceApi}
          />
          </Suspense>
        )}

        {handQueue.length > 0 && (
          <Suspense fallback={null}>
          <ChefHand
            key={`${state.generation}-${handQueue[0]}`}
            job={handQueue[0]}
            // وصفة (أكتر من 3 مستنيين) بتمشي سريع لحد آخرها: أي طابور متراكم = سريع، مكوّن لوحده = عادي
            fast={handQueue.length + state.presetPending.length > 3 || handQueue.length > 1}
            startSign={startSign}
            mobile={mobile}
            pizzaRef={sizerRef}
            sceneRef={sceneRef}
            onPlaced={order.toppingPlaced}
            onDone={order.handDone}
          />
          </Suspense>
        )}

        <AnimatePresence>
          {linkBroken && (
            <m.p
              key="broken"
              className="scene__toast"
              role="status"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {t("share.broken")}
            </m.p>
          )}
        </AnimatePresence>

        {replaying && (
          <div className="scene__replay-bar">
            <span className="scene__replay-track" aria-hidden>
              <m.span className="scene__replay-fill" animate={{ scaleX: replayProgress }} transition={{ duration: 0.4 }} />
            </span>
            <span className="scene__replay-label" role="status">
              {t("share.replaying")}
            </span>
            <button type="button" className="scene__replay-skip" onClick={skipReplay}>
              {t("share.skip")}
            </button>
          </div>
        )}

        {dragPoint && <CursorFollower start={dragPoint} />}
      </section>

      {/* بعد ما العلبة تتقفل: scroll لتحت = العلبة رايحة للعميل */}
      {phase === "done" && (
        <Suspense fallback={<div className="scene__journey-placeholder" aria-hidden />}>
        <DeliveryJourney
          key={state.orderId}
          sceneRef={sceneRef}
          name={state.name}
          totals={totals}
          size={state.size}
          crust={state.crust}
          onDepart={setDeparted}
          rtl={startSign === 1}
          againLabel={replay ? t("share.makeYours") : undefined}
          onAgain={reset}
        />
        </Suspense>
      )}
    </>
  );
}
