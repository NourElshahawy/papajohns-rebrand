import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { usePizzaOrder } from "../../hooks/usePizzaOrder";
import Pizza from "../Pizza/Pizza";
import PizzaBox from "../PizzaBox/PizzaBox";
import Peel from "../Peel/Peel";
import ToppingsPanel from "../ToppingsPanel/ToppingsPanel";
import PresetsBar from "../PresetsBar/PresetsBar";
import OrderCard from "../OrderCard/OrderCard";
import BakingTimer from "../BakingTimer/BakingTimer";
import FlourDust from "../FlourDust/FlourDust";
import CursorFollower from "../CursorFollower/CursorFollower";
import { goToSection } from "../../lib/pager";
import "./Scene.css";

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
 * idle → building → baking → done. الـScene هو الوحيد اللي ماسك الـstate؛ الباقي presentational.
 */
export default function Scene() {
  const order = usePizzaOrder();
  const { state, totals, canOrder } = order;
  const { phase } = state;
  const { t, isRtl } = useLang();
  const sizerRef = useRef(null);
  const [bakeStep, setBakeStep] = useState("peelIn");
  const [round, setRound] = useState(0);
  const [dragPoint, setDragPoint] = useState(null); // نقطة بداية السحب، null = مفيش سحب
  const [scrolled, setScrolled] = useState(false);
  // اتجاه الرحلة (المضرب/العلبة) واتجاه المشهد بيتجمّدوا من لحظة الطلب لحد "اطلب تاني":
  // تغيير اللغة وسط الخَبز مايقلبش الحركة (REVIEW B1). null = تبع اللغة الحالية
  const [frozenDir, setFrozenDir] = useState(null);

  // سهم "انزل" بيختفي بعد أول scroll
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
  const baked = phase === "done" || (isBaking && BAKED_STEPS.includes(bakeStep));
  const inOven = isBaking && OVEN_STEPS.includes(bakeStep);
  const peelX = bakeStep === "peelIn" || bakeStep === "return" ? 0 : startOff;

  const placeOrder = () => {
    if (!canOrder) return;
    setFrozenDir(isRtl ? "rtl" : "ltr");
    setBakeStep("peelIn");
    order.placeOrder();
  };

  const onPeelSettled = () => {
    if (bakeStep === "peelOut") order.bakeDone();
    else setBakeStep((s) => NEXT_BAKE_STEP[s] ?? s);
  };

  const onTimerDone = useCallback(() => setBakeStep((s) => (s === "timer" ? "return" : s)), []);

  const reset = () => {
    setRound((r) => r + 1);
    setFrozenDir(null);
    order.reset();
  };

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
        id="builder"
        data-page
        dir={frozenDir ?? undefined}
        className={`scene scene--${phase} ${dragPoint ? "is-dragging" : ""}`}
        aria-label={t("nav.build")}
      >
        <div className="scene__layout">
          {/* ---------- start: المكونات ---------- */}
          <div className="scene__side scene__side--start">
            <AnimatePresence>
              {phase === "building" && (
                <motion.aside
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
                </motion.aside>
              )}
            </AnimatePresence>
          </div>

          {/* ---------- النص: العجينة على الرخامة ---------- */}
          {/* layout="position": على الموبايل المسرح بيتحرك بين المراحل (transform) بدل ما يتنط */}
          <motion.div className="scene__stage" layout="position" transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <div className="scene__spot-area">
              <div className="scene__spot">
                <div className="scene__spotlight" aria-hidden />
                <div className="scene__shift">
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

                  <AnimatePresence>{phase === "done" && <PizzaBox key={state.orderId} offscreen={endOff} />}</AnimatePresence>

                  <AnimatePresence>
                    <motion.div
                      key={round}
                      className="scene__carrier"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, x: inOven ? startOff : 0, scale: phase === "done" ? 0.92 : 1 }}
                      exit={{ x: endOff, transition: { duration: 0.9, ease: "easeIn" } }}
                      transition={{
                        x: PEEL_TRANSITIONS[bakeStep],
                        scale: { duration: 0.6, delay: phase === "done" ? 0.9 : 0 },
                        opacity: { duration: 0.6, delay: round > 0 ? 0.7 : 0.1 },
                      }}
                    >
                      <motion.div
                        className="scene__breathe"
                        animate={phase === "idle" ? BREATHE : { scale: 1 }}
                        transition={phase === "idle" ? BREATHE_TRANSITION : { duration: 0.3 }}
                      >
                        <motion.div
                          className="scene__sizer"
                          ref={(el) => {
                            if (el) sizerRef.current = el;
                          }}
                          animate={{ scale: phase === "done" ? 1 : SIZE_SCALE[state.size] }}
                          transition={SIZE_SPRING}
                        >
                          <Pizza
                            toppings={state.toppings}
                            generation={state.generation}
                            baked={baked}
                            interactive={phase === "building"}
                            onRemove={order.removeTopping}
                          />
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {phase === "idle" && <FlourDust />}

                <AnimatePresence>
                  {isBaking && bakeStep === "timer" && (
                    <motion.div
                      key="timer"
                      className="scene__timer"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                      <BakingTimer seconds={BAKE_SECONDS} onDone={onTimerDone} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="scene__slot">
              <AnimatePresence mode="wait">
                {phase === "idle" && (
                  <motion.div
                    key="intro"
                    className="scene__intro"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h1 className="scene__title">{t("builder.makeItYours")}</h1>
                    <p className="scene__subtitle">{t("tagline")}</p>
                    <button type="button" className="btn btn--primary scene__cta" onClick={order.start}>
                      {t("builder.startOrder")}
                    </button>
                  </motion.div>
                )}
                {phase === "building" && (
                  <motion.div
                    key="presets"
                    className="scene__presets"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 40 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <PresetsBar activeId={state.basePizzaId} onSelect={order.applyPreset} />
                  </motion.div>
                )}
              </AnimatePresence>
              {phase !== "idle" && <h1 className="visually-hidden">{t("builder.makeItYours")}</h1>}
            </div>
          </motion.div>

          {/* ---------- end: كارت الطلب ---------- */}
          <div className="scene__side scene__side--end">
            <AnimatePresence>
              {phase !== "idle" && (
                <motion.aside
                  key="order"
                  className="scene__order"
                  initial={{ opacity: 0, x: -startSign * 80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -startSign * 80 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <OrderCard
                    phase={phase}
                    size={state.size}
                    crust={state.crust}
                    totals={totals}
                    orderId={state.orderId}
                    canOrder={canOrder}
                    presetBusy={order.presetBusy}
                    onFinishPreset={order.finishPreset}
                    onSize={order.setSize}
                    onCrust={order.setCrust}
                    onRemove={order.removeTopping}
                    generation={state.generation}
                    onClear={order.clearToppings}
                    onPlaceOrder={placeOrder}
                    onReset={reset}
                  />
                </motion.aside>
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

        {dragPoint && <CursorFollower start={dragPoint} />}
      </section>
    </>
  );
}
