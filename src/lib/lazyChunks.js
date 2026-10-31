/**
 * الحاجات اللي مش لازمة في أول رسمة (REVIEW-2 #11) — كل واحدة chunk لوحدها.
 * الـloader نفسه هو الـprefetch: نفس import() بيتنادي بدري (idle / مرحلة قبلها / hover) والـlazy بياخده جاهز.
 */
export const loadOrderCard = () => import("../components/OrderCard/OrderCard");
export const loadChefHand = () => import("../components/ChefHand/ChefHand");
export const loadSlicedPizza = () => import("../components/SlicedPizza/SlicedPizza");
export const loadSliceLayer = () => import("../components/SliceLayer/SliceLayer");
export const loadRasterize = () => import("./rasterizePizza");
export const loadJourney = () => import("../components/DeliveryJourney/DeliveryJourney");
export const loadLightbox = () => import("../components/Lightbox/Lightbox");
export const loadBranchesMap = () => import("../components/BranchesMap/BranchesMap");

/** التقطيع كله مرة واحدة (من أول الفرن) */
export const loadSlicing = () => Promise.all([loadSlicedPizza(), loadSliceLayer(), loadRasterize()]);

/** بعد أول رسمة والمتصفح فاضي: اللي هيتطلب بعد "ابدأ طلبك" والخريطة (آخر صفحة) */
export function prefetchWhenIdle() {
  const run = () => {
    loadOrderCard();
    loadChefHand();
    loadBranchesMap();
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 2500 });
  else setTimeout(run, 1500);
}
