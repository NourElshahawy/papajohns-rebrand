# Papa John's Egypt — Rebrand (Build-Your-Pizza)

React 19 + Vite 8 + Framer Motion. صفحة واحدة. عربي RTL افتراضي + إنجليزي (`?lang=en` أو زرار اللغة).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npx oxlint src
```

## الصفحة
صفحة واحدة: **المشهد** (الـhero = الـbuilder) ثابت (`position: sticky`) بارتفاع الشاشة، وكل قسم بعده
"صفحة" بتطلع فوقه (حواف مدورة + ظل لفوق). الهيدر ثابت فوق الكل وبياخد خلفية زجاج بعد أول scroll.

| الصفحة | الـid | ملاحظات |
|---|---|---|
| المشهد (Scene) | `#builder` | الرجوع ليه (اللوجو / "اعمل بيتزاك") = `scrollTo(0)` — شوف `src/lib/scrollToSection.js` |
| العروض | `#offers` | 7 كروت حمرا بالاسم |
| المنيو | `#menu` | تابات + بيانات تجريبية من `src/data/menu.js` |
| الجودة | `#quality` | صورة + 3 سطور (من مبادئ الموقع الرسمي) |
| الفروع + الفوتر | `#branches` | الفوتر جوه آخر صفحة — مش snap stop لوحده |

### الـscroll
- كل صفحة `min-height: 100dvh` و`scroll-snap-align: start`. نقطة الـsnap بتاعة المشهد على عنصر مش sticky
  (`.scene-snap`) — لو على المشهد نفسه، وهو لازق فوق، هيبقى دايمًا "أقرب snap" والصفحة تتحبس.
- ديسكتوب: `scroll-snap-type: y mandatory` (الكيبورد/السكرول بار) + `useSectionWheel` (كل خطوة عجلة = صفحة؛
  صفحة أطول من الشاشة بتتسكرول عادي جواها). موبايل (<960px): من غير snap.
- السكرول بار مخفي؛ سهم "↓" في أسفل المشهد لحد أول scroll.

### مراحل الـbuilder (`usePizzaOrder`)
`idle → building → baking → done → (RESET) building`
- **idle**: العجينة مع سبوت لايت ودقيق طاير، العنوان و"ابدأ طلبك".
- **building**: بانل المكونات (اسحب على العجينة أو اضغط)، إيصال الطلب، شريط "وصفات جاهزة" (أسهم + سحب + عجلة + كيبورد).
  المقاس بيكبّر/يصغّر البيتزا (0.82 / 1 / 1.16). "ابدأ من جديد" = `CLEAR_TOPPINGS`.
- **baking**: المضرب الخشب ياخد البيتزا للفرن → تايمر المطبخ (صورة حقيقية + مؤشر بيلف) → ترجع مستوية.
- **done**: العلبة، الغطا يتقفل، ستيكر "في الطريق"، ختم على الإيصال.
- البيتزا فاضية = 0 ج.م؛ سعر الأساس بيظهر من أول صوص. مكونات الوصفة الجاهزة داخلة في سعرها.
- `generation` في الـstate بيزيد مع كل تفضية (ابدأ من جديد / وصفة / اطلب تاني)؛ الطبقات والبنود ليها key بيه،
  فالقديم بيخرج بأنيميشن والجديد بيتعمل mount نضيف.

### الكيرسر (ماوس بس، جوه المشهد بس)
جوانتي الشيف: `--cursor-point` (افتراضي) و`--cursor-open` (فوق أي حاجة تفاعلية) في `tokens.css`،
و"grab" وقت السحب = `CursorFollower` (الكيرسر الأصلي بيستخبى).

