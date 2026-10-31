/**
 * features بتوع framer-motion بتتحمّل async (LazyMotion في App) — domMax مش domAnimation:
 * الموقع بيستخدم drag (أطباق المكونات) وlayout (المسرح، بنود الإيصال)، وdomAnimation مافيهاش الاتنين.
 */
export { domMax as default } from "framer-motion";
