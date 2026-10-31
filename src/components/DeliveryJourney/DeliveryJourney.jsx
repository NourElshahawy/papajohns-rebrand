import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useLang } from "../../i18n/LangContext";
import { useSelectedArea } from "../../hooks/useSelectedArea";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { allAreas } from "../../data/branches";
import { contact } from "../../data/contact";
import { whatsappOrderUrl } from "../../lib/whatsappOrder";
import PizzaBox from "../PizzaBox/PizzaBox";
import "./DeliveryJourney.css";

const SPRING = { stiffness: 90, damping: 20 };
const AHEAD = 0.08; // الطريق بيترسم قدام العلبة بـ8%
const ARRIVED = 0.98;
const RIDE_SCALE = 0.5; // العلبة على الموتوسيكل = نص مقاسها في المشهد
const ARRIVE_SCALE = 0.42; // واقفة على باب البيت
const DOOR_FROM_BOTTOM = 0.34; // باب البيت = 66% من آخر شاشة
/** مقاس المعالم مع الشاشة: 1 عند 1366×657، بيكبر لحد 1.5 (1920 ≈ 1.4)؛ الموبايل ثابت 0.62 (REVIEW-2 #4) */
const sceneScale = (W, vh, mobile) => (mobile ? 0.62 : Math.min(1.5, Math.max(0.62, Math.min(W / 1366, vh / 657))));
/** فوق السقف: السقف عند 150·k والمنطقة فوقه لحد ~200·k */
const DELIVERED_ABOVE = 212;
/** شخابيط احتفال بالطباشير حوالين "وصلت!" (بدل الإيموجي) — viewBox 100×60 حوالين الكلمة */
const CONFETTI = [
  "M3 14 L10 7",
  "M90 6 L97 13",
  "M1 44 L8 50",
  "M93 47 L99 40",
  "M46 2 L51 -3",
  "M20 58 L27 54",
];
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const f1 = (n) => n.toFixed(1);

/** نقط الطريق: من تحت العلبة، منحنيين (دورة sin كاملة) لحد باب البيت، برعشة إيد خفيفة */
function routePoints({ W, startX, endY, sign, mobile }) {
  const center = W / 2;
  const amp = Math.min(W * (mobile ? 0.24 : 0.26), mobile ? 120 : 320) * sign;
  const N = 40;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const s = smoothstep(0, 0.16, t);
    let x = startX * (1 - s) + (center + amp * Math.sin(2 * Math.PI * t)) * s;
    let y = t * endY;
    if (i > 0 && i < N) {
      x += Math.sin(i * 2.3) * 1.8;
      y += Math.cos(i * 1.7) * 1.4;
    }
    pts.push([x, y]);
  }
  return pts;
}

/** Catmull-Rom → Bézier (خط إيد ناعم بيعدّي على كل النقط) */
function toPath(pts) {
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const [p1, p2] = [pts[i], pts[i + 1]];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}

/** النيل: خط متموّج بعرض الشاشة، مقطوع تحت الكوبري */
function nilePath(W, y, gapX, gap) {
  const wave = (x0, x1) => {
    let d = `M${f1(x0)} ${f1(y)}`;
    for (let x = x0; x < x1; x += 20) {
      const nx = Math.min(x + 20, x1);
      d += ` Q${f1((x + nx) / 2)} ${f1(y + ((x / 20) % 2 ? 6 : -6))} ${f1(nx)} ${f1(y)}`;
    }
    return d;
  };
  return `${wave(0, gapX - gap)} ${wave(gapX + gap, W)}`;
}

/** المعالم بالطباشير (outline بس) — k = مقاس (أصغر على الموبايل) */
function Oven({ x, y, k, label }) {
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${k})`}>
      <path d="M-46 30 L-46 -2 Q-46 -40 0 -42 Q46 -40 46 -2 L46 30 Z" />
      <path d="M-22 30 L-22 8 Q-22 -10 0 -10 Q22 -10 22 8 L22 30" />
      <path d="M-10 26 Q-6 14 -2 22 Q2 10 6 22 Q10 16 12 26" />
      <path d="M22 -38 L22 -58 L34 -58 L34 -32" />
      <path d="M-52 30 L52 30" />
      <text className="delivery-journey__label" y="56">
        {label}
      </text>
    </g>
  );
}

function Bridge({ x, y, k }) {
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${k})`}>
      <path d="M-22 -34 L-22 34 M22 -34 L22 34" />
      <path d="M-22 -34 L-32 -44 M22 -34 L32 -44 M-22 34 L-32 44 M22 34 L32 44" />
      <path d="M-22 -14 L22 -14 M-22 0 L22 0 M-22 14 L22 14" className="delivery-journey__thin" />
    </g>
  );
}

