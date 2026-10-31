/**
 * مناطق وفروع بابا جونز في مصر — من الموقع الرسمي.
 * كل منطقة: branches = [{ name: { ar, en }, address }] — العنوان عربي بس (زي ما هو منشور)،
 * والاسم القصير متترجم للإنجليزي. branches: [] = مفيش عنوان منشور (اتصل بالخط الساخن).
 * lat/lon تقريبي لمكان النقطة على خريطة BranchesMap.
 * الجيزة متزحزحة شوية جنوب غرب القاهرة عن مكانها الحقيقي عشان النقطتين مايركبوش على بعض.
 */
const area = (id, ar, en, branches = []) => ({ id, name: { ar, en }, branches });
const branch = (ar, en, address) => ({ name: { ar, en }, address });

export const regions = [
  {
    id: "cairo",
    name: { ar: "القاهرة الكبرى", en: "Greater Cairo" },
    lat: 30.05,
    lon: 31.25,
    areas: [
      area("tagamoa", "التجمع", "New Cairo", [
        branch("سبوت مول", "Spot Mall", "سبوت مول، التجمع الخامس، أمام الجامعة الأمريكية"),
        branch("سيلفر مول", "Silver Mall", "سيلفر مول، القاهرة الجديدة"),
        branch("ميراج سيتي", "Mirage City", "محل رقم 4، بجوار ميراج سيتي (التجمع الأول)"),
      ]),
      area("rehab", "الرحاب", "Rehab", [branch("فود كورت الرحاب", "Rehab Food Court", "فود كورت، مدينة الرحاب")]),
      area("madinaty", "مدينتي", "Madinaty", [branch("أرابيسك مول", "Arabesque Mall", "أرابيسك مول، مدينتي")]),
      area("shorouk", "الشروق", "El Shorouk", [
        branch("بانوراما الشروق", "Panorama El Shorouk", "محل رقم 70، مول بانوراما الشروق"),
        branch("الجامعة البريطانية", "British University", "الجامعة البريطانية، مدينة الشروق"),
      ]),
      area("obour", "العبور", "El Obour"),
      area("nasrCity", "مدينة نصر", "Nasr City", [
        branch("أبو النجا", "Abou El Naga", "3 شارع إبراهيم أبو النجا، امتداد عباس العقاد، بجوار إنبي"),
        branch("الطيران", "El Tayaran", "60 شارع الطيران"),
        branch("سيتي ستارز", "City Stars", "سيتي ستارز"),
        branch("حسن المأمون", "Hassan El Maamoun", "66 شارع حسن المأمون"),
      ]),
      area("heliopolis", "مصر الجديدة", "Heliopolis", [
        branch("روكسي", "Roxy", "63 شارع المقريزي، روكسي"),
        branch("ألماظة", "Almaza", "89 شارع عمر بن الخطاب، ألماظة"),
        branch("نادي الشمس", "El Shams Club", "31 شارع عبد الحميد بدوي، أمام نادي الشمس بوابة 2"),
        branch("الشيراتون", "Sheraton", "11 ش مصطفى رفعت، مربع 1147، خلف جامع الصديق، الشيراتون"),
        branch("ميدان الإسماعيلية", "Ismailia Square", "19 ميدان الإسماعيلية، بجوار السلام شوبينج سنتر"),
      ]),
      area("abbassia", "عباسية", "Abbassia", [
        branch("السرجاني", "El Sergany", "14 شارع السرجاني، أمام مستشفى القوات الجوية"),
      ]),
      area("shubra", "شبرا", "Shubra"),
      area("maadi", "المعادي", "Maadi", [
        branch("شارع 9", "Street 9", "شارع 9، المعادي الجديدة"),
        branch("شارع النصر", "El Nasr St.", "8/1 شارع النصر، المعادي الجديدة"),
      ]),
      area("mokattam", "المقطم", "Mokattam", [branch("المقطم", "Mokattam", "محل رقم 39، حي المقطم")]),
      area("manial", "المنيل", "Manial", [branch("عبد العزيز آل سعود", "Abdel Aziz Al Saud", "شارع عبد العزيز آل سعود")]),
    ],
  },
  {
    id: "giza",
    name: { ar: "الجيزة", en: "Giza" },
    lat: 29.7,
    lon: 30.6,
    areas: [
      area("dokki", "الدقي", "Dokki", [branch("شارع المساحة", "El Messaha St.", "30 شارع المساحة، بجوار سعودي ماركت")]),
      area("mohandessin", "المهندسين", "Mohandessin", [
        branch("جامعة الدول العربية", "Gameat El Dewal", "20 شارع جامعة الدول العربية، فندق أطلس الزمالك"),
        branch("الزمالك", "Zamalek", "1 شارع إسماعيل محمد، الزمالك، بجوار فندق فلامنكو"),
      ]),
      area("october", "أكتوبر", "6th of October", [
        branch("المنطقة المركزية", "Central District", "المنطقة المركزية، مبنى 19، محل 12"),
        branch("الحي التاسع", "9th District", "المنطقة المركزية التجارية أمام الحي التاسع"),
        branch("مول العرب", "Mall of Arabia", "مول العرب أمام مدخل السينما"),
        branch("داندي مول", "Dandy Mall", "داندي مول، الكيلو 28 طريق مصر إسكندرية الصحراوي"),
      ]),
      area("haram", "الهرم", "Haram", [
        branch("شارع الهرم", "Haram St.", "324 شارع الهرم"),
        branch("كريستال مول", "Crystal Mall", "44 شارع الهرم، كريستال مول، محطة مشعل"),
      ]),
    ],
  },
  {
    id: "alex",
    name: { ar: "الإسكندرية والساحل", en: "Alexandria & the Coast" },
    lat: 31.2,
    lon: 29.9,
    areas: [
      area("alexandria", "الإسكندرية", "Alexandria", [
        branch("المندرة", "Mandara", "طريق الجيش، كورنيش المندرة"),
        branch("سيدي بشر", "Sidi Bishr", "464 الكورنيش، سيدي بشر، بجانب فندق المحروسة"),
        branch("طريق الحرية", "El Horreya Rd.", "52 طريق الحرية"),
        branch("تراس سموحة", "Smouha Terrace", "شارع النقل والهندسة، تراس سموحة، أمام نادي سموحة"),
      ]),
      area("northCoast", "الساحل الشمالي", "North Coast", [
        branch("هاسيندا", "Hacienda", "هاسيندا، الكيلو 149 طريق إسكندرية مطروح"),
        branch("مراسي", "Marassi", "مراسي، الكيلو 125"),
        branch("مارينا", "Marina", "مارينا، البوابة الرابعة"),
        branch("بورتو مارينا", "Porto Marina", "بورتو مارينا، البوابة الثالثة"),
      ]),
    ],
  },
  {
    id: "delta",
    name: { ar: "الدلتا", en: "Delta" },
    lat: 30.79,
    lon: 31.0,
    areas: [area("tanta", "طنطا", "Tanta"), area("mansoura", "المنصورة", "Mansoura")],
  },
];

export const allAreas = regions.flatMap((r) => r.areas.map((a) => ({ ...a, regionId: r.id })));

/** لينك جوجل ماب للفرع */
export const mapsUrl = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Papa John's ${address}`)}`;
