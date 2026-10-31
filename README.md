# Papa John's Egypt — Rebrand (Build-Your-Pizza)

موقع صفحة واحدة: **ترابيزة مطبخ من فوق** تعمل عليها البيتزا بنفسك، تخبزها، تقطّعها، تبعتها لصاحبك، وتتفرج عليها رايحة لحد البيت.
React 19 + Vite 8 + Framer Motion. عربي RTL افتراضي + إنجليزي (`?lang=en` أو زرار اللغة).

- **الموقع:** https://papajohns-rebrand.vercel.app
- **الحالة:** [REVIEW.md](REVIEW.md) و[REVIEW-2.md](REVIEW-2.md) (جداول حالة) · اللي لسه مفتوح: [BACKLOG.md](BACKLOG.md)

## التشغيل

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # dist/
npm run preview        # يجرّب الـbuild (http://localhost:4173)
npx oxlint src         # lint
npm run test:pricing   # 66 assertion: الأسعار، حالة الطلب، لينكات المشاركة، قفل العرض
npm run images         # يبني صور public/ من assets-src/ (sharp) — شوف "الصور"
```

### متغيرات البيئة
| المتغير | الملف | بيستخدم في |
|---|---|---|
| `VITE_SITE_URL` | `.env` (متسجّل في git) | canonical، og:image، sitemap، ولينك "ابعت بيتزاك". حالياً `https://papajohns-rebrand.vercel.app` — غيّره لو الدومين اتغير (ويفضل يتحط كمان في Vercel → Settings → Environment Variables). |

## المميزات

| الميزة | فين | باختصار |
|---|---|---|
| **الـbuilder** | `Scene`, `ToppingsPanel`, `PresetsBar`, `OrderCard`, `hooks/usePizzaOrder.js` | سحب/ضغطة للمكونات، "وصفات جاهزة"، المقاس بيكبّر البيتزا، الإيصال بأسعار حقيقية (`computeTotals`). |
| **إيد الشيف** | `ChefHand` | كل مكوّن بيدخل طابور والإيد بتحطه: مغرفة للصوص، رشّة للجبنة، مسكة بقطعة للباقي. reduced-motion = من غير إيد. |
| **الفرن** | `Peel`, `BakingTimer` | المضرب ياخدها للفرن، تايمر المطبخ، وترجع مستوية. الاتجاه بيتجمّد من لحظة الطلب. |
| **قطّعها بنفسك** | `SliceLayer`, `SlicedPizza`, `lib/slices.js`, `lib/rasterizePizza.js` | سحبة عرض البيتزا = قطع (لحد 4 = 8 شرايح)، أو زرار "اقطع"؛ "عبّيها في العلبة" (في الإيصال + زرار كرافت تحت البيتزا). |
| **العلبة** | `PizzaBox` | الشرايح بتقع في العلبة، الغطا بيتقفل، وستيكر "في الطريق" + اسم البيتزا (مقاسهم من الغطا، cqi). |
| **ابعت بيتزاك + العرض** | `lib/share.js`, Scene | "سمّي بيتزاك (اختياري)"، واتساب / نسخ اللينك؛ اللي يفتح اللينك يتفرج عليها بتتعمل (~10 ثواني) أو "تخطي". |
| **رحلة التوصيل** | `DeliveryJourney` | بعد العلبة: scroll لتحت = العلبة على موتوسيكل طباشير من الفرن، فوق كوبري النيل، لحد بيت عليه منطقتك — "وصلت!". |
| **الإضاءة حسب الوقت** | `useDaylight`, `Daylight` | صبح / ضهر / مغرب / بالليل من ساعة الجهاز؛ "جرّب الإضاءة" في السبورة بيلف عليهم للعرض. |
| **باقي الصفحة** | `Offers`, `MenuSection`, `Quality`, `Branches`, `Footer` | تلاجة العروض (Lightbox)، المنيو، الجودة، "خريطة الفوطة" بالفروع، والسبورة. |

## مصادر البيانات

| البيانات | الملف | المصدر | التاريخ |
|---|---|---|---|
| البيتزا، الـtiers والأسعار | `src/data/pizzas.js`, `priceTiers.js` | https://papajohnsegypt.com/pizzas.php | 30 أكتوبر 2026 |
| العجينة | `src/data/crusts.js` | https://papajohnsegypt.com | 30 أكتوبر 2026 |
| المنيو (غير البيتزا) | `src/data/menu.js` (+ `remote` = لينك الصورة الأصلي) | https://papajohnsegypt.com | 31 أكتوبر 2026 |
| العروض | `src/data/offers.js` + `public/offers/` | بوسترات الحملات من الموقع الرسمي (الأسعار مكتوبة على البوستر) | 30 أكتوبر 2026 |
| الفروع | `src/data/branches.js` | عناوين الفروع المنشورة على https://papajohnsegypt.com (عربي بس، زي ما هي) | 30 أكتوبر 2026 |
| التواصل | `src/data/contact.js` | الخط الساخن 19277؛ https://www.facebook.com/PapaJohnsEgypt ، https://www.instagram.com/papajohnsegypt — **لسه محتاجين تأكيد العميل** ([BACKLOG](BACKLOG.md)) | — |