function House({ x, y, k, label }) {
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${k})`}>
      <path d="M-62 0 L-62 -88 L62 -88 L62 0 Z" />
      <path d="M-76 -82 L0 -150 L76 -82" />
      <path d="M34 -118 L34 -140 L48 -140 L48 -106" />
      <path d="M-15 0 L-15 -44 L15 -44 L15 0" />
      <path d="M-48 -70 L-26 -70 L-26 -50 L-48 -50 Z M-37 -70 L-37 -50" />
      <path d="M26 -70 L48 -70 L48 -50 L26 -50 Z M37 -70 L37 -50" />
      <path d="M-90 0 L90 0" />
      <text className="delivery-journey__label delivery-journey__label--home" y="-164">
        {label}
      </text>
    </g>
  );
}

/** موتوسيكل التوصيل (جنب) — العجل بيلف مع التقدم */
function Scooter({ wheelSpin }) {
  const wheel = (cx) => (
    // motion بيلف عناصر الـSVG حوالين نصّها (fill-box) — العجلة بتلف مكانها
    <m.g style={{ rotate: wheelSpin }}>
      <circle cx={cx} cy="56" r="11" />
      <path d={`M${cx - 11} 56 L${cx + 11} 56 M${cx} 45 L${cx} 67`} className="delivery-journey__thin" />
    </m.g>
  );
  return (
    <svg className="delivery-journey__scooter-svg" viewBox="0 0 130 72" aria-hidden="true" focusable="false">
      <path d="M26 56 L46 56 Q52 38 70 38 L92 38 L104 56" />
      <path d="M40 38 L68 38" />
      <path d="M92 38 L98 12 L110 10" />
      <path d="M16 46 Q22 40 30 42" className="delivery-journey__thin" />
      {wheel(26)}
      {wheel(104)}
    </svg>
  );
}

/**
 * رحلة التوصيل (بعد ما العلبة تتقفل — phase done بس): تحت المشهد، 170dvh (150 على الموبايل).
 * الـhero + الرحلة = صفحة واحدة بتعمل scroll عادي (lib/pager: آخر صفحة المشهد = أول العروض).
 * التقدم = scrollY / (آخر الرحلة − ارتفاع الشاشة) — من أول الصفحة، فالعلبة بتتحرك من مكانها في المشهد
 * على طول، والكاميرا ماشية معاها. spring (90/20) على التقدم؛ reduced-motion = من غير spring.
 * الطريق بيبدأ من نص العلبة في المشهد (بنقيسه) وبيترسم قدامها بـ8%.
 * onDepart(true) أول ما العلبة تتحرك → المشهد بيخفي علبته (نفس المكان بالظبط، فمفيش قفزة).
 */
export default function DeliveryJourney({ sceneRef, name, totals, size, crust, rtl, againLabel, onDepart, onAgain }) {
  const { t, lang } = useLang();
  // اتجاه الطريق = اتجاه المشهد المتجمّد (من لحظة الطلب) — تغيير اللغة بعد الطلب مايقلبش الطريق تحت العلبة (REVIEW-2 D-11)
  const isRtl = rtl;
  const { areaId } = useSelectedArea();
  const reduce = useReducedMotion();
  const mobile = useMediaQuery("(max-width: 960px)");
  const rootRef = useRef(null);
  const pathRef = useRef(null);
  const maskId = useId().replace(/:/g, "");
  const [geo, setGeo] = useState(null);
  const [departed, setDeparted] = useState(false);
  const [arrived, setArrived] = useState(false);
  const deliveredRef = useRef(null);
  const [deliveredW, setDeliveredW] = useState(0);

  // ---------- القياس: مكان العلبة في المشهد + مقاس الرحلة ----------
  const measure = useCallback(() => {
    const root = rootRef.current;
    const base = sceneRef.current?.querySelector(".pizza-box--base");
    if (!root || !base) return;
    const R = root.getBoundingClientRect();
    const B = base.getBoundingClientRect();
    const top = B.top + B.height / 2 - R.top; // سالب: الخريطة بتبدأ جوه المشهد
    setGeo({ W: R.width, top, H: R.height - top, startX: B.left + B.width / 2 - R.left, box: B.width, vh: window.innerHeight });
  }, [sceneRef]);

  useLayoutEffect(() => {
    measure();
    // العلبة بتخلص دخولها (0.9s) ونزلتها مع الغطا (scene-box-settle 3.8s)
    const ids = [setTimeout(measure, 1000), setTimeout(measure, 3900)];
    window.addEventListener("resize", measure);
    return () => {
      ids.forEach(clearTimeout);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // ---------- الطريق والمعالم ----------
  const route = useMemo(() => {
    if (!geo) return null;
    const { W, H, startX, box, vh } = geo;
    const k = sceneScale(W, vh, mobile);
    const endY = H - vh * DOOR_FROM_BOTTOM;
    const sign = isRtl ? -1 : 1;
    const pts = routePoints({ W, startX, endY, sign, mobile });
    const mid = pts[Math.floor(pts.length / 2)];
    const end = pts[pts.length - 1];
    const startSide = isRtl ? 1 : -1;
    const ovenHalf = 52 * k;
    const ovenX = Math.min(W - ovenHalf - 8, Math.max(ovenHalf + 8, startX + startSide * (box / 2 + ovenHalf + 16)));
    const nileLabelX = mid[0] > W / 2 ? W * 0.14 : W * 0.86;
    // البيت جنب آخر الطريق (ناحية الـend) والعلبة بتقف قدام بابه
    const house = end[0] - startSide * (76 * k + (box * ARRIVE_SCALE) / 2 + 6);
    return {
      d: toPath(pts),
      k,
      endY,
      end,
      house,
      mid,
      oven: { x: ovenX, y: mobile ? -box * 0.22 : 0 },
      nile: nilePath(W, mid[1], mid[0], 30 * k),
      nileLabel: { x: nileLabelX, y: mid[1] - 18 * k },
    };
  }, [geo, mobile, isRtl]);

  // الـtransforms بتقرا من refs (مش من الـclosure) عشان القياس الجديد يوصلها
  const lenRef = useRef(0);
  const wheelRef = useRef(10);
  const boxRef = useRef(0);
  useLayoutEffect(() => {
    lenRef.current = route && pathRef.current ? pathRef.current.getTotalLength() : 0;
    wheelRef.current = geo ? (11 / 130) * geo.box * 1.4 * RIDE_SCALE : 10;
    boxRef.current = geo?.box ?? 0;
  }, [route, geo]);

  // ---------- التقدم ----------
  const raw = useMotionValue(0);
  const spring = useSpring(raw, SPRING);
  const progress = reduce ? raw : spring;

  useEffect(() => {
    const onScroll = () => {
      const root = rootRef.current;
      if (!root) return;
      const end = root.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      raw.set(end > 0 ? clamp01(window.scrollY / end) : 0);
    };
    onScroll();
    if (reduce) spring.jump(raw.get());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [raw, spring, reduce]);

  useMotionValueEvent(progress, "change", (v) => {
    setDeparted(v > 0.001);
    setArrived(v >= ARRIVED);
  });
  useEffect(() => {
    onDepart(departed);
  }, [departed, onDepart]);
  useEffect(() => () => onDepart(false), [onDepart]);

  // ---------- العلبة على الطريق ----------
  const pointAt = (p) => pathRef.current?.getPointAtLength(clamp01(p) * lenRef.current) ?? { x: 0, y: 0 };
  const x = useTransform(progress, (p) => pointAt(p).x);
  // عند البيت: العلبة بتقعد على الأرض (نصها لفوق)
  const y = useTransform(progress, (p) => pointAt(p).y - smoothstep(0.95, 1, p) * boxRef.current * ARRIVE_SCALE * 0.5);
  // ميل مع اتجاه الطريق (العلبة واقفة لما الطريق نازل على طول) + الموتوسيكل بيبص ناحية ما هو رايح
  const heading = (p) => {
    const a = pointAt(p - 0.004);
    const b = pointAt(p + 0.004);
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  };
  const rotate = useTransform(progress, (p) => (lenRef.current ? (heading(p) - 90) * 0.5 * (1 - smoothstep(0.9, 0.99, p)) : 0));
  const facing = useTransform(progress, (p) => (lenRef.current && Math.cos((heading(p) * Math.PI) / 180) < 0 ? -1 : 1));
  const scale = useTransform(progress, [0, 0.03, 0.95, 1], [1, RIDE_SCALE, RIDE_SCALE, ARRIVE_SCALE]);
  const scooterOpacity = useTransform(progress, [0.01, 0.02, 0.98, 0.99], [0, 1, 1, 0]);
  const wheelSpin = useTransform(progress, (p) => ((p * lenRef.current) / (2 * Math.PI * wheelRef.current)) * 360); // الموتوسيكل المعكوس بيعكس اللفّة لوحده
  const drawn = useTransform(progress, (p) => 1 - Math.min(1, p + AHEAD));

  // "وصلت!" فوق سقف البيت بالظبط — بس عمره ما يطلع برّه الشاشة (عرضه بيتقاس بعد ما يظهر)
  useLayoutEffect(() => {
    if (arrived && deliveredRef.current) setDeliveredW(deliveredRef.current.offsetWidth);
  }, [arrived, geo]);
  const deliveredX =
    geo && route ? Math.min(geo.W - deliveredW / 2 - 8, Math.max(deliveredW / 2 + 8, route.house)) : 0;

  const area = allAreas.find((a) => a.id === areaId);
  const homeLabel = area ? area.name[lang] : t("journey.home");

  const skip = () => {
    const root = rootRef.current;
    if (!root) return;
    window.scrollTo({ top: root.getBoundingClientRect().bottom + window.scrollY - window.innerHeight, behavior: "instant" });
  };

  return (
    <section
      ref={rootRef}
      className="delivery-journey"
      aria-label={t("journey.label")}
      style={route ? { "--k": route.k, "--tag-scale": Math.max(1, route.k) } : undefined}
    >
      {!arrived && (
        <button type="button" className="delivery-journey__skip" onClick={skip}>
          {t("journey.skip")}
        </button>
      )}

      {geo && route && (
        <div className="delivery-journey__track" style={{ top: geo.top, height: geo.H }}>
          <svg className="delivery-journey__map" width={geo.W} height={geo.H} viewBox={`0 0 ${f1(geo.W)} ${f1(geo.H)}`} aria-hidden="true">
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={geo.W} height={geo.H}>
                <m.path
                  d={route.d}
                  pathLength="1"
                  className="delivery-journey__reveal"
                  style={{ strokeDasharray: "1 1", strokeDashoffset: drawn }}
                />
              </mask>
              {/* المعالم مرة واحدة — بتترسم مرتين: ظل غامق تحت، وطباشير فوق */}
              {/* fill/caps كـattributes: الـselectors بالـdescendant مابتوصلش لنسخ الـ<use> */}
              <g id={`${maskId}-marks`} fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={route.nile} />
                <text className="delivery-journey__label" x={route.nileLabel.x} y={route.nileLabel.y}>
                  {t("journey.nile")}
                </text>
                <Oven x={route.oven.x} y={route.oven.y} k={route.k} label={t("journey.oven")} />
                <Bridge x={route.mid[0]} y={route.mid[1]} k={route.k} />
                <House x={route.house} y={route.endY} k={route.k} label={homeLabel} />
              </g>
            </defs>
            <use href={`#${maskId}-marks`} className="delivery-journey__halo" />
            <use href={`#${maskId}-marks`} className="delivery-journey__chalk" />
            <g mask={`url(#${maskId})`}>
              <path d={route.d} className="delivery-journey__route delivery-journey__route--halo" />
              <path ref={pathRef} d={route.d} className="delivery-journey__route" />
            </g>
          </svg>

          {/* العلبة المقفولة على الموتوسيكل */}
          <m.div
            className="delivery-journey__rider"
            style={{
              x,
              y,
              rotate,
              scale,
              width: geo.box,
              height: geo.box,
              left: -geo.box / 2,
              top: -geo.box / 2,
              opacity: departed ? 1 : 0,
            }}
          >
            <m.div className="delivery-journey__scooter" style={{ opacity: scooterOpacity, scaleX: facing }}>
              <Scooter wheelSpin={wheelSpin} />
            </m.div>
            <m.div
              className="delivery-journey__box"
              animate={arrived && !reduce ? { y: [0, -18, 0, -6, 0] } : { y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <PizzaBox sealed name={name} />
            </m.div>
          </m.div>
        </div>
      )}

      <AnimatePresence>
        {arrived && geo && route && (
          <m.div
            key="arrived"
            className="delivery-journey__arrived"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <p
              ref={deliveredRef}
              className="delivery-journey__delivered"
              role="status"
              style={{ left: deliveredX, top: geo.top + route.endY - DELIVERED_ABOVE * route.k }}
            >
              {t("journey.delivered")}
              <svg className="delivery-journey__confetti" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                {CONFETTI.map((d, i) => (
                  <g key={d} style={{ animationDelay: `${0.15 + i * 0.06}s` }}>
                    <path d={d} className="delivery-journey__confetti-halo" />
                    <path d={d} className="delivery-journey__confetti-chalk" />
                  </g>
                ))}
              </svg>
            </p>
            <div className="delivery-journey__tag">
              <button type="button" className="btn btn--primary delivery-journey__again" onClick={onAgain}>
                {againLabel ?? t("builder.orderAgain")}
              </button>
              <div className="delivery-journey__real">
                <a className="btn btn--ghost delivery-journey__real-btn" href={`tel:${contact.hotline}`}>
                  {t("builder.callToOrder").replace("{n}", contact.hotline)}
                </a>
                <a
                  className="btn delivery-journey__real-btn delivery-journey__real-btn--wa"
                  href={whatsappOrderUrl({ t, lang, totals, size, crust })}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("builder.whatsappOrder")}
                </a>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
