/**
 * عروض الموقع الأصلي — الأسماء + البوستر من public/offers/ (الأسعار والتفاصيل مكتوبة على البوستر نفسه).
 * image: null = مفيش صورة → كارت أحمر placeholder.
 *
 * الربط بالملفات: بالاسم (lowercase من غير مسافات/شرط/أرقام) — وتلات ملفات أساميها أسماء حملات
 * مش اسم العرض، فاتربطت بمحتوى البوستر:
 *   Defenders-KV  → Papa Double       (البوستر مكتوب عليه PAPA DOUBLE)
 *   Lebro-KV      → Papa Duo          (PAPA DUO)
 *   PJ-Valantine  → Papa Single Combo (PAPA SINGLE COMBO)
 */
const offer = (id, ar, en, image = null) => ({ id, name: { ar, en }, image });

export const offers = [
  offer("papaFeast", "بابا فيست", "Papa Feast", "/offers/Papa-Feast-Coca-Cola-Promo-page.webp"),
  offer("rollsSquadBox", "بوكس رولز سكواد", "Rolls Squad Box", "/offers/Rolls-Squad-Box-promo-page-1786164460-1791170506.webp"),
  offer("buy2Get1", "اشتري ٢ وخد ١", "Buy 2 Get 1", "/offers/Buy-2-Get-1-1786164542.webp"),
  offer("papaPairings", "بابا بيرينجز", "Papa Pairings", "/offers/Papa-Pairings-Promo-1786164644.webp"),
  offer("papaDouble", "بابا دبل", "Papa Double", "/offers/Defenders-KV-1786164706-1791170390.webp"),
  offer("duo", "بابا ديو", "Papa Duo", "/offers/Lebro-KV-1786164735-1791170422.webp"),
  offer("papaSingleCombo", "كومبو بابا سينجل", "Papa Single Combo", "/offers/PJ-Valantine-Promo-1786164757-1791170464.webp"),
];
