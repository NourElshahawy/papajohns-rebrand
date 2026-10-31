/**
 * التنقل بين "الصفحات": المشهد + كل StackPage — أي عنصر عليه data-page.
 * الأنيميشن بإيدينا (requestAnimationFrame + ease-in-out-cubic) عشان behavior: "smooth"
 * مختلف من متصفح للتاني. useSectionPager بيستخدم ده للعجلة والكيبورد على الديسكتوب،
 * واللينكات (الهيدر/الفوتر/سهم "انزل") بتنادي goToSection / goToPage في كل الأجهزة.
 *
 * العنوان (REVIEW F1): لينك قسم = pushState(#id) فالـback/forward بيتنقلوا بين الأقسام،
 * والـscroll العادي بيعمل replaceState للقسم الظاهر. المشهد = من غير hash.
 */

const DURATION = 750;
const LOCK_AFTER = 120;

let frame = 0;
let busyUntil = 0;

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export const getPages = () => [...document.querySelectorAll("[data-page]")];

/** بداية كل صفحة في الـdocument. الأولى (المشهد) في أول الصفحة. */
export function pageTops() {
  const y = window.scrollY;
  return getPages().map((p, i) => (i === 0 ? 0 : Math.round(p.getBoundingClientRect().top + y)));
}

/**
 * آخر كل صفحة في الـdocument. المشهد = لحد أول الصفحة اللي بعده — بعد الطلب رحلة التوصيل (DeliveryJourney)
 * بتتحط تحته من غير data-page، فالـhero + الرحلة = صفحة واحدة طويلة بتعمل scroll عادي.
 */
export function pageBottoms() {
  const y = window.scrollY;
  const pages = getPages();
  return pages.map((p, i) => {
    if (i === 0) return pages[1] ? Math.round(pages[1].getBoundingClientRect().top + y) : window.innerHeight;
    return Math.round(p.getBoundingClientRect().bottom + y);
  });
}

/** الصفحة الحالية = آخر صفحة بدايتها عند أو فوق أول الشاشة */
export function currentPage() {
  const y = window.scrollY + 2;
  let idx = 0;
  pageTops().forEach((top, i) => {
    if (top <= y) idx = i;
  });
  return idx;
}

/** فيه أنيميشن شغالة أو لسه في فترة القفل بعدها؟ */
export const isPaging = () => performance.now() < busyUntil;

/** العنوان لصفحة رقم i — بيحافظ على ?lang= */
function urlFor(i) {
  const id = getPages()[i]?.id;
  const base = `${window.location.pathname}${window.location.search}`;
  return i === 0 || !id ? base : `${base}#${id}`;
}

/** رقم الصفحة من الـhash الحالي (0 لو مفيش) */
export function pageFromHash() {
  let id = "";
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return 0; // hash مش مظبوط (/#%) → أول الصفحة (REVIEW-2 Other-52)
  }
  const i = id ? getPages().findIndex((p) => p.id === id) : 0;
  return Math.max(i, 0);
}

/** العنوان يتبع القسم الظاهر (من غير entry جديد في الـhistory) */
export function syncHash() {
  const url = urlFor(currentPage());
  if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(window.history.state, "", url);
  }
}

function jump(top) {
  window.scrollTo({ top, behavior: "instant" });
}

/** fromBelow: طالع لصفحة أطول من الشاشة (العجلة/الكيبورد لفوق) → نوصل لآخرها مش لأولها */
export function goToPage(index, { fromBelow = false } = {}) {
  const tops = pageTops();
  if (!tops.length) return;
  const i = Math.min(Math.max(index, 0), tops.length - 1);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const top = fromBelow ? Math.max(tops[i], pageBottoms()[i] - window.innerHeight) : tops[i];
  const target = Math.min(top, max);
  const from = window.scrollY;
  cancelAnimationFrame(frame);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(target - from) < 2) {
    jump(target);
    busyUntil = performance.now() + LOCK_AFTER;
    return;
  }

  const start = performance.now();
  busyUntil = start + DURATION + LOCK_AFTER;
  const step = (now) => {
    const t = Math.min((now - start) / DURATION, 1);
    jump(from + (target - from) * easeInOutCubic(t));
    if (t < 1) frame = requestAnimationFrame(step);
    else syncHash();
  };
  frame = requestAnimationFrame(step);
}

/** لينك على قسم (#id) — بيمنع الـanchor العادي، بيضيف entry في الـhistory، ويروح بالأنيميشن */
export function goToSection(event, id) {
  const i = getPages().findIndex((p) => p.id === id);
  if (i < 0) return;
  event?.preventDefault();
  const url = urlFor(i);
  if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.pushState(null, "", url);
  }
  goToPage(i);
}