> الطلب على الموقع **تجريبي**: الإيصال بيقول "طلب تجريبي"، والطلب الحقيقي بـ"اتصل 19277" أو "ابعت الطلب واتساب" برسالة جاهزة بالتفاصيل.

## الصور
- **الأصول** (PNG/JPG بالدقة الكاملة) في `assets-src/` — **برّه git** (`.gitignore`) وبرّه الـbuild.
  **⚠️ اعمل لها backup** (Drive/S3) — من غيرها مش هتقدر تعيد توليد صور `public/` بمقاسات تانية.
- **الموقع** بيستخدم `public/` اللي بيطلّعه `npm run images` (`scripts/optimize-images.mjs`، sharp devDependency):

| المكان | النسخ | بيستخدم في |
|---|---|---|
| `pizza/*`, `box/*`, `toppings/*-layer` | WebP 1200 + 600 | العجينة، الصوص/الجبنة، العلبة — `srcset` |
| `toppings/*-piece`, `toppings/*-chip` | WebP 256 | القطع على البيتزا، أطباق البانل |
| `bg/*` | JPG q80 1920 + 1280 | خلفية الرخامة |
| `menu/**`, `offers/*` | WebP 800 (q72) | كروت المنيو، بوسترات العروض |
| `hand/*` | WebP 900 + `anchors.json` | إيد الشيف (sauce / cheese / pinch) |
| `ui/timer`, `Logo/*`, `presets/<id>.webp` | WebP 400 / 420 / 96 | التايمر، اللوجو، thumbnails الوصفات (`lib/piecePositions.js`) |

وكمان: favicons + `site.webmanifest`، `og/og-image.jpg` (1200×630)، `robots.txt`، `sitemap.xml`.
`scripts/fetch-menu-images.mjs` بينزل صور المنيو الأصلية من الموقع الرسمي لـ`assets-src/menu/` (`node scripts/fetch-menu-images.mjs`).

**إضافة مكوّن:** صور في `assets-src/toppings/<id>-{layer,piece,chip}.png` → `npm run images` → سطر في `src/data/toppings.js` **في آخر القايمة**
(ترتيب `pizzas.js` / `crusts.js` / `toppings.js` جزء من فورمات لينك المشاركة — تغيير الترتيب = `v2`).

## Demo script (أقل من 3 دقايق — نبدأ بالمغرب)
1. قبل ما العميل يدخل: افتح الموقع على 1366×768 أو أكبر، `End`، واضغط "جرّب الإضاءة" في السبورة لحد **المغرب**، وبعدين `Home` (من 5 لـ9 بالليل "تلقائي" بيبقى مغرب لوحده).
2. الـhero: "البراند كله على ترابيزة واحدة" → **ابدأ طلبك**.
3. **إيد الشيف:** اضغط صوص، موتزاريلا، بيبروني — الإيد بتحط كل واحد. اسحب مشروم على العجينة.
4. **وصفة:** اختار من **وصفات جاهزة** (الإيد بتسرّع). غيّر المقاس لـ**كبير** — السعر بيعدّ.
5. **اطلب دلوقتي:** المضرب للفرن، التايمر.
6. **قطّعها:** اسحب مرتين عرض البيتزا (السكينة والفتافيت). اكتب اسم زي **نور** في "سمّي بيتزاك (اختياري)" → **عبّيها في العلبة**: الغطا بيتقفل بـ"في الطريق" و"بيتزا نور".
7. **ابعت بيتزاك:** **انسخ اللينك** → افتحه في تاب جديد → **شوفها بتتعمل** (~10 ثواني).
8. **التوصيل:** في التاب الأول، scroll لتحت: العلبة ماشية على الطريق، الفرن، النيل، البيت — **وصلت!** (لو اخترت منطقة على الفوطة قبلها، اسمها مكتوب على البيت).
9. **باقي الصفحة:** خطوة عجلة لكل قسم: العروض (بوستر → Lightbox)، المنيو، الجودة، الفروع (منطقة → تذكرة فيها "اتصل 19277").
10. **اللغة والإضاءة:** **EN** في الهيدر (الصفحة كلها بتتقلب)، وفي السبورة **بالليل** (اللمبة) — نخلص على السبورة.

