import { crustById } from "../data/crusts";
import { SIZES } from "../data/priceTiers";
import { contact } from "../data/contact";

/** رسالة واتساب جاهزة بالطلب (اسم البيتزا، المقاس، العجينة، المكونات، الإجمالي، لينك الصفحة) */
export function whatsappOrderUrl({ t, lang, totals, size, crust }) {
  const sizeName = SIZES.find((s) => s.id === size)?.name[lang];
  const crustName = crustById[crust]?.name[lang];
  const m = (k) => t(`builder.waMessage.${k}`);
  const sep = lang === "ar" ? "، " : ", ";
  const lines = [
    m("intro"),
    `${m("pizza")}: ${totals.pizza.name[lang]}`,
    `${m("size")}: ${sizeName}`,
    `${m("crust")}: ${crustName}`,
    `${m("toppings")}: ${totals.lines.map((l) => l.topping.name[lang]).join(sep)}`,
    `${m("total")}: ${totals.total} ${t("common.egp")}`,
    `${window.location.origin}${window.location.pathname}${window.location.search}`,
  ];
  return `${contact.whatsappUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
}
