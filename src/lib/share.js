/**
 * "ابعت بيتزاك": البيتزا كلها في نص قصير ينفع في URL (?p=) — دوال صافية.
 *
 *   v1.<pizzaIdx>.<size s|m|l>.<crustIdx>.<toppingIdx-…>.<cutAngle-…>.<name>
 *
 * الأرقام = ترتيب العناصر في pizzas.js / crusts.js / toppings.js (الـids مش في اللينك)،
 * الزوايا أعداد صحيحة، والاسم encodeURIComponent (24 حرف بالكتير، والـ"." جواه %2E). أي جزء ممكن يبقى فاضي،
 * والأجزاء الفاضية في الآخر مابتتكتبش خالص — واتساب/تليجرام بيشيلوا أي "." في آخر اللينك.
 * فك اللينك حذر: الأجزاء الناقصة في الآخر = فاضية، "." أو "/" زيادة في الآخر بيتشالوا، اللينك المعمولّه
 * encode مرتين بيتفك، الأرقام الغلط بتتشال، 12 مكوّن و4 قطعات بالكتير، الاسم من غير <> وحروف تحكم،
 * وأي خطأ في الشكل → null.
 */
import { pizzas } from "../data/pizzas";
import { crusts } from "../data/crusts";
import { toppings } from "../data/toppings";
import { MAX_CUTS, isNewCut, normalizeCut } from "./slices";

export const SHARE_VERSION = "v1";
export const SHARE_PARAM = "p";
export const MAX_NAME = 24;
export const MAX_SHARED_TOPPINGS = 12;

const SIZE_CODES = { small: "s", medium: "m", large: "l" };
const SIZE_BY_CODE = { s: "small", m: "medium", l: "large" };

/** surrogate لوحده (نص إيموجي) — encodeURIComponent بيرمي URIError عليه (REVIEW-2 #2) */
const LONE_SURROGATE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;

/** اسم البيتزا: من غير <> وحروف تحكم، 24 حرف بالكتير — بالـcode points مش UTF-16 عشان الإيموجي مايتقسمش */
export function sanitizeName(name) {
  const clean = String(name ?? "")
    .replace(/[<>]/g, "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(LONE_SURROGATE, "");
  return Array.from(clean).slice(0, MAX_NAME).join("");
}

/** الاسم بيبدأ بـ"بيتزا"/"pizza"؟ → اسم بيتزا (يتكتب زي ما هو) مش اسم شخص (REVIEW-2 #3) */
export const isPizzaName = (name) => /^\s*(بيتزا|pizza)/i.test(name ?? "");

/** encodeURIComponent عمره ما يرمي هنا — لو فيه حاجة غريبة الاسم بيتشال من اللينك بس */
function safeEncode(text) {
  try {
    return encodeURIComponent(text);
  } catch {
    return "";
  }
}

export function encodePizza({ basePizzaId, size, crust, toppings: ids = [], cuts = [], name = "" }) {
  const pizzaIdx = pizzas.findIndex((p) => p.id === basePizzaId);
  const crustIdx = crusts.findIndex((c) => c.id === crust);
  const toppingIdx = ids.map((id) => toppings.findIndex((t) => t.id === id)).filter((i) => i >= 0);
  const parts = [
    SHARE_VERSION,
    pizzaIdx >= 0 ? String(pizzaIdx) : "",
    SIZE_CODES[size] ?? "",
    crustIdx >= 0 ? String(crustIdx) : "",
    toppingIdx.join("-"),
    cuts.map((a) => Math.round(a)).join("-"),
    safeEncode(sanitizeName(name).trim()).replace(/\./g, "%2E"),
  ];
  while (parts.at(-1) === "") parts.pop(); // من غير "." في الآخر
  return parts.join(".");
}

/** الاسم ممكن يوصل متعمله encode مرتين (%25D9…) — نفكّه لحد ما يثبت (مرتين بالكتير) */
function decodeName(part) {
  let name = decodeURIComponent(part);
  if (/%[0-9a-f]{2}/i.test(name)) {
    try {
      name = decodeURIComponent(name);
    } catch {
      /* "%" عادي في الاسم */
    }
  }
  return name;
}

/** عدد صحيح موجب أو null للجزء الفاضي؛ أي حاجة تانية = خطأ */
function intOrEmpty(part) {
  if (part === "") return null;
  if (!/^\d{1,4}$/.test(part)) throw new Error(`bad int ${part}`);
  return Number(part);
}

const intList = (part) => (part === "" ? [] : part.split("-").map((x) => intOrEmpty(x)));

export function decodePizza(str) {
  try {
    if (typeof str !== "string" || str.length > 300) return null;
    // اللينك كله متعمله encode تاني (v1%2E…) → نفكّه مرة
    let token = str.trim();
    if (!token.startsWith(`${SHARE_VERSION}.`) && /^v\d+%2E/i.test(token)) token = decodeURIComponent(token);
    token = token.replace(/[./]+$/, ""); // "." أو "/" زيادة في الآخر
    const parts = token.split(".");
    if (parts.length < 2 || parts[0] !== SHARE_VERSION) return null;
    // الأجزاء الناقصة في الآخر = فاضية؛ الاسم آخر جزء — لو جواه "." (لينكات قديمة) نرجّعه زي ما هو
    const [, pizzaPart = "", sizePart = "", crustPart = "", toppingPart = "", cutPart = ""] = parts;
    const namePart = parts.slice(6).join(".");

    const pizzaIdx = intOrEmpty(pizzaPart);
    const crustIdx = intOrEmpty(crustPart);
    if (sizePart !== "" && !SIZE_BY_CODE[sizePart]) return null;

    const ids = [];
    for (const i of intList(toppingPart)) {
      const id = toppings[i]?.id;
      if (id && !ids.includes(id)) ids.push(id);
      if (ids.length >= MAX_SHARED_TOPPINGS) break;
    }

    const cuts = [];
    for (const a of intList(cutPart)) {
      if (cuts.length >= MAX_CUTS) break;
      if (isNewCut(cuts, a)) cuts.push(normalizeCut(a));
    }

    const pizza = pizzas[pizzaIdx];
    return {
      basePizzaId: pizza && !pizza.familyOnly ? pizza.id : null,
      size: SIZE_BY_CODE[sizePart] ?? "medium",
      crust: crusts[crustIdx]?.id ?? "original",
      toppings: ids,
      cuts,
      name: sanitizeName(decodeName(namePart)).trim(),
    };
  } catch {
    return null;
  }
}

/** لينك المشاركة الكامل (الـtoken بيتعمله encode تاني عشان URLSearchParams يرجّعه زي ما هو) */
export function shareUrl(base, state) {
  return `${base.replace(/\/$/, "")}/?${SHARE_PARAM}=${encodeURIComponent(encodePizza(state))}`;
}

/**
 * البيتزا اللي جاية في اللينك (لو فيه ?p=) — بتتقري مرة واحدة أول ما الموقع يفتح، والـparam بيتشال
 * من العنوان (replaceState) عشان الـrefresh مايعيدش العرض. ?lang= وأي حاجة تانية بتفضل.
 * null = مفيش ?p=؛ { pizza: null } = فيه بس مش مظبوط (بيظهر toast).
 */
export function takeIncomingPizza() {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  if (!params.has(SHARE_PARAM)) return null;
  const pizza = decodePizza(params.get(SHARE_PARAM));
  params.delete(SHARE_PARAM);
  const qs = params.toString();
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
  return { pizza };
}
