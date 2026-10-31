/**
 * الدخول "الفيزيائي" للحاجات على الترابيزة: بتقع من فوق (أكبر شوية = أقرب للكاميرا) وتستقر بـspring خفيف.
 * مفيش fade-in-up — الحركة scale/rotate/opacity، مرة واحدة لما القسم يبان.
 * DROP = props جاهزة لـmotion.* ؛ dropProps(i, step) = نفس الحاجة بتأخير متدرّج للعناصر الكتير.
 */
const LAND = { type: "spring", stiffness: 260, damping: 18, mass: 0.8 };

export const dropProps = (i = 0, step = 0.09, { rotate = 0 } = {}) => ({
  initial: { opacity: 0, scale: 1.1, y: -20, rotate: rotate * 1.6 },
  whileInView: { opacity: 1, scale: 1, y: 0, rotate },
  viewport: { once: true, amount: 0.3 },
  transition: { ...LAND, delay: i * step },
});

export const DROP = dropProps(0);
