import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangContext";

const EDGE = 2; // px تسامح لحد البداية/النهاية
const DRAG_THRESHOLD = 5;

/**
 * scrollLeft في RTL مختلف بين المتصفحات:
 *   negative (المعيار — Chrome 85+/Safari/Firefox): 0 عند البداية وبيقل لحد -max
 *   default  (Chrome قديم): max عند البداية وبيقل لحد 0
 *   reverse  (IE/Edge قديم): 0 عند البداية وبيزيد
 */
let rtlScrollType = null;
function getRtlScrollType() {
  if (rtlScrollType) return rtlScrollType;
  const outer = document.createElement("div");
  outer.dir = "rtl";
  Object.assign(outer.style, { width: "4px", height: "1px", overflow: "scroll", position: "absolute", top: "-1000px" });
  const inner = document.createElement("div");
  Object.assign(inner.style, { width: "8px", height: "1px" });
  outer.appendChild(inner);
  document.body.appendChild(outer);
  rtlScrollType = "reverse";
  if (outer.scrollLeft > 0) rtlScrollType = "default";
  else {
    outer.scrollLeft = -1;
    if (outer.scrollLeft < 0) rtlScrollType = "negative";
  }
  document.body.removeChild(outer);
  return rtlScrollType;
}

/** المسافة من البداية المنطقية (يمين في العربي) — موحّدة لكل المتصفحات */
function fromStart(el, rtl) {
  const max = el.scrollWidth - el.clientWidth;
  if (!rtl) return el.scrollLeft;
  const type = getRtlScrollType();
  if (type === "negative") return -el.scrollLeft;
  if (type === "default") return max - el.scrollLeft;
  return el.scrollLeft;
}

/** scroll ناحية النهاية المنطقية (delta موجب) أو البداية (سالب) */
function scrollLogical(el, delta, rtl, behavior = "smooth") {
  const toward = rtl && getRtlScrollType() !== "reverse" ? -delta : delta;
  el.scrollBy({ left: toward, behavior });
}

/**
 * شريط أفقي فيه أسهم + فيد على الأطراف + سحب بالماوس + ← → — مشترك بين الوصفات والعروض والمنيو.
 *   const s = useHorizontalScroller();
 *   <ScrollArrows scroller={s} ...><ul {...s.trackProps}>…</ul></ScrollArrows>
 * wheel: true → العجلة الرأسية بتحرك الشريط أفقي (للوصفات بس؛ في الأقسام العجلة للـpager).
 */
export function useHorizontalScroller({ wheel = false } = {}) {
  const { isRtl } = useLang();
  // state = عشان الـobservers يتربطوا تاني لو العنصر اتغير (تاب جديد)، ref = للـhandlers
  const [node, setNode] = useState(null);
  const nodeRef = useRef(null);
  const trackRef = useCallback((el) => {
    nodeRef.current = el;
    setNode(el);
  }, []);
  const drag = useRef(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    if (!node) return;
    const pos = fromStart(node, isRtl);
    const max = node.scrollWidth - node.clientWidth;
    setEdges((prev) => {
      const next = { start: pos > EDGE, end: pos < max - EDGE };
      return prev.start === next.start && prev.end === next.end ? prev : next;
    });
  }, [node, isRtl]);

  useEffect(() => {
    if (!node) return undefined;
    const first = requestAnimationFrame(measure);
    // المقاس أو المحتوى (تاب جديد) اتغير → نحسب تاني
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    const mo = new MutationObserver(measure);
    mo.observe(node, { childList: true });
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const pos = fromStart(node, isRtl);
      const max = node.scrollWidth - node.clientWidth;
      if ((e.deltaY > 0 && pos >= max - EDGE) || (e.deltaY < 0 && pos <= EDGE)) return;
      e.preventDefault();
      scrollLogical(node, e.deltaY, isRtl, "auto");
    };
    if (wheel) node.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(first);
      ro.disconnect();
      mo.disconnect();
      node.removeEventListener("wheel", onWheel);
    };
  }, [node, measure, isRtl, wheel]);

  /** صفحة من الكروت ناحية النهاية (1) أو البداية (-1) */
  const page = (dir) => {
    const el = nodeRef.current;
    if (el) scrollLogical(el, dir * el.clientWidth * 0.9, isRtl);
  };

  // سحب بالماوس — scrollLeft الخام بيزيد ناحية اليمين في كل الحالات فالفرق الفيزيائي بيكفي
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: nodeRef.current.scrollLeft, moved: false, id: e.pointerId };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.done) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
    const el = nodeRef.current;
    if (!d.moved) {
      d.moved = true;
      el.setPointerCapture(d.id);
      el.classList.add("is-dragging");
    }
    el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const d = drag.current;
    if (!d) return;
    d.done = true;
    nodeRef.current?.classList.remove("is-dragging");
    if (d.moved) nodeRef.current?.releasePointerCapture?.(d.id);
    // الـclick اللي جاي بعد سحب مش اختيار
    setTimeout(() => {
      drag.current = null;
    }, 0);
  };
  const onClickCapture = (e) => {
    if (drag.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const onKeyDown = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    // الأسهم فيزيائية: يمين = يمين في أي اتجاه
    nodeRef.current.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 120, behavior: "smooth" });
  };

  // الفيد فيزيائي (الـmask شمال/يمين)
  const fadeLeft = isRtl ? edges.end : edges.start;
  const fadeRight = isRtl ? edges.start : edges.end;

  return {
    edges,
    isRtl,
    page,
    trackProps: {
      ref: trackRef,
      tabIndex: 0,
      style: { "--fade-left": fadeLeft ? "48px" : "0px", "--fade-right": fadeRight ? "48px" : "0px" },
      onScroll: measure,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onClickCapture,
    },
  };
}
