import { useEffect, useLayoutEffect, useState } from "react";
import { useAnimate } from "framer-motion";
import { toppingById } from "../../data/toppings";
import { piecePositions } from "../../lib/piecePositions";
import anchors from "../../../public/hand/anchors.json";
import "./ChefHand.css";

/**
 * الإيمات التلاتة: الصورة، مقاسها الطبيعي، نقطة الشغل (ax, ay كنسبة من الصورة) ومحور الرسغ للميل.
 * كل الصور الكُم بتاعها على اليمين → في العربي (الإيد داخلة من اليمين) زي ما هي، وفي الإنجليزي بتتعكس.
 */
const HANDS = {
  sauce: { src: "/hand/hand-sauce.webp", w: 1180, h: 627, ax: 0.14, ay: 0.62, wrist: "82% 45%" },
  cheese: { src: "/hand/hand-cheese.webp", w: 933, h: 1042, ax: 0.15, ay: 0.36, wrist: "80% 15%" },
  pinch: { src: "/hand/hand-pinch.webp", w: 1075, h: 659, ax: anchors.pinch.x, ay: anchors.pinch.y, wrist: "80% 50%" },
};

// الـspring بيتقفل أول ما يستقر بالعين (restDelta/restSpeed كبار) — من غيرهم الذيل بيطوّل الحركة
const ENTER_SPRING = { type: "spring", stiffness: 120, damping: 16, restDelta: 3, restSpeed: 60 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** نوع الحركة حسب المكوّن: صوص = مغرفة، جبنة/رشّة = رشّ، الباقي = مسكة بقطعة */
const gestureOf = (tp) => (tp.category === "sauce" ? "sauce" : tp.category === "cheese" || !tp.piece ? "cheese" : "pinch");

/**
 * إيد الشيف: بتحط كل مكوّن بنفسها، واحد ورا التاني (job = أول مكوّن في الطابور).
 * الشكل على البيتزا بيظهر لحظة ما الإيد "تسيب" (onPlaced) — مش قبلها؛ onDone لما تمشي.
 * fast = الطابور (+ اللي فاضل من الوصفة) أكتر من 3 → كل حركة ~380ms بدل ~1s.
 * startSign: +1 = الإيد داخلة من اليمين (العربي)، −1 = من الشمال (الإنجليزي، الصورة معكوسة).
 */
export default function ChefHand({ job, fast, startSign, pizzaRef, sceneRef, mobile, onPlaced, onDone }) {
  const tp = toppingById[job];
  const kind = gestureOf(tp);
  const hand = HANDS[kind];
  const mirror = startSign < 0;
  const [scope, animate] = useAnimate();
  const [box, setBox] = useState(null); // { left, top, w, h, off }

  // المكان: نقطة شغل الإيد على الهدف (نص البيتزا / 35% من فوق / أول مكان للقطعة)
  useLayoutEffect(() => {
    const P = pizzaRef.current?.getBoundingClientRect();
    const S = sceneRef.current?.getBoundingClientRect();
    if (!P || !S) return;
    const w = P.width * (mobile ? 1 : 1.15);
    const h = (w * hand.h) / hand.w;
    let tx = P.left + P.width / 2;
    let ty = P.top + P.height / 2;
    if (kind === "cheese") ty = P.top + P.height * 0.35;
    if (kind === "pinch") {
      const p = piecePositions(tp.id, tp.pieces)[0];
      const rtl = getComputedStyle(pizzaRef.current).direction === "rtl";
      tx = rtl ? P.right - (p.x / 100) * P.width : P.left + (p.x / 100) * P.width;
      ty = P.top + (p.y / 100) * P.height;
    }
    const ax = mirror ? 1 - hand.ax : hand.ax;
    setBox({ left: tx - S.left - ax * w, top: ty - S.top - hand.ay * h, w, h, off: S.width, from: ty - S.top + h });
  }, [job, kind, hand, mirror, mobile, pizzaRef, sceneRef, tp]);

  useEffect(() => {
    if (!box || !scope.current) return undefined;
    let alive = true;
    const run = async () => {
      const travel = scope.current;
      const tilt = travel.querySelector(".chef-hand__tilt");
      const carry = travel.querySelector(".chef-hand__carry");
      const offX = startSign * box.off;
      const enter = fast ? { duration: 0.12, ease: "easeOut" } : ENTER_SPRING;
      const arc = { duration: fast ? 0.12 : 0.4, ease: "easeInOut" };

      // دخول بقوس خفيف (والجبنة من فوق)؛ الإيد بتنزل شوية (scale 1.04 → 1) والظل بيكبر
      const start = kind === "cheese" ? { x: offX * 0.4, y: -box.from } : { x: offX, y: 0 };
      await animate(travel, { ...start, scale: 1.04, opacity: 1 }, { duration: 0 });
      await animate(
        travel,
        { x: 0, y: kind === "cheese" ? 0 : [0, -20, 0], scale: [1.04, 1.04, 1] },
        { x: enter, y: kind === "cheese" ? enter : arc, scale: arc },
      );
      if (!alive) return;

      if (kind === "sauce") {
        onPlaced(job); // الصوص بيتفرد مع أول الميل
        await animate(tilt, { rotate: -12 }, { duration: fast ? 0.06 : 0.12 });
        await sleep(fast ? 40 : 300);
        await animate(tilt, { rotate: 0 }, { duration: fast ? 0.06 : 0.12 });
      } else if (kind === "cheese") {
        onPlaced(job);
        await animate(tilt, { rotate: [0, 4, -4, 4, -4, 4, 0] }, { duration: fast ? 0.18 : 0.54, ease: "linear" });
      } else {
        onPlaced(job); // القطع الحقيقية بتنزل من أول مكان
        await animate(carry, { opacity: 0 }, { duration: fast ? 0.08 : 0.2 });
        await sleep(fast ? 0 : 120);
      }
      if (!alive) return;

      await animate(travel, { x: kind === "cheese" ? offX * 0.4 : offX, y: kind === "cheese" ? -box.from : [0, -20, 0] }, {
        duration: fast ? 0.1 : 0.35,
        ease: "easeIn",
      });
      if (alive) onDone(job);
    };
    run();
    return () => {
      alive = false;
    };
    // job + box بيحددوا الحركة كلها
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box]);

  if (!box) return null;
  const pieceD = 1.6 * anchors.pinch.r * box.w;
  return (
    <div className="chef-hand" style={{ left: box.left, top: box.top, width: box.w, height: box.h }} aria-hidden>
      <div ref={scope} className="chef-hand__travel" style={{ opacity: 0 }}>
        <div className={`chef-hand__mirror ${mirror ? "is-mirrored" : ""}`}>
          <div className="chef-hand__tilt" style={{ transformOrigin: hand.wrist }}>
            {kind === "pinch" && (
              <img
                className="chef-hand__carry"
                src={tp.piece}
                alt=""
                style={{
                  left: anchors.pinch.x * box.w - pieceD / 2,
                  top: anchors.pinch.y * box.h - pieceD / 2,
                  width: pieceD,
                  height: pieceD,
                }}
              />
            )}
            <img className="chef-hand__img" src={hand.src} alt="" draggable={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