**أسئلة متوقعة:** مصادر البيانات (الجدول فوق)، ربط الطلب بـbackend حقيقي (الـreducer بيطلّع طلب جاهز: بيتزا/مقاس/عجينة/مكونات/إجمالي → API الطلبات/POS + دفع Paymob/Fawry + توجيه للفرع بالمنطقة؛ تقدير 3–5 أسابيع)،
وتكلفة الصيانة (استضافة static على Vercel مجانًا/~20$ شهريًا؛ البيانات ملفات JS — CMS زي Sanity لو التسويق هيعدّل بنفسه، ~أسبوع إعداد).

## الصفحة والتقنية

### الأقسام (`StackPage` + `lib/pager.js` + `hooks/useSectionPager.js`)
| الصفحة | الـid | ملاحظات |
|---|---|---|
| المشهد (Scene) + رحلة التوصيل | `#builder` | الـhero + الرحلة (بعد الطلب) = صفحة واحدة طويلة بتعمل scroll عادي |
| العروض | `#offers` | باب تلاجة والبوسترات بمغناطيس؛ الضغط → Lightbox. موبايل: صف بيتسحب |
| المنيو | `#menu` | تذاكر الطلب (التابات) + أطباق؛ صفين أفقي |
| الجودة | `#quality` | 3 سطور "مكتوبة بالصباع" في رقعة دقيق + دودل 1984 |
| الفروع + الفوتر | `#branches` | "خريطة الفوطة" + تذكرة الفروع؛ الفوتر = سبورة طباشير |

- ديسكتوب (ماوس): خطوة عجلة أو ↑ ↓ PgUp PgDn Space Home End = صفحة (750ms، من غير scroll-snap)؛ جوه صفحة أطول من الشاشة scroll عادي. اللمس: scroll عادي.
- العنوان: لينك قسم = `pushState(#id)`؛ الـscroll = `replaceState`. الدخول "الفيزيائي" للأقسام `lib/drop.js` (`IN_VIEW`: أي بكسل 12% جوه الشاشة).

### مراحل الطلب (`hooks/usePizzaOrder.js`)
`idle → building → baking → slicing → done → (RESET) building`
- الأسعار derived (`computeTotals`): من غير صوص مفيش سعر؛ الأساس = tier × عجينة × مقاس؛ مكونات الأساس + الصوص والموزاريلا مجانًا؛ 3 تشيز 2X بتوبينجين مجانًا؛ غير كده 25 ج.م للمكوّن؛ مكونات = بيتزا حقيقية → الأساس بيتحول لها.
- المقاس والعجينة بيتغيروا في البناء بس. `generation` بيزيد مع كل تفضية.
- **العرض (`replaying`):** أي action من المستخدم بيتتجاهل في الـreducer؛ خطوات العرض بتيجي بـ`auto`.

### لينك المشاركة (`lib/share.js`)
```
{VITE_SITE_URL}/?p=v1.<pizzaIdx>.<size s|m|l>.<crustIdx>.<toppingIdx-…>.<cutAngle-…>.<name>
```
- الأجزاء الفاضية في الآخر مابتتكتبش (واتساب بيشيل "." في الآخر)؛ الفك بيتحمّل "."/"/" زيادة وencode مرتين؛ الأرقام المجهولة بتتشال؛ 12 مكوّن / 4 قطعات بالكتير.
- الاسم: 24 حرف (code points — الإيموجي مابيتقسمش)، من غير `<>`/حروف تحكم. اسم بيبدأ بـ"بيتزا"/"pizza" = اسم بيتزا (بيتكتب زي ما هو)، غير كده اسم شخص ("{الاسم} بعتلك بيتزا").
- `?p=` مش مظبوط → toast "اللينك مش مظبوط". الـOG ثابت.

### رحلة التوصيل (`DeliveryJourney`)
- 170dvh تحت المشهد (150 موبايل)، التقدم = scroll من أول الصفحة + spring (90/20)؛ reduced-motion من غير spring.
- الطريق والمعالم طباشير أبيض 3px فوق حافة غامقة 7px (≥ 3:1 على الرخامة)؛ المقاس مع الشاشة (`k`)؛ "وصلت!" فوق السقف + شخابيط طباشير (مفيش إيموجي في المطبخ).
- الإيصال بيختفي أول ما العلبة تتحرك ويرجع مع "اطلب تاني". اتجاه الطريق = اتجاه المشهد المتجمّد.

