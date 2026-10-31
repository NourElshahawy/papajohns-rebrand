# Papa John's Egypt — Rebrand (Build-Your-Pizza)

React 19 + Vite 8 + Framer Motion. صفحة واحدة. عربي RTL افتراضي + إنجليزي (`?lang=en` أو زرار اللغة).

```bash
npm install
npm run dev            # http://localhost:5173
npm run build
npx oxlint src
npm run images         # يبني صور public/ من assets-src/ (sharp)
npm run test:pricing   # assertions الأسعار وحالة الطلب
```

## الصفحة
صفحة واحدة = **ترابيزة مطبخ واحدة من فوق**. الرخامة ثابتة ورا الصفحة كلها، وكل قسم (`StackPage`) مساحة شفافة
بارتفاع الشاشة عليها "حاجات" محطوطة — مفيش كروت بيضا. العناوين تاجات كرافت بخيط أحمر (`SectionHeading`)، والدخول
فيزيائي (الحاجة بتقع وتستقر — `lib/drop.js`). خط اليد `--font-hand` (Aref Ruqaa / Caveat). الهيدر ثابت وبياخد خلفية
كريمي بعد أول scroll.

| الصفحة | الـid | ملاحظات |
|---|---|---|
| المشهد (Scene) | `#builder` | الـbuilder كله (المراحل تحت) |
| العروض | `#offers` | باب تلاجة (`bg/fridge`) والبوسترات بولارويد بمغناطيس؛ الضغط → Lightbox. موبايل: صف بيتسحب |
| المنيو | `#menu` | تذاكر طلب متشبّكة (التابات) + أطباق سيراميك CSS وتاج كرافت بالسعر؛ صفين بيتسحبوا أفقي |
| الجودة | `#quality` | 3 سطور "مكتوبة بالصباع" في رقعة دقيق (clip-path wipe) + دودل 1984 |
| الفروع + الفوتر | `#branches` | "خريطة الفوطة" + فوطة صغيرة بالمناطق + تذكرة الفروع؛ الفوتر = سبورة طباشير جوه آخر صفحة |

### التنقل بين الأقسام (`lib/pager.js` + `hooks/useSectionPager.js`)
- **من غير CSS scroll-snap.** كل `[data-page]` محطة؛ الأنيميشن بإيدينا (rAF، ease-in-out-cubic، 750ms).
- ديسكتوب (`min-width: 960px` + ماوس): خطوة عجلة (|Σ deltaY| > 40) أو ↑ ↓ PgUp PgDn Space Home End = صفحة.
  مابيتدخلش وقت السحب، ولا فوق حاجة لسه بتعمل scroll (قائمة الإيصال)، ولا وهو فيه dialog مفتوح، ولا جوه صفحة أطول من الشاشة.
- اللمس: scroll عادي. reduced-motion: نطّ من غير أنيميشن.
- **العنوان:** لينك قسم = `pushState(#id)` (back/forward بيتنقلوا بين الأقسام)، الـscroll = `replaceState` للقسم الظاهر،
  وفتح الصفحة على `#menu` بيوصل لأول القسم بالظبط.

### مراحل الـbuilder (`hooks/usePizzaOrder.js`)
`idle → building → baking → slicing → done → (RESET) building`
- **building**: بانل المكونات (سحب بالماوس / ضغطة)، الإيصال، شريط "وصفات جاهزة". المقاس بيكبّر/يصغّر البيتزا (0.82 / 1 / 1.16).
  الوصفة بتنزل مكوّن مكوّن (`presetPending` + `PRESET_STEP`)؛ طول ما هي بتنزل الطلب والمقاس والعجينة متقفلين،
  وضغطة "اطلب" بتخلّصها على طول (`PRESET_FINISH`).
- **baking**: المضرب ياخد البيتزا للفرن → تايمر المطبخ → ترجع مستوية. اتجاه الحركة واتجاه المشهد بيتجمّدوا من لحظة الطلب
  لحد "اطلب تاني" (تغيير اللغة وسط الخَبز مايقلبش الحركة).
