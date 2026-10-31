/**
 * الدخول "الفيزيائي" للحاجات على الترابيزة: بتقع من فوق (أكبر شوية = أقرب للكاميرا) وتستقر بـspring خفيف.
 * مفيش fade-in-up — الحركة scale/rotate/opacity، مرة واحدة لما القسم يبان.
 * DROP = props جاهزة لـmotion.* ؛ dropProps(i, step) = نفس الحاجة بتأخير متدرّج للعناصر الكتير.
 */
/**
 * امتى الدخول يشتغل: أول ما أي جزء من العنصر يدخل 12% جوه الشاشة (REVIEW-2 #6).
 * مش نسبة من مساحة العنصر — العناصر الطويلة أو اللي داخلة من الجنب (التلاجة على موبايل بالعرض)
 * ماكانتش بتوصل للنسبة أبدًا فكانت تفضل مخفية.
 */
export const IN_VIEW = { once: true, amount: "some", margin: "0px 0px -12% 0px" };

const LAND = { type: "spring", stiffness: 260, damping: 18, mass: 0.8 };

export const dropProps = (i = 0, step = 0.09, { rotate = 0 } = {}) => ({
  initial: { opacity: 0, scale: 1.1, y: -20, rotate: rotate * 1.6 },
  whileInView: { opacity: 1, scale: 1, y: 0, rotate },
  viewport: IN_VIEW,
  transition: { ...LAND, delay: i * step },
});

export const DROP = dropProps(0);