## التنظيم
```
src/
  App.jsx                 الصفحة كلها (LangProvider + MotionConfig reducedMotion="user" + useSectionWheel)
  routes.js               sectionLinks (anchors) + menuCategories (تابات المنيو)
  lib/scrollToSection.js  الرجوع للمشهد الـsticky
  hooks/
    usePizzaOrder.js      reducer الـbuilder + computeTotals()
    useSectionWheel.js    خطوة عجلة = صفحة (ديسكتوب)
  data/
    pizzas.js crusts.js priceTiers.js   المنيو والأسعار الحقيقية
    toppings.js                          المكونات + مسارات الصور (chip / layer / piece) + available
    menu.js        ⚠️ بيانات تجريبية للمنيو (غير البيتزا) — لازم تتبدّل
    offers.js      أسماء العروض (من غير أسعار)
    branches.js    ⚠️ قائمة محافظات مؤقتة
    contact.js     الخط الساخن 19277، واتساب، السوشيال، اللوجو لكل لغة
  i18n/            strings.js (كل نصوص الـUI) + LangContext (t()، lang، toggle)
  styles/          tokens.css (كل الألوان/الخطوط/المسافات/الكيرسر) + base.css (الخلفية الثابتة، الـsnap)
  components/<Name>/<Name>.jsx + <Name>.css
    Header LangToggle Scene Pizza ToppingsPanel ToppingChip PresetsBar OrderCard AnimatedNumber
    BakingTimer Peel PizzaBox FlourDust CursorFollower StackPage SectionHeading
    Offers MenuSection Quality Branches Footer
```

### قواعد
- كل component في فولدر باسمه، CSS عادي، الكلاسات BEM بادئتها اسم الـcomponent.
- الألوان والمسافات من `tokens.css` بس — مفيش لون hardcoded في CSS الكومبوننتس
  (الاستثناء الوحيد: الألوان جوه data-URI الكيرسر، ودي في `tokens.css` نفسه).
- كل النصوص من `strings.js` عن طريق `t()`. خصائص CSS منطقية (`inset-inline-start`…) عشان LTR يشتغل لوحده.
  الاستثناءات المقصودة: إحداثيات الماوس (`CursorFollower`) وإحداثيات صورة التايمر — فيزيائية.
- الحركة على `transform`/`opacity` بس، و`prefers-reduced-motion` محترم (MotionConfig + base.css).

## الصور (`public/` — شوف `public/ASSETS.md`)
| الملف | بيستخدم في |
|---|---|
| `bg/table.jpg` | خلفية الصفحة كلها (fixed، `cover` من فوق). `--header-h` محسوب يطابق الشريط السادة (~95px من 941). |
| `Logo/papalogo-ar.png`, `Logo/papalogo.png` | اللوجو (أبيض على شفاف) — نسخة لكل لغة (`data/contact.js`). بيتحط على بادج أحمر: الهيدر، الإيصال، غطا العلبة؛ وفي الفوتر الغامق. |
| `pizza/dough-raw.png` | العجينة في idle/building. |
| `pizza/dough-baked.png` | بعد الفرن + thumbnails الوصفات الجاهزة + صورة قسم الجودة. |
| `toppings/<id>-chip.png` | طبق المكوّن في البانل (`topping.chip`). |
| `toppings/<id>-layer.png` | طبقة الصوص/الجبنة ~78% من العجينة (`topping.layer`). |
| `toppings/<id>-piece.png` | قطعة بتتكرر `topping.pieces` مرة على حلقتين، أماكن ثابتة لكل مكوّن (`topping.piece`). |
| `box/base-inner.png`, `box/lid-inner.png`, `box/lid-outer.png` | العلبة: القاعدة تحت البيتزا، والغطا (3D rotateX) فوقها. lid-outer نص شفاف فليه بطانة kraft. |
| `ui/timer.png` | تايمر المطبخ (خلفية بيضا → `clip-path: circle`). المؤشر والمقبض المطبوعين متغطيين بدايرة بلون الميناء (`--timer-dial`) والمؤشر المتحرك CSS. |

الـ`<id>` = نفس الـid في `src/data/toppings.js`. مضرب البيتزا (Peel) CSS بس — مالوش صورة.

### مخفي لحد ما الصور تيجي
| إيه | ليه | يرجع إزاي |
|---|---|---|
| صوص **buffalo** (`available: false` في `toppings.js`) | `buffalo-layer.png` مش موجودة (الأصلي بايظ) | حط `public/toppings/buffalo-layer.png` وشيل `available: false` و`layer: null` |
| وصفة **بيكون آند سبايسي بافلو تشيكن بوبرز** | فيها buffalo | بترجع لوحدها لما buffalo يرجع |
| وصفة **تشيز برجر** (`available: false` في `pizzas.js`) | صوصها الحقيقي برجر صوص ومالوش صورة طبقة | حط `burgerSauce-layer.png`، ضيف `burgerSauce` في `toppings.js` ومكونات الوصفة، وشيل `available: false` |

`thyme` مالوش صورة piece ولا layer → بيترسم رشّة نقط صغيرة بلونه (`topping.color`).