- **إيد الشيف** (`ChefHand`): كل مكوّن بيتضاف (ضغطة/سحب/كيبورد/وصفة) بيدخل طابور، والإيد بتحطه بنفسها واحد ورا
  التاني: مغرفة للصوص (بتميل والصوص يتفرد)، رشّة للجبنة (3 هزّات)، ومسكة بقطعة للباقي (`public/hand/anchors.json`)
  على أول مكان للقطعة وبعدين الباقي ينزل. الشكل بيظهر لحظة ما الإيد تسيب (`placed` / `handled` في الـreducer).
  طابور متراكم (وصفة) = حركة سريعة ~400ms. الشيل والتفضية فوريين من غير إيد. reduced-motion = من غير إيد.
  الصور الكُم بتاعها على اليمين؛ في الإنجليزي بتتعكس.
- **slicing** ("قطّعها بنفسك"): البيتزا بتترسم مرة واحدة على canvas (`lib/rasterizePizza.js`، 2× المقاس، WebP)
  و`SlicedPizza` = f(snapshot, cuts): كل شريحة نفس الصورة جوه clip-path. سحبة عرض البيتزا (ماوس/لمس) = قطع
  (`SliceLayer`): لازم تعدّي في الدايرة وطولها ≥ 60% من القطر، والقطع الأقرب من 20° لقطع موجود مابيتحسبش.
  4 قطع بحد أقصى (8 شرايح). زرار "اقطع" بيقطع 0° ثم 90° ثم 45° ثم 135°. "عبّيها في العلبة" / "تخطي" → done.
  الهندسة كلها في `lib/slices.js` (دوال صافية — جاهزة لإعادة بيتزا متشاركة).
- **done**: العلبة + "في الطريق" (الشرايح بتقع في العلبة واحدة ورا التانية قبل ما الغطا يتقفل). **الطلب على الموقع تجريبي**: الإيصال بيقول "طلب تجريبي —"، وفيه "عشان تطلبها فعلًا":
  اتصل 19277 أو "ابعت الطلب واتساب" برسالة جاهزة (البيتزا، المقاس، العجينة، المكونات، الإجمالي، لينك الصفحة).
- **الأسعار** (`computeTotals`، كلها derived):
  - من غير صوص: مفيش أي سعر (لا أساس ولا إضافات) والطلب مقفول.
  - الأساس = سعر البيتزا (tier × عجينة × مقاس من `priceTiers.js`). مكوناتها داخلة في سعرها؛ الصوص والموزاريلا مجانًا دايمًا.
  - 3 تشيز 2X (الأساس الافتراضي) بتيجي بتوبينجين مجانًا؛ غير كده 25 ج.م لكل مكوّن برّه مكونات الأساس.
  - لو المكونات بقت بالظبط بيتزا حقيقية الأساس بيتحول لها (مارجريتا + بيبروني = بيبروني 251).
- `generation` بيزيد مع كل تفضية (ابدأ من جديد / وصفة / اطلب تاني)؛ الطبقات والبنود ليها key بيه.

### Accessibility
- حلقة فوكس خضرا 3px على كل عنصر تفاعلي (`:focus-visible` في `base.css`، اللون `--focus-ring`).
- `hooks/useFocusTrap.js`: الـLightbox وتذكرة الفروع ومنيو الموبايل — Tab بيلف جوّاه، Esc بيقفل، الفوكس بيرجع للي فتحه.
  الـLightbox وشيت الفروع على الموبايل بيقفلوا الـscroll (`html[data-scroll-locked]`).
- الكيرسر (ماوس بس، جوه المشهد): جوانتي الشيف `--cursor-point` / `--cursor-open`، و"grab" وقت السحب = `CursorFollower`.

## Sharing — "ابعت بيتزاك"
بعد التقطيع تقدر تسمّي البيتزا (24 حرف، بيظهر في الإيصال وكستيكر "بيتزا {الاسم}" على غطا العلبة)، وفي الإيصال
"ابعت بيتزاك لصاحبك" (wa.me، أو `navigator.share` على الموبايل) و"انسخ اللينك". اللينك:

```
{VITE_SITE_URL}/?p=v1.<pizzaIdx>.<size s|m|l>.<crustIdx>.<toppingIdx-…>.<cutAngle-…>.<name>
مثال: /?p=v1.13.m.0.0-5-9-19-21.0-90-45.%D9%86%D9%88%D8%B1
```

