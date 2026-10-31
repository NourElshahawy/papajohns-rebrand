/** النصوص الثابتة — عربي + إنجليزي. المفاتيح بالإنجليزي، القيم بالاتنين. */
export const strings = {
  brand: { ar: "بابا جونز مصر", en: "Papa John's Egypt" },

  /** <title> و<meta description> — بيتبدّلوا مع اللغة (LangContext) */
  meta: {
    title: { ar: "بابا جونز مصر — اعمل بيتزاك بنفسك", en: "Papa John's Egypt — Build your own pizza" },
    description: {
      ar: "مكونات أفضل. بيتزا أفضل. ابني بيتزاك على ذوقك واطلبها.",
      en: "Better ingredients. Better pizza. Build your pizza your way and order it.",
    },
  },
  tagline: { ar: "مكونات أفضل. بيتزا أفضل.", en: "Better Ingredients. Better Pizza." },

  nav: {
    build: { ar: "اعمل بيتزاك", en: "Build your pizza" },
    offers: { ar: "العروض", en: "Offers" },
    menu: { ar: "المنيو", en: "Menu" },
    quality: { ar: "الجودة", en: "Quality" },
    branches: { ar: "الفروع", en: "Branches" },
    hotline: { ar: "الخط الساخن", en: "Hotline" },
    whatsapp: { ar: "كلمنا واتساب", en: "Chat on WhatsApp" },
    call: { ar: "اتصل بالخط الساخن", en: "Call the hotline" },
    menuTicket: { ar: "المنيو", en: "Menu" },
    langShort: { ar: "EN", en: "ع" }, // اللغة التانية بحروفها
    switchLang: { ar: "Switch to English", en: "التحويل للعربية" },
    primary: { ar: "أقسام الصفحة", en: "Page sections" },
  },

  menu: {
    title: { ar: "المنيو", en: "Menu" },
    subtitle: { ar: "أكتر من بيتزا — اختار اللي يكمّل طلبك", en: "More than pizza — pick what completes your order" },
    rollsSquad: { ar: "جديد رولز سكواد", en: "New Rolls Squad" },
    promotions: { ar: "العروض", en: "Promotions" },
    pizzas: { ar: "البيتزا", en: "Pizzas" },
    appetizers: { ar: "المقبلات", en: "Appetizers" },
    papadias: { ar: "كرانشي بابادياس", en: "Crunchy Papadias" },
    salads: { ar: "السلطات", en: "Salads" },
    sauces: { ar: "الصوص", en: "Sauces" },
    beverages: { ar: "المشروبات", en: "Beverages" },
    desserts: { ar: "الحلويات", en: "Desserts" },
  },

  offers: {
    title: { ar: "العروض", en: "Offers" },
    subtitle: { ar: "عروض بابا جونز للّمة والعزومات", en: "Papa John's deals for every get-together" },
  },

  quality: {
    title: { ar: "الجودة", en: "Quality" },
    year: { ar: "1984", en: "1984" }, // الدودل اللي جنب أول سطر في الدقيق
    lines: [
      { ar: "من 1984 وإحنا ماشيين على مبدأ واحد: مكونات أفضل، بيتزا أفضل.", en: "Since 1984 we've followed one idea: better ingredients, better pizza." },
      {
        ar: "بنهتم بفريقنا وبنديهم أحسن خامات، لأن ده اللي بيطلع بيتزا أحسن.",
        en: "We take care of our people and give them the best to work with — that's what makes a better pizza.",
      },
      {
        ar: "بنستثمر في الجودة أكتر من المعتاد في السوق عشان الطعم والخدمة يفضلوا ثابتين في كل طلب.",
        en: "We invest in quality beyond the industry norm so taste and service stay consistent on every order.",
      },
    ],
  },

  branches: {
    title: { ar: "الفروع", en: "Branches" },
    subtitle: { ar: "بابا جونز قريب منك في محافظات كتير", en: "Papa John's is near you across Egypt" },
    count: { ar: "{n} منطقة في مصر — اختار منطقتك", en: "{n} areas across Egypt — pick yours" },
    openMaps: { ar: "افتح في الخرائط", en: "Open in Maps" },
    call: { ar: "اتصل {n}", en: "Call {n}" },
    noBranches: { ar: "اتصل بالخط الساخن {n} لأقرب فرع", en: "Call our hotline {n} for your nearest branch" },
    branchesIn: { ar: "فروع {area}", en: "Branches in {area}" },
    mapLabel: { ar: "خريطة مناطق بابا جونز في مصر", en: "Map of Papa John's areas in Egypt" },
  },

  builder: {
    startOrder: { ar: "ابدأ طلبك", en: "Start your order" },
    makeItYours: { ar: "اعملها على ذوقك", en: "Make it yours" },
    ingredients: { ar: "المكونات", en: "Ingredients" },
    dragHint: { ar: "اسحب المكوّن على العجينة أو اضغط عليه", en: "Drag an ingredient onto the dough, or tap it" },
    tapHint: { ar: "اضغط على المكوّن عشان تضيفه", en: "Tap an ingredient to add it" },
    presets: { ar: "وصفات جاهزة", en: "Ready recipes" },
    yourPizza: { ar: "بيتزاك", en: "Your pizza" },
    base: { ar: "الأساس", en: "Base" },
    size: { ar: "المقاس", en: "Size" },
    crust: { ar: "العجينة", en: "Crust" },
    free: { ar: "مجاني", en: "Free" },
    total: { ar: "الإجمالي", en: "Total" },
    details: { ar: "تفاصيل الطلب", en: "Order details" },
    placeOrder: { ar: "اطلب دلوقتي", en: "Place order" },
    needSauce: { ar: "ابدأ بالصوص الأول", en: "Start with a sauce" },
    baking: { ar: "في الفرن…", en: "Baking…" },
    onItsWay: { ar: "في الطريق", en: "On its way" },
    orderNumber: { ar: "رقم الطلب", en: "Order no." },
    arriving: { ar: "هتوصل خلال 30–45 دقيقة", en: "Arriving in 30–45 min" },
    orderAgain: { ar: "اطلب تاني", en: "Order again" },
    remove: { ar: "شيل", en: "Remove" },
    startOver: { ar: "ابدأ من جديد", en: "Start over" },
    presetBusy: { ar: "لحظة… الوصفة بتتحط", en: "One sec… adding the recipe" },
    // الطلب على الموقع تجريبي — الطلب الحقيقي بالتليفون أو واتساب (REVIEW J1)
    demoOrder: { ar: "طلب تجريبي —", en: "Demo order —" },
    demoBadge: { ar: "طلب تجريبي", en: "Demo order" }, // شريط الموبايل المقفول (REVIEW J1)
    realOrderTitle: { ar: "عشان تطلبها فعلًا", en: "To actually order it" },
    callToOrder: { ar: "اتصل {n}", en: "Call {n}" },
    whatsappOrder: { ar: "ابعت الطلب واتساب", en: "Send the order on WhatsApp" },
    waMessage: {
      intro: { ar: "عايز أطلب البيتزا دي من موقع بابا جونز:", en: "I'd like to order this pizza from the Papa John's site:" },
      pizza: { ar: "البيتزا", en: "Pizza" },
      size: { ar: "المقاس", en: "Size" },
      crust: { ar: "العجينة", en: "Crust" },
      toppings: { ar: "المكونات", en: "Toppings" },
      total: { ar: "الإجمالي", en: "Total" },
    },
    orderType: { ar: "الطلب", en: "Order" },
    date: { ar: "التاريخ", en: "Date" },
    stampBaking: { ar: "في الفرن", en: "In the oven" },
    // "قطّعها بنفسك"
    stampReady: { ar: "جاهزة — قطّعها", en: "Ready — slice it" },
    sliceHint: { ar: "اسحب عرض البيتزا عشان تقطّعها", en: "Drag across the pizza to slice it" },
    cut: { ar: "اقطع", en: "Cut" },
    boxIt: { ar: "عبّيها في العلبة", en: "Box it" },
    skip: { ar: "تخطي", en: "Skip" },
    slices: { ar: "{n} شرايح", en: "{n} slices" },
    slicesTwo: { ar: "شريحتين", en: "2 slices" }, // قطع واحد
    scrollHint: { ar: "انزل للعروض", en: "Scroll to offers" },
    timerLeft: { ar: "الوقت الباقي", en: "Time left" },
    presetsPrev: { ar: "الوصفات اللي قبل", en: "Previous recipes" },
    presetsNext: { ar: "وصفات تانية", en: "More recipes" },
    pizzaLabel: { ar: "البيتزا — اضغط على مكوّن عشان تشيله", en: "Your pizza — click an ingredient to remove it" },
    // الاسم المقروء برّه البناء (مفيش حاجة تتشال) + البيتزا المتقطعة (REVIEW-2 G-24/G-25)
    pizzaLabelStatic: { ar: "البيتزا", en: "Your pizza" },
    slicedLabel: { ar: "البيتزا متقطعة {n} شرايح", en: "Your pizza, cut into {n} slices" },
  },

  // "ابعت بيتزاك" + عرض البيتزا المتشاركة
  share: {
    nameOptional: { ar: "سمّي بيتزاك (اختياري)", en: "Name your pizza (optional)" },
    namePlaceholder: { ar: "مثلًا: بيتزا الجمعة", en: "e.g. Friday pizza" },
    boxName: { ar: "بيتزا {name}", en: "{name}'s pizza" },
    sendFriend: { ar: "ابعت بيتزاك لصاحبك", en: "Send it to a friend" },
    copyLink: { ar: "انسخ اللينك", en: "Copy link" },
    copied: { ar: "اتنسخ ✓", en: "Copied ✓" },
    defaultName: { ar: "بيتزا", en: "A pizza" },
    message: {
      ar: "{name} من بابا جونز 🍕 اتفرج عليها وهي بتتعمل: {url}",
      en: "{name} from Papa John's 🍕 watch it being made: {url}",
    },
    sentFrom: { ar: "{name} بعتلك بيتزا", en: "{name} sent you a pizza" },
    // الاسم اسم بيتزا ("بيتزا الجمعة" / "Pizza night") مش اسم شخص → "حد بعتلك {الاسم}" (REVIEW-2 #3)
    sentPizza: { ar: "حد بعتلك {name}", en: "Someone sent you {name}" },
    sentAnon: { ar: "حد بعتلك بيتزا", en: "Someone sent you a pizza" },
    watch: { ar: "شوفها بتتعمل", en: "Watch it being made" },
    makeYours: { ar: "اعمل بيتزاك إنت", en: "Make your own" },
    skip: { ar: "تخطي", en: "Skip" },
    replaying: { ar: "بتتعمل دلوقتي…", en: "Being made…" },
    broken: { ar: "اللينك مش مظبوط", en: "This link looks broken" },
  },

  // رحلة التوصيل بعد ما العلبة تتقفل (DeliveryJourney)
  journey: {
    label: { ar: "رحلة التوصيل", en: "Delivery journey" },
    hint: { ar: "اتفرج على التوصيل", en: "Watch the delivery" },
    skip: { ar: "تخطي التوصيل", en: "Skip the delivery" },
    oven: { ar: "الفرن", en: "Oven" },
    nile: { ar: "النيل", en: "The Nile" },
    home: { ar: "عندك", en: "Your place" },
    // من غير إيموجي في المطبخ — الاحتفال = شخابيط طباشير (DeliveryJourney)
    delivered: { ar: "وصلت!", en: "Delivered!" },
  },

  // الإضاءة حسب وقت اليوم (زرار في السبورة)
  daylight: {
    try: { ar: "جرّب الإضاءة", en: "Try the lighting" },
    auto: { ar: "تلقائي", en: "Auto" },
    morning: { ar: "الصبح", en: "Morning" },
    day: { ar: "الضهر", en: "Day" },
    evening: { ar: "المغرب", en: "Evening" },
    night: { ar: "بالليل", en: "Night" },
  },

  footer: {
    credit: { ar: "فكرة وتنفيذ: نور الشهاوي", en: "Concept & build: Nour Elshahawy" },
    creditMessage: {
      ar: "شفت موقع بابا جونز اللي عملته وعايز أتكلم معاك",
      en: "I saw the Papa John's site you built and I'd like to talk",
    },
    follow: { ar: "تابعنا", en: "Follow us" },
    sections: { ar: "الأقسام", en: "Sections" },
  },

  common: {
    egp: { ar: "ج.م", en: "EGP" },
    close: { ar: "اقفل", en: "Close" },
    prev: { ar: "السابق", en: "Previous" },
    next: { ar: "التالي", en: "Next" },
    rights: { ar: "© 2026 بابا جونز مصر. جميع الحقوق محفوظة.", en: "© 2026 Papa John's Egypt. All rights reserved." },
    // ErrorBoundary حوالين المشهد (REVIEW-2 #2)
    crashed: { ar: "حصلت مشكلة — اعمل بيتزاك من جديد", en: "Something went wrong — build your pizza again" },
    crashRetry: { ar: "ابدأ من جديد", en: "Start again" },
  },
};