### الإضاءة (`useDaylight` + `Daylight`)
`morning` 6–11 / `day` 11–17 / `evening` 17–21 / `night` 21–6 على `<html data-daylight>`؛ الطبقات والألوان في `--daylight-*`؛ الاختيار اليدوي في `sessionStorage`. التباين AA متحسب لكل وضع.

### الأداء
- **العجينة (LCP) في `index.html`** كنسخة ثابتة من المشهد (نفس الكلاسات، من غير كلام) — بتترسم قبل الـJS؛ `main.jsx` بيستنى لحد ما المتصفح يسجّلها LCP (≤ 1.2 ثانية) وبعدين React بيستبدلها في نفس المكان. الخطوط مابتوقفش الرسم.
- **أول تحميل** 119 KB gzip JS: framer-motion بـ`LazyMotion` + `m.*` (`domMax` async)، والإيصال/الإيد/التقطيع/الرحلة/الـLightbox/الخريطة chunks لوحدها مع prefetch (`lib/lazyChunks.js`). `lib/share.js` لازم يفضل في أول تحميل.
- Lighthouse (vite preview): ديسكتوب 100/100/100/100 (LCP 0.6s)، موبايل 90+/97/100/100 (LCP ≈ 2.6s).

### Accessibility
فوكس أخضر 3px (`:focus-visible`)؛ `useFocusTrap` (Lightbox، تذكرة الفروع، منيو الموبايل)؛ بعد تغيير المرحلة الفوكس بيروح للخطوة الجاية لو كان وقع؛ أهداف اللمس ≥ 44px على الموبايل؛ `ErrorBoundary` حوالين المشهد.

## التنظيم
```
index.html                  الـmeta + نسخة العجينة الثابتة (LCP)
src/
  main.jsx                  بيستنى LCP العجينة وبعدين React
  App.jsx                   LangProvider + LazyMotion + MotionConfig + Daylight/SelectedArea contexts + useSectionPager
  routes.js                 sectionLinks + menuCategories
  lib/      pager share slices rasterizePizza piecePositions drop img whatsappOrder lazyChunks motionFeatures
  hooks/    usePizzaOrder useSectionPager useHorizontalScroller useFocusTrap useMediaQuery useDaylight useSelectedArea
  data/     pizzas crusts priceTiers toppings menu offers branches contact
  i18n/     strings.js (كل النصوص) + LangContext
  styles/   tokens.css (ألوان/خطوط/مسافات/كيرسر/فوكس/إضاءة) + base.css
  components/<Name>/<Name>.jsx + <Name>.css
    Header LangToggle Scene Pizza ToppingsPanel ToppingChip PresetsBar OrderCard AnimatedNumber BakingTimer
    Peel PizzaBox FlourDust CursorFollower SlicedPizza SliceLayer CutterIcon ChefHand DeliveryJourney Daylight ErrorBoundary
    StackPage SectionHeading ScrollArrows Lightbox Offers MenuSection Quality Branches BranchesMap BranchTicket Footer
scripts/
  optimize-images.mjs       assets-src/ → public/
  fetch-menu-images.mjs     صور المنيو الأصلية → assets-src/menu/
  pricing-assertions.mjs    npm run test:pricing
```

### قواعد
- كل component في فولدر باسمه (JSX + CSS جنب بعض)، CSS عادي، كلاسات BEM بادئتها اسم الـcomponent.
- الألوان والخطوط والمسافات من `tokens.css` بس (الاستثناء: ألوان data-URI الكيرسر والطباشير جوه `tokens.css` نفسه).
- كل النصوص من `strings.js` عن طريق `t()` (الاستثناء: نسخة العجينة الثابتة في `index.html` — كلام مخفي بنفس النص).
- خصائص CSS منطقية. **الفيزيائية المقصودة:** الخريطة وتذكرتها (`BranchesMap.css`)، التايمر، `CursorFollower`، طبقة القطع
  (`SliceLayer` — إحداثيات الشاشة)، إحداثيات `ChefHand` و`DeliveryJourney` (بكسل)، `transform-origin` بتاع شريط العرض (`:dir()`)، وفيد `useHorizontalScroller`.
- الحركة على `transform`/`opacity` بس، و`prefers-reduced-motion` محترم. **استثناءات مقصودة:** رسم طريق التوصيل (`stroke-dashoffset`)، خط القطع (`pathLength`)،
  مسح "الجودة" (`clip-path`)، وتغيير ألوان الـhover (transitions على color/background/border).
- مفيش dependencies جديدة في الـbundle (react، react-dom، framer-motion بس)؛ `sharp` devDependency للسكريبتات.