- الأرقام = ترتيب العناصر في `pizzas.js` / `crusts.js` / `toppings.js` — **ترتيب الملفات دي جزء من الفورمات**: أي
  إضافة تبقى في الآخر، وأي تغيير في الترتيب = `v2`. الزوايا أعداد صحيحة، الاسم `encodeURIComponent`، وأي جزء ممكن يبقى فاضي.
- **مفيش "." في آخر اللينك**: الأجزاء الفاضية في الآخر مابتتكتبش (بيتزا من غير اسم بتخلص بالقطعات) — واتساب/تليجرام
  بيشيلوا أي علامة في آخر اللينك. وفي الرسالة اللينك آخر حاجة. الفك بيعتبر الناقص فاضي، بيتحمّل "."/"/" زيادة واللينك
  المتعمله encode مرتين، ولو `?p=` مش بيتفك بيظهر toast "اللينك مش مظبوط".
- فك اللينك (`lib/share.js` → `decodePizza`) حذر: الأرقام المجهولة بتتشال، 12 مكوّن و4 قطعات بالكتير، الاسم من غير
  `<>` وحروف تحكم، وأي شكل غلط → `null` (اللينك بيتجاهل).
- لما الموقع يفتح بـ`?p=`: الـparam بيتشال من العنوان (`replaceState`، `?lang=` بيفضل) وتظهر كارت كرافت
  "{الاسم} بعتلك بيتزا 🍕" — **شوفها بتتعمل** بيعيد البيتزا بنفس الماكينة (العجينة، الوصفة بإيد الشيف، الفرن بتايمر
  ثانية، القطّاعة على كل قطع، العلبة) والتحكم متقفل مع شريط تقدم و"تخطي" (على طول للعلبة المقفولة)؛
  **اعمل بيتزاك إنت** بيرجع للبداية العادية. العرض كله ~11 ثانية، واتجاهه ثابت لو اللغة اتغيرت في النص.
- الـOG ثابت (صورة الموقع العامة) — اللينك مش بيولّد صورة لكل بيتزا.

## رحلة التوصيل (`DeliveryJourney`)
بعد ما العلبة تتقفل (phase `done` بس، وبعد عرض بيتزا متشاركة كمان) بيظهر تحت المشهد قسم 170dvh (150 على الموبايل):
طريق طباشير متقطع (3px، 10/8، برعشة إيد) على الرخامة من مكان العلبة لحد بيت، بمنحنيين، والفرن في الأول وكوبري على
"النيل" في النص. البيت مكتوب عليه المنطقة اللي اتختارت على الفوطة (`useSelectedArea`) أو "عندك".
- **الـpager**: آخر صفحة المشهد = أول العروض (`lib/pager` → `pageBottoms`)، فالـhero + الرحلة صفحة واحدة بتعمل scroll عادي؛
  بعد آخرها خطوة العجلة بتقلب للعروض، ولفوق من العروض بنرجع لآخر الرحلة (`goToPage(i, { fromBelow })`).
- **التقدم** = `scrollY / (آخر الرحلة − ارتفاع الشاشة)` من أول الصفحة (العلبة بتتحرك من مكانها على طول والكاميرا ماشية معاها)،
  عليه spring (90/20) — reduced-motion من غير spring. مفيش scroll-jacking.
- العلبة المقفولة (`PizzaBox sealed`) على موتوسيكل طباشير (بيظهر من 2% لـ98%، العجل بيلف مع التقدم) بتمشي بـ`getPointAtLength`
  وبتميل مع الطريق؛ الطريق بيترسم قدامها بـ8% (mask بـ`stroke-dashoffset`). المشهد بيخفي علبته أول ما تتحرك (نفس المكان بالظبط).
- عند 98%: العلبة بتقعد قدام باب البيت (نطة صغيرة)، "وصلت! 🎉"، وتاج كرافت فيه "اطلب تاني" + اتصل / واتساب.
  "تخطي التوصيل" لازق فوق طول الرحلة. "اطلب تاني" (هنا أو في الإيصال) بيرجع لأول الصفحة والرحلة بتتشال.
- الطباشير الأبيض على الرخامة الفاتحة: كل خط مرسوم مرتين (ظل غامق 6px تحت + أبيض 3px فوق — `--route-chalk` / `--route-halo`).

