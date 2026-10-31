import { useEffect } from "react";
import { currentPage, getPages, goToPage, isPaging, pageBottoms, pageFromHash, pageTops, syncHash } from "../lib/pager";

/** الـpager للعجلة والكيبورد على الديسكتوب بس — اللمس scroll عادي */
const DESKTOP = "(min-width: 960px) and (pointer: fine)";
const WHEEL_THRESHOLD = 40;
const WHEEL_IDLE_MS = 200; // بعد كده التجميع بيبدأ من الأول
const INERTIA_QUIET_MS = 150; // ذيل الـtrackpad inertia بعد القفل مايقلبش صفحة تانية

/** فيه عنصر تحت الماوس / عليه الفوكس يقدر يعمل scroll رأسي في الاتجاه ده لوحده؟ (قائمة الإيصال مثلًا) */
function canScrollWithin(target, dir) {
  for (let el = target; el && el !== document.documentElement; el = el.parentElement) {
    if (!(el instanceof HTMLElement)) continue;
    const oy = getComputedStyle(el).overflowY;
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
      if (dir > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (dir < 0 && el.scrollTop > 0) return true;
    }
  }
  return false;
}

/** صفحة أطول من الشاشة ولسه فيها كلام في الاتجاه ده → scroll عادي جواها */
function insideTallPage(dir) {
  const i = currentPage();
  const y = window.scrollY;
  if (dir > 0) return pageBottoms()[i] > y + window.innerHeight + 1;
  return pageTops()[i] < y - 1;
}

const isDragging = () => Boolean(document.querySelector(".scene.is-dragging"));
/** "شوفها بتتعمل" شغال — مفاتيح الصفحات مقفولة لحد ما يخلص أو يتخطى */
const isReplaying = () => Boolean(document.querySelector(".scene--replay"));
/** Lightbox مفتوح → الصفحة متقفلة والـpager مالوش دعوة */
const isLocked = () => document.documentElement.hasAttribute("data-scroll-locked");

const KEYS = {
  ArrowDown: 1,
  PageDown: 1,
  " ": 1,
  ArrowUp: -1,
  PageUp: -1,
};

/**
 * ديسكتوب: كل خطوة عجلة (|Σ deltaY| > 40) أو زرار (↑ ↓ PageUp PageDown Space Home End) = صفحة كاملة،
 * بأنيميشن 750ms (lib/pager). مابيتدخلش وقت السحب جوه المشهد، ولا لو الماوس على حاجة لسه بتعمل scroll
 * (قائمة الإيصال، شريط الوصفات بيستهلك العجلة لوحده)، ولا جوه صفحة أطول من الشاشة.
 */
export function useSectionPager() {
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP);
    let acc = 0;
    let lastWheel = 0;
    let wasBusy = false;

    const onWheel = (e) => {
      if (!desktop.matches || e.ctrlKey || e.defaultPrevented || isDragging() || isLocked()) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (Math.abs(dy) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const sinceLast = now - lastWheel;
      lastWheel = now;

      if (isPaging()) {
        e.preventDefault();
        acc = 0;
        wasBusy = true;
        return;
      }
      // لسه ذيل نفس الحركة اللي قلبت الصفحة
      if (wasBusy && sinceLast < INERTIA_QUIET_MS) {
        e.preventDefault();
        return;
      }
      wasBusy = false;

      const dir = Math.sign(dy);
      if (!dir || canScrollWithin(e.target, dir) || insideTallPage(dir)) return;

      e.preventDefault();
      if (sinceLast > WHEEL_IDLE_MS || Math.sign(acc) !== dir) acc = 0;
      acc += dy;
      if (Math.abs(acc) > WHEEL_THRESHOLD) {
        acc = 0;
        goToPage(currentPage() + dir, { fromBelow: dir < 0 });
      }
    };

    const onKey = (e) => {
      if (!desktop.matches || e.altKey || e.ctrlKey || e.metaKey || isDragging() || isLocked()) return;
      const el = document.activeElement;
      if (el?.matches?.("input, textarea, select, [contenteditable='true'], [contenteditable='']")) return;
      // Space على زرار/لينك = ضغطة، مش scroll
      if (e.key === " " && el?.matches?.("button, a, [role='tab'], summary")) return;

      if (isReplaying()) {
        if (KEYS[e.key] || e.key === "Home" || e.key === "End") e.preventDefault();
        return;
      }

      let target = null;
      let fromBelow = false;
      if (e.key === "Home") target = 0;
      else if (e.key === "End") target = getPages().length - 1;
      else if (KEYS[e.key]) {
        const dir = e.key === " " && e.shiftKey ? -1 : KEYS[e.key];
        if (canScrollWithin(el, dir) || insideTallPage(dir)) return;
        target = currentPage() + dir;
        fromBelow = dir < 0;
      } else return;

      e.preventDefault();
      if (!isPaging()) goToPage(target, { fromBelow });
    };

    // العنوان (كل الأجهزة): القسم الظاهر → replaceState؛ back/forward → نروح للقسم اللي في الـhash
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => !isPaging() && syncHash());
    };
    const onPop = () => goToPage(pageFromHash());
    // فتح الصفحة على #menu مثلًا: المتصفح بيعمل jump، وإحنا بنتأكد إنه على أول القسم بالظبط
    const initial = pageFromHash();
    const first = initial ? requestAnimationFrame(() => goToPage(initial)) : 0;

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(first);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
    };
  }, []);
}