## الإضاءة حسب وقت اليوم (`useDaylight` + `Daylight`)
`hooks/useDaylight.js` بيحسب الوضع من ساعة الجهاز كل 10 دقايق — `morning` (6–11) / `day` (11–17) / `evening` (17–21) / `night` (21–6) —
وبيحطه على `<html data-daylight>`. `Daylight` = طبقات ثابتة (opacity 1.2s، الألوان في `--daylight-*`):
- morning: تدرّج بارد من فوق 35% (multiply، فوق الرخامة وتحت المحتوى).
- evening: شمس واطية من ناحية الـstart 28% + الظلال أدفى وأطول 20% بطبقة تانية مايلة (`--shadow-md/lg/object`)، و`--pj-ink-soft` أغمق شوية.
- night: لمبة دافية (screen) فوق الترابيزة + كحلي 22% فوق كل حاجة؛ الورق (`--paper`) دافي والسبورة بتنوّر (`--chalkboard-glow`).
- زرار "جرّب الإضاءة" في السبورة بيلف: تلقائي → الصبح → الضهر → المغرب → بالليل، والاختيار في `sessionStorage` للـsession.
- التباين (WCAG AA ≥ 4.5:1) متحسب لكل وضع: عنوان/وصف الـhero، الإيصال، التذاكر، الزراير، السبورة — أقل قيمة 4.69.

## الأداء (REVIEW-2 #7, #11)
- **العجينة (LCP) في الـHTML:** `index.html` فيه نسخة ثابتة من المشهد في idle (نفس الكلاسات، من غير كلام) بالعجينة،
  فبتترسم قبل الـJS. `main.jsx` بيستنى لحد ما المتصفح يسجّلها LCP (1.2 ثانية بالكتير) وبعدين React بيستبدلها في نفس المكان.
  نسخة الـHTML أعرض 3px من كل ناحية عشان عجينة React مايتحسبش LCP جديد.
- **أول تحميل:** framer-motion عن طريق `LazyMotion` + `m.*` (features بتتحمّل async — `domMax` عشان الـdrag والـlayout).
  الإيصال وإيد الشيف (prefetch وقت الـidle ومع hover على "ابدأ طلبك")، التقطيع (من أول الفرن)، رحلة التوصيل (من أول التقطيع)،
  الـLightbox (hover على بوستر) وخريطة الفروع (idle) — كلهم chunks لوحدهم (`lib/lazyChunks.js`).
- `lib/share.js` لازم يفضل في أول تحميل: `takeIncomingPizza()` بيقرا `?p=` أول ما الموقع يفتح.

## التنظيم
```
src/
  App.jsx                   الصفحة كلها (LangProvider + MotionConfig reducedMotion="user" + useSectionPager)
  routes.js                 sectionLinks (anchors) + menuCategories
  lib/
    pager.js                التنقل بين الصفحات + مزامنة العنوان
    piecePositions.js       أماكن القطع على البيتزا — مشترك مع scripts/optimize-images.mjs
    share.js                "ابعت بيتزاك": encodePizza / decodePizza / shareUrl / takeIncomingPizza
    lazyChunks.js           الـchunks اللي مش في أول رسمة + الـprefetch (REVIEW-2 #11)
    motionFeatures.js       features بتوع framer-motion (domMax) بتتحمّل async مع LazyMotion
    whatsappOrder.js        رسالة واتساب جاهزة بالطلب (الإيصال + تاج "وصلت")
    img.js                  responsive() → src/srcSet/sizes للصور اللي ليها نسختين (600/1200)
  hooks/
    usePizzaOrder.js        reducer الـbuilder + computeTotals()
    useSectionPager.js      العجلة/الكيبورد/الـhash
    useHorizontalScroller.js  الشرايط الأفقية (أسهم + فيد + سحب + كيبورد، RTL)
    useFocusTrap.js
    useDaylight.js          الإضاءة حسب الساعة + DaylightContext (زرار الفوتر)
    useSelectedArea.js      المنطقة اللي اتختارت على الفوطة (البيت في آخر الرحلة)
  data/
    pizzas.js crusts.js priceTiers.js   المنيو والأسعار الحقيقية
    toppings.js             المكونات + الصور (chip / layer / piece) + available
    menu.js                 المنيو غير البيتزا — أصناف وأسعار حقيقية (remote = مصدر الصورة الأصلي)
    offers.js               العروض + البوسترات
    branches.js             المناطق والفروع بالعناوين + mapsUrl
    contact.js              الخط الساخن 19277، واتساب، السوشيال، اللوجو لكل لغة
  i18n/                     strings.js (كل النصوص + meta title/description) + LangContext
  styles/                   tokens.css (الألوان/الخطوط/المسافات/الكيرسر/الفوكس) + base.css
  components/<Name>/<Name>.jsx + <Name>.css
    Header LangToggle Scene Pizza ToppingsPanel ToppingChip PresetsBar OrderCard AnimatedNumber BakingTimer
    SlicedPizza SliceLayer CutterIcon ChefHand DeliveryJourney Daylight ErrorBoundary
    Peel PizzaBox FlourDust CursorFollower StackPage SectionHeading ScrollArrows Lightbox
    Offers MenuSection Quality Branches BranchesMap BranchTicket Footer
scripts/
  optimize-images.mjs       assets-src/ → public/ (WebP/JPG، thumbnails الوصفات، الأيقونات، og-image، robots، sitemap)
  fetch-menu-images.mjs     بينزل صور المنيو الأصلية من الموقع الرسمي لـassets-src/menu/
  pricing-assertions.mjs    npm run test:pricing
```

### قواعد
- كل component في فولدر باسمه، CSS عادي، الكلاسات BEM بادئتها اسم الـcomponent.
- الألوان والمسافات من `tokens.css` بس (الاستثناء: الألوان جوه data-URI الكيرسر، ودي في `tokens.css` نفسه).
- كل النصوص من `strings.js` عن طريق `t()`. خصائص CSS منطقية؛ الفيزيائية المقصودة: الخريطة، التايمر، CursorFollower.
- الحركة على `transform`/`opacity` بس، و`prefers-reduced-motion` محترم.
- الـbundle مافيهوش dependencies جديدة؛ `sharp` devDependency للسكريبتات بس.

## الصور
**الأصول** (PNG/JPG كبيرة) في `assets-src/` — برّه الـbuild ومش في git (`.gitignore`). **الموقع** بيستخدم اللي في
`public/` واللي بيطلّعه `npm run images`:

| المكان | النسخ | بيستخدم في |
|---|---|---|
| `pizza/*`, `box/*`, `toppings/*-layer` | WebP 1200 + 600 (`-1200.webp`, `-600.webp`) | العجينة، طبقات الصوص/الجبنة، العلبة — `srcset` |
| `toppings/*-piece`, `toppings/*-chip` | WebP 256 | القطع على البيتزا، أطباق البانل |
| `bg/*` | JPG q80 1920 + 1280 (`-1920.jpg`, `-1280.jpg`) | خلفية الرخامة (1920 للشاشات الكبيرة/الـ2x) |
| `menu/**`, `offers/*` | WebP 800 (q72) | كروت المنيو، بوسترات العروض |
| `hand/*` | WebP 900 | إيد الشيف (sauce / cheese / pinch) + `anchors.json` (مكان القطعة في المسكة) |
| `ui/timer` | WebP 400 | تايمر المطبخ |
| `Logo/*` | WebP 420 | اللوجو (أبيض على شفاف) — على بادج أحمر |
| `presets/<id>.webp` | 96px | thumbnails الوصفات — بتترسم مرة واحدة بنفس أماكن القطع (`lib/piecePositions.js`) |

وكمان: `favicon.ico` / `favicon.svg` / `apple-touch-icon.png` / `icon-192/512(-maskable).png` / `site.webmanifest`
(اللوجو على بادج أحمر)، `og/og-image.jpg` (1200×630)، `robots.txt`، `sitemap.xml`.

الدومين (canonical / og:image / sitemap) في `.env` → `VITE_SITE_URL`.

الـ`<id>` = نفس الـid في `src/data/toppings.js`. مضرب البيتزا (Peel) CSS بس. `thyme` مالوش صورة → رشّة نقط بلونه.
وصفة **تشيز برجر** مخفية (`available: false` في `pizzas.js`) لحد ما صورة طبقة برجر صوص تيجي.
