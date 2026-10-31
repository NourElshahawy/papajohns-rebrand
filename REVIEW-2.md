# Review 2: Papa John's Egypt rebrand, final pass before the client demo

**Date:** 31 Oct 2026. **Commit reviewed:** `23c7870`.

**Scope:** README, REVIEW.md, and every file under `src/` (92 files, about 10.8k lines).

**How it was tested:**
- Real browser: Edge through the DevTools protocol, headless, plus headed windows for compositing checks.
- Viewports: 1366×657, 1280×609, 1920×945, 768×1024, 390×844, 360×780 and 844×390 (landscape phone), in AR and EN.
- Lighthouse 13: desktop and mobile presets, against `vite preview`.
- Pricing assertions, plus a bundle analysis built in a scratch copy.

**Nothing in the project was changed.**

**Evidence:**
- **Screenshots and Lighthouse:** `review-shots/final/` (git-ignored). File names are cited inline. Lighthouse JSON is `lighthouse-desktop.json` / `lighthouse-mobile.json`.
- **Full bundle report:** `bundle-review.md` in the session scratchpad (summarised in §M).

Severity:
- **blocker:** breaks the demo or loses the user.
- **bug:** wrong behaviour a client or user can hit.
- **polish:** quality, consistency or robustness.

---

## Fix status: commit `fix: REVIEW-2 bugs + bundle split` (HASH_PLACEHOLDER)

Every bug was reproduced first (`repro.mjs before`). Each fix was then re-tested on the **production build** (`vite preview`) at 1366×657, 1280×609, 390×844 and 844×390. Evidence: `review-shots/final/R-*`, `F45-*`, `F6-*`, `lighthouse-*-after-*.json`.

| REVIEW-2 | Item | Status | Verified |
|---|---|---|---|
| Bug 1 | Replay lock | ✅ The reducer has a `replaying` flag: every user action (START, toppings, presets, clear, size, crust, name, order, cut, finish) is ignored unless the replay itself sends it (`auto`). The scene layout is `inert` during the replay, the keyboard cut returns early, and the pager keys are swallowed. | A recipe click, size click and chip click mid-replay → the replay still ends as the sender's pizza (pepperoni, 5 lines, medium). Assertions 18a–h. |
| Bug 2 | Crafted link crash | ✅ The throw was `sanitizeName` cutting UTF-16 units (a lone surrogate) → `encodeURIComponent` in `shareUrl` during render. It now cuts by code points, strips lone surrogates, and `encodePizza` never throws. `ErrorBoundary` wraps the Scene ("حصلت مشكلة — اعمل بيتزاك من جديد" + reset). | The crafted link now replays with the emoji intact and no crash. Assertions 17o–r. |
| Bug 3 | Name used two ways | ✅ The raw name is stored. The lid shows «بيتزا {name}» unless the name already starts with بيتزا/pizza. The card shows «{name} بعتلك بيتزا» for a person, or «حد بعتلك {name}» (new `share.sentPizza`) for a pizza name. | "بيتزا الجمعة" → card "حد بعتلك بيتزا الجمعة", lid "بيتزا الجمعة"; "نور" → "نور بعتلك بيتزا" / "بيتزا نور"; same in EN. Assertion 17s. |
| Bug 4 | "وصلت!" on the house | ✅ Anchored above the roof (measured and clamped inside the screen), hand font at 2× (104px desktop, 64px phone), chalk halo, `role="status"`. The arrival scene scales with the viewport (`k` = 1 at 1366×657 up to 1.4 at 1920; the tag grows with it). | The arrival scene is 75% of the viewport at 1920×945 (target ≥ 28%), and 56–86% at the other sizes. `F45-*-arrived.png`. |
| Bug 5 | Chalk contrast | ✅ `--route-halo` at 55% ink; 7px edge under a 3px white stroke on the route and landmarks (kept constant in screen px through `calc(…/var(--k))`); landmark labels 1.3×. | Edge vs marble 3.63:1 (light) / 3.40:1 (veins). |
| Bug 6 | Landscape entrances | ✅ Every `whileInView` uses `IN_VIEW = { once, amount: "some", margin: "0px 0px -12% 0px" }` (`lib/drop.js`). | At 844×390, العروض, المنيو, الجودة, الفروع and the footer all enter. Posters off-screen in the scrolling row drop in when swiped into view. `F6-*`. |
| Bug 7 | LCP | ✅ No first-load fade on the dough. The idle dough is a static `<img fetchpriority=high>` shell in `index.html` (pixel-identical: ≤ 1px at all 4 viewports), and `main.jsx` mounts React once the browser has recorded that shell as LCP (≤ 1.2s). The fonts stylesheet no longer blocks render. | Desktop LCP **1.7s → 0.6s**; mobile **5.0s → 2.6–2.7s**. |
| #12 / polish 3 | Size/crust after ordering | ✅ `SET_SIZE`/`SET_CRUST` only apply in `building`; the receipt shows plain text in later phases. | Assertions 12, 12b: **66/66 pass** (the suite grew from 52). |
| polish A1 / item 9 | Receipt during the journey | ✅ Fades out (and is `inert`) once the box departs; it comes back only on RESET. | Receipt opacity 0 at p=0.25. |
| polish 16 / item 10 | Identical Chicken Ranch labels | ✅ `shortName` ("Ranch · Pepperoni / Smoky / Korean", "رانش · بيبروني / مدخنة / كوري") in the strip only; the full name is the item's `title`. | — |
| §M / item 11 | Bundle split | ✅ See the table below. | The full flow passed on the production build. |
| polish 22 | "وصلت" not announced | ✅ `role="status"` (part of bug 4). | — |

**Lighthouse before → after** (`vite preview`, Lighthouse 13, two runs each after):

| Preset | Performance | A11y | Best Practices | SEO | LCP | FCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Desktop before | 91 | 100 | 100 | 100 | 1.7s | 0.8s | 50ms | 0 |
| Desktop after | **100 / 100** | 100 | 100 | 100 | **0.6s** | 0.2s | 30ms | 0 |
| Mobile before | 76 | 97 | 100 | 92 | 5.0s | 1.5s | 240ms | 0 |
| Mobile after | **91 / 90** | 97 | 100 | **100** | **2.7 / 2.6s** | 0.8s | 280–290ms | 0 |

**Bundle, first load** (entry + modulepreloads + CSS; measured from `dist/`):

| | JS raw / gzip | CSS raw / gzip |
|---|---|---|
| Before | 505.8 / 161.6 kB (1 chunk) | 79.7 / 16.2 kB |
| After | **364.5 / 119.4 kB** | **52.4 / 11.8 kB** |
| Saved | −141.3 / −42.2 kB | −27.3 / −4.4 kB |

Total first-load saving: **≈ 46.6 kB gzip (−26%)**, and the 500 kB chunk warning is gone. The lazy chunks:

| Chunk | Raw / gzip | Loaded when |
|---|---|---|
| framer-motion `domMax` features (+ shared motion chunks) | 61.9 / 19.5 kB (+ 47.7 / 18.6) | right after first paint (`LazyMotion`, async) |
| OrderCard (+ CSS) | 10.8 / 3.8 kB (+ 13.2 / 2.8) | idle, hover/focus on "ابدأ طلبك", or a shared link |
| ChefHand | 3.5 / 1.7 kB | same as OrderCard |
| SlicedPizza, SliceLayer, rasterizePizza | 1.1 + 3.1 + 1.5 kB | when the oven starts (or a replay starts) |
| DeliveryJourney (+ CSS) | 9.3 / 3.7 kB (+ 3.7 / 1.2) | when slicing starts |
| BranchesMap (+ CSS, branches data) | 6.8 / 2.6 kB (+ 8.1 / 2.1, 5.4 / 2.2) | idle |
| Lightbox (+ CSS) | 2.1 / 0.9 kB | hover/focus on a poster |

**Notes on the bundle split:**
- **`domMax`, not `domAnimation`:** the brief asked for `domAnimation`, but it doesn't include `drag` (topping chips) or `layout` (stage, receipt lines), so it would have changed behaviour. `domMax` loads async instead, as in the measured plan.
- **`lib/share.js` stays in the first load:** it reads `?p=` at startup (about 1 kB).
- **Sized placeholders:** the journey and branches map render placeholders of the same height, so nothing jumps.
- **Replay cuts:** if the cutter layer isn't mounted yet, a replay cut falls back to a direct cut instead of being lost.

**Also fixed while re-testing:**
- **Landscape expanded receipt:** at 844×390 the done CTA overflowed the bottom (76px of content didn't fit in 70dvh). The expanded sheet now takes the full height under the header on short landscape screens.

Still open (unchanged from the lists below): the remaining polish items not named in the table above.

---

## Executive summary

**No blockers.** The new features (chef's hand, slicing, share and replay, delivery journey, daylight, stacked lid stickers) hold up under hostile testing:
- no console errors in normal use;
- no horizontal overflow at any of the 7 viewports;
- every phase's primary action is on screen and reachable everywhere.

**Seven bugs** need fixing before the demo. Most are a few lines each.
1. **Replay isn't locked.** Clicking a recipe while someone's shared pizza is replaying swaps in the visitor's pizza, keeps the sender's name, and auto-orders it.
2. **A crafted share link blanks the page.** A name cut in the middle of an emoji throws during render, and there's no error boundary.
3. **The pizza name is used two ways.** It reads as a pizza on the box and as the sender on the card: "بيتزا بيتزا الجمعة" and "بيتزا الجمعة بعتلك بيتزا". The name placeholder itself invites this.
4. **"وصلت!" floats away from the house,** and at 1920 the whole arrival scene is small and faint.
5. **The chalk route and landmarks are 1.4–1.8:1 against the marble** (WCAG asks 3:1 for graphics). They are fainter still at night.
6. **Landscape phone (844×390): العروض shows empty marble** until you scroll past its top. The fridge's `whileInView` threshold can't be met.
7. **LCP regressed.**
   - **Numbers:** desktop 1.7s (was 1.1s after the last fix pass); mobile 5.0s, with Performance 76.
   - **Cause:** almost all of it is "element render delay". The dough is fetched in about 30ms but painted only after JS boots and the carrier's opacity fade-in completes.

**Lighthouse:**

| Preset | Performance | Accessibility | Best Practices | SEO | LCP | TBT |
|---|---|---|---|---|---|---|
| Desktop | 91 | 100 | 100 | 100 | 1.7s | 50ms |
| Mobile | 76 | 97 | 100 | 92* | 5.0s | 240ms |

\* Mobile SEO 92 is a local-preview artifact: robots.txt timed out during the audit but serves correctly.

**Bundle:** 505.8 kB raw / 161.6 kB gzip, one chunk.
- The requested `React.lazy` split saves about 9 kB gzip (measured).
- Adding LazyMotion and deferring OrderCard and ChefHand brings it to about 48 kB gzip (−30%). See §M.

### Five pre-checks

| # | Claim | Verdict |
|---|---|---|
| 0.1 | Posters missing after the journey | **Not confirmed:** a full-page capture artifact |
| 0.2 | "وصلت" far from the house; receipt left alone | **Confirmed** (both) |
| 0.3 | Chalk landmarks too faint | **Confirmed:** 1.40–1.79:1 |
| 0.4 | Presets strip clipped at 1366 | **Not confirmed** at 4 desktop sizes, AR + EN |
| 0.5 | Full English walk | Done: no untranslated UI text; findings in D/J |

### Counts per section

| Section | Blocker | Bug | Polish |
|---|---:|---:|---:|
| A Layout / overlap | 0 | 1 | 2 |
| B State machine | 0 | 2 | 8 |
| C Pricing | 0 | 0 | 0 (1 known-open, counted in B) |
| D RTL / LTR | 0 | 0 | 3 |
| E Responsiveness | 0 | 1 | 4 |
| F Scrolling / pager | 0 | 0 | 3 |
| G Accessibility | 0 | 1 | 7 |
| H Performance | 0 | 1 | 3 |
| I Code hygiene | 0 | 0 | 12 |
| J Content | 0 | 1 | 5 |
| K Site-level / Lighthouse | 0 | 0 | 1 |
| L New-feature robustness | 0 | 0* | 3 |
| Other | 0 | 0 | 3 |
| **Total** | **0** | **7** | **54** |

\* L's two real bugs (replay lock, emoji crash) are counted once, under B.

Also: 23 REVIEW.md polish items are still open (listed in §P1-open); none of the fixed blockers or bugs has regressed.

---

## Findings by severity

Format: severity · file:line · what happens · repro · one-line fix.

### Bugs (7)

1. ✅ **bug · B** · `Scene.css:192-195`, `Scene.jsx:205-211`, `usePizzaOrder.js:284`
   - **What:** the replay lock only puts `pointer-events: none` on the side panels and the slice layer. The presets strip, the toppings on the dough, and every keyboard path stay live. Clicking a recipe mid-replay clears the replay timers and applies the visitor's preset; `builtForReplay` then orders it automatically.
   - **Observed:** the receipt became "6 تشيز", still labelled "نور", and went on to bake (`V-B1-preset-during-replay.png`).
   - **Repro:** open a `?p=` link → شوفها بتتعمل → click any recipe while it builds.
   - **Fix:** while `replaying`, put `inert` on `.scene__layout` (or pass `interactive={false}`/`disabled` to Pizza, PresetsBar and OrderCard).

2. ✅ **bug · B** · `lib/share.js:32` (`slice(0, MAX_NAME)` cuts UTF-16 units), `share.js:111`, `Scene.jsx:474`
   - **What:** a link whose name is 23 characters plus an emoji decodes to a lone surrogate (the card already shows "abc…w�"). When the replay reaches `done`, `shareUrl → encodeURIComponent` throws "URI malformed" during render. React unmounts the whole app (root children 0, `V-B2-emoji-split.png`).
   - **Not reachable from the UI:** the name input's `maxLength` blocks it; tested.
   - **Repro:** `/?p=v1.13.m.0.0-5.0-90.abcdefghijklmnopqrstuvw%F0%9F%8D%95` → شوفها بتتعمل → تخطي.
   - **Fix:** slice by code points (`Array.from(s).slice(0, 24).join("")`), guard `encodePizza` with try/catch, and add a top-level error boundary (Other-2).

3. ✅ **bug · J** · `strings.js:133-134, 143`, `PizzaBox.jsx:71`, `Scene.jsx:371`
   - **What:** the name field invites a pizza name (placeholder "مثلًا: بيتزا الجمعة"), but `boxName` wraps it in "pizza" again and `sentFrom` treats it as the sender. You get:
     - box sticker: "بيتزا بيتزا الجمعة" / "Friday pizza's pizza";
     - incoming card: "بيتزا الجمعة بعتلك بيتزا 🍕" (confirmed in the browser).
   - **Repro:** name a pizza "بيتزا الجمعة" → box; or open its link.
   - **Fix:** choose one meaning. As a pizza name: `boxName: "{name}"`, `sentFrom: "حد بعتلك {name} 🍕"`. As a person: placeholder "اسمك".

4. ✅ **bug · A** · `DeliveryJourney.jsx:362`, `DeliveryJourney.css:140-143`
   - **What:** "وصلت! 🎉" is a full-width centred line placed 270·k px above the door. The house is shifted to the start side, so the label floats beside the house, not on it. At 1920×945 the house (124px) and box are small in a large marble field, and the label reads as unrelated text. It's white chalk, so it's also faint (see 5).
   - **Evidence:** `02-grid-1920.png`, `02-journey-*-arrived.png`.
   - **Repro:** done → scroll to the end at 1920×945.
   - **Fix:** render it as SVG text anchored on the house (x = house, y = `endY − 190·k`) at about 1.6× size with the chalk halo, and scale the landmarks with the viewport (`k = clamp(0.62, W/1366, 1.4)`).

5. ✅ **bug · G** · `tokens.css:101-102`, `DeliveryJourney.css:32, 67`
   - **What:** chalk on marble is too faint, measured:
     - white core vs marble: 1.40:1;
     - current halo (ink 28%, 6px) vs marble: 1.79:1 light / 1.76:1 on veins;
     - WCAG 1.4.11 asks 3:1;
     - night mode dims it further (`L-journey-night-arrived.png`).
   - **Fix:** `--route-halo: rgba(30, 27, 27, 0.55)` with a 7px halo stroke, and label `stroke-width: 5px`. That gives 3.63:1 (light) / 3.40:1 (veins), and 4.4–5.0:1 white-on-halo.

6. ✅ **bug · E** · `Offers.jsx:68` (`viewport={{ once: true, amount: 0.25 }}`)
   - **What:** on a landscape phone (844×390) the fridge is 605px tall and starts translated 380px sideways. At the section's top only about 22% of it intersects the viewport, so the entrance never fires and العروض shows empty marble (`E-844x390-*-offers.png`, `E-offers-probe-844x390.png`). It fires only after you scroll about 500px further, when half the fridge is already above the screen.
   - **Repro:** 844×390 → scroll to العروض.
   - **Fix:** `amount: 0.05` (or `"some"`), or a `margin: "0px 0px -20% 0px"`. Apply the same to the other `whileInView` sections.

7. ✅ **bug · H** · `Scene.jsx:301, 307` (carrier `initial={{ opacity: 0, scale: 0.97 }}`, fade 0.6s after 0.1s)
   - **What:** the LCP element is the dough `<img>`, fetched with priority in about 30ms. LCP is still 1.7s desktop / 5.0s mobile because it's painted only after JS boots and the carrier's opacity animation runs ("element render delay" 2.45s desktop / 0.99s mobile in Lighthouse). After the last fix pass it was 1.1s.
   - **Repro:** Lighthouse, either preset.
   - **Fix:** don't fade the dough in on first load (`initial={round > 0 ? {opacity:0, scale:.97} : false}`), and inline the dough `<img>` in `index.html` so it paints before JS.

### Polish (54)

**A. Layout / overlap**
1. ✅ **polish** · `Scene.css:49`
   - **What:** during the journey the hero's receipt is the only hero element left on screen for the first ~55% (visible from p=0 to p≈0.55 at 1366×657; at ≤960 the sheet hangs across the top). Evidence: `02-journey-*-p25/p50`.
   - **Fix:** fade `.scene__side--end` to opacity 0 when `departed` is true (the flag that already hides the hero box).
2. **polish** · `OrderCard.css:620-699` · REVIEW A5 · at short desktop heights in `done`, the item list collapses to zero rows (1280×609). This is intended (the actions win), but the receipt shows no items at all. · **Fix:** show a one-line summary "٦ مكونات" when the list has no room.

**B. State machine**
3. ✅ **polish** · `usePizzaOrder.js:164-173` · REVIEW B3 (assertion #12) · `SET_SIZE` and `SET_CRUST` have no phase guard. · **Fix:** `if (state.phase !== "building") return state`.
4. **polish** · `usePizzaOrder.js:220-221` · REVIEW B4 · `RESET` drops size and crust. · **Fix:** carry `size` and `crust` into `RESET`.
5. **polish** · `SliceLayer.jsx:60`, `Scene.jsx:155-160`
   - **What:** two "اقطع" presses within the 350ms roll give one cut and two cutter animations (confirmed: 2→4 slices, not 6).
   - **Fix:** disable "اقطع" while the cutter is moving.
6. **polish** · `Scene.jsx:138-152`, `rasterizePizza.js:17-24`
   - **What:** if the snapshot fails, the replay stalls in slicing, and the rejected image promise stays cached.
   - **Fix:** `finishSlicing` on catch during replay; delete the cache entry on reject.
7. **polish** · `usePizzaOrder.js:332` · ordering while the hand is still placing toppings makes the rest pop on instantly. · **Fix:** flush or finish the hand queue on `PLACE_ORDER`, or accept as is.
8. **polish** · `lib/share.js:104-106` · links accept the hidden Cheese Burger base (`v1.15…`). · **Fix:** also require `pizza.available !== false`.
9. **polish** · `lib/share.js:72, 99-101` · an empty cut item (`45--90`) decodes as a 0° cut. · **Fix:** drop null items in `intList`.
10. **polish** · `lib/share.js:53-54` · a stray `%` in the name rejects the whole link (the comment at `:59` claims otherwise). · **Fix:** wrap the first `decodeURIComponent`.

**D. RTL / LTR**
11. **polish** · `DeliveryJourney.jsx:192, 196`
   - **What:** the journey reads the live `isRtl`, not the scene's frozen direction. Switching language in `done` flips the route under the box (REVIEW B1 not applied to new code).
   - **Fix:** pass `startSign` / the frozen direction from Scene.
12. **polish** · `useHorizontalScroller.js:56, 151`, `ScrollArrows.jsx:15, 21` · during a replay with a language switch, the presets arrows and fades use the live direction inside a frozen-dir scene. · **Fix:** read `getComputedStyle(node).direction`.
13. **polish** · `rasterizePizza.js:79`, `lib/slices.js:3-5` · toppings mirror with the direction but cut angles don't, so a pizza replayed in the other language has slices crossing different pieces. · **Fix:** store angles relative to inline-start.

**E. Responsiveness**
14. **polish** · `Scene.css:605` (done at ≤960) · on a landscape phone in `done`, the receipt sheet covers about 80% of the closed box: only the lid's top strip shows (`E-grid-844x390-*.png`). · **Fix:** at `(max-height: 500px)` collapse the done sheet to its bar, like building.
15. **polish** · `Scene.css:414-418, 536-541` · REVIEW A7 · tablets (768×1024) still get the phone layout, with the dough capped at 260px and lots of empty marble.
16. ✅ **polish** · `PresetsBar.css:86`, `pizzas.js:30-32` · REVIEW E2 · in EN the three "Chicken Ranch –…" presets truncate to identical labels; also visible at 1366 desktop (`04-presets-1366x657-en.png`). · **Fix:** a 2-line clamp, or distinct short names.
17. **polish** · `ToppingsPanel.css:80-85` · REVIEW E3 · the mobile topping tabs have no fade or arrows.

**F. Scrolling / pager**
18. **polish** · `useSectionPager.js:8` · REVIEW F2 · a long trackpad flick at the end of the journey can carry on through العروض into الجودة (25 notches at 60ms: landed on #quality; at 25ms it correctly stopped on #offers). · **Fix:** raise `INERTIA_QUIET_MS` to about 250 and ignore wheel momentum for 300ms after any page change.
19. **polish** · `useSectionPager.js:88-104` · REVIEW F3 · ↑ and ↓ still page while focus is on builder buttons.
20. **polish** · `Offers.jsx:68`, `MenuSection`, `Branches` (`whileInView`, `once`) · full-page screenshots (client QA, marketing, Lighthouse filmstrip) show empty sections (`01-fullpage-before-visit.png`). This is what caused pre-check 0.1. · **Fix:** acceptable; or render at final state when `navigator.webdriver`.

**G. Accessibility**
21. **polish** · `Scene.jsx:394`, `OrderCard.jsx:400-433`, `DeliveryJourney.jsx:285` · focus falls to `<body>` on every phase change (start, order, again, skip). · **Fix:** focus the next primary control.
22. ✅ **polish** · `DeliveryJourney.jsx:362` · "وصلت" isn't announced. · **Fix:** `role="status"`.
23. **polish** · touch targets under 44px at ≤960:
   - **Where:**
     - receipt × 20px (`OrderCard.css:250`);
     - size chips ~22px (`:153`);
     - done buttons 34–38px (`:337-347`, and `.order-card--done .order-card__cta` beats the mobile 44px);
     - map dots (Lighthouse mobile `target-size` fails on `branches-map__dot`);
     - area chips, topping tabs, journey skip, replay skip, ticket close 28px.
   - **Full list:** static review G3.
   - **Fix:** `min-height` / `min-inline-size: 44px` or an invisible `::before` hit area.
24. **polish** · `Pizza.jsx:131-133` · the pizza's label says "click an ingredient to remove it" in every phase. · **Fix:** use it only when `interactive`.
25. **polish** · `SlicedPizza.jsx:33` · the sliced pizza is `aria-hidden`, so there's no accessible image from slicing on. · **Fix:** `role="img"` with the slice count.
26. **polish** · `BranchTicket.jsx:34, 57` · the desktop popover traps Tab but isn't `aria-modal`. · **Fix:** make it modal, or skip the trap when it isn't a sheet.
27. **polish** · `MenuSection.jsx:68-75` · the focusable menu track has no accessible name. · **Fix:** `aria-labelledby` the active tab.

**H. Performance**
28. **polish** · `index.html:54`
   - **What:** render-blocking Google Fonts CSS (Lighthouse mobile: about 930ms; the main CSS 310ms). Four families and 13 weights load.
   - **Fix:** self-host subset WOFF2 files with `font-display: swap` and preload Cairo 700/900; drop unused weights.
29. **polish** · `Offers.jsx:54` · poster images are served at 800px into ~150px slots (Lighthouse desktop "image delivery" estimates 624 KiB savings). · **Fix:** add a 400w variant plus `srcset`/`sizes` (the same pipeline as `responsive()`).
30. **polish** · `Scene.jsx:312-313` · REVIEW H6 · the infinite "breathe" animation keeps running when the hero is scrolled away. · **Fix:** pause it with `useInView`.

**I. Code hygiene** (all from the static pass; details in the static review)
31. `package.json:16` · `react-router-dom` is a dependency but never imported. · **Fix:** uninstall it.
32. `Quality.jsx:37-39` (clip-path wipe) and `SliceLayer.jsx:154-156` (pathLength) animate non-transform properties. · **Fix:** document them as exceptions or use a scaleX mask.
33. Colour, background and shadow transitions on hover in 9 CSS files (rule 5). · **Fix:** document them as allowed.
34. README:154 lists only map, timer and CursorFollower as intentional physical CSS. Also physical: `Scene.css:221/225`, `SliceLayer.css:48/64`, `BranchesMap.css:17`, `ChefHand.jsx:112`, `DeliveryJourney.jsx:333`, `useHorizontalScroller.js:151`. · **Fix:** extend the README list.
35. Components styling other components' classes: `Scene.css:193, 396`, `Offers.css:37-177`, `MenuSection.css:8`, `ToppingsPanel.css:100`, `BranchesMap.css:14, 24`.
36. Raw values instead of tokens: `OrderCard.css:350` (0.6875rem), `:320` (6px), `DeliveryJourney.jsx:362` (270·k − 20).
37. Unused strings `menu.promotions`, `menu.pizzas`, `builder.baking`.
38. Unused export `PHASES` (`usePizzaOrder.js:13`) and unused data `pizzas.js:13 image`.
39. Unused tokens `--pj-red-soft` (new), `--pj-cream`, `--ink-veil`, `--timer-track`, `--fs-3xl`.
40. Duplicates: `SPREAD_CATEGORIES` defined 3× (`Pizza.jsx:24`, `toppings.js:19`, `rasterizePizza.js:11`); the WhatsApp SVG twice; the zig-zag CSS twice; hand-rolled `matchMedia` in 3 places.
41. Breakpoint overlap: the pager uses `min-width: 960`, the scene `max-width: 960`, the header 900. At exactly 960 both desktop and mobile rules apply.
42. Stale comments: `PresetsBar.jsx:9-10` ("buffalo unavailable"), `Pizza.jsx:12`, `Scene.css:160` (orphaned "REVIEW A3"), `share.js:59`.

**J. Content**
43. **polish** · `strings.js:93, 95`, `OrderCard.css:847-849`
   - **What:** the demo order still says "في الطريق" and "هتوصل خلال 30–45 دقيقة". On mobile the "طلب تجريبي" label is hidden while the sheet is closed (REVIEW J1 half done).
   - **Fix:** drop the ETA; show the demo label in the closed bar.
44. **polish** · `DeliveryJourney.jsx:366` vs `Scene.jsx:475` · after a replay the receipt says "اعمل بيتزاك إنت" but the journey tag says "اطلب تاني" for the same action. · **Fix:** pass `againLabel`.
45. **polish** · `strings.js:122` · "{n} شرايح" reads "2 شرايح" after one cut. · **Fix:** special-case 2 → "شريحتين".
46. **polish** · `strings.js:127` · `pizzaLabel` is used in phases where nothing can be removed (see G #24).
47. **polish** · `LangToggle.jsx:9-10`, `strings.js:26`
   - **What:** the language toggle's aria-label ("Switch to English") doesn't contain its visible text "EN"/"ع". It's Lighthouse `label-content-name-mismatch` (weight 0), and the label is read in the wrong voice.
   - **Fix:** drop the aria-label; use visually-hidden text in a `lang` span.

**K. Site-level**
48. **polish** · Lighthouse "Agentic browsing" 50 (no `llms.txt`). Informational; ignore for the demo.

**L. New-feature robustness**
49. **polish** · `Scene.jsx` (`PRESET_STAGGER_MS`, replay bake 1s) · a max-topping link (12 toppings) replays in 14.2s, over the 12s target; a typical 5-topping link takes 9.9–11.6s. · **Fix:** a shorter stagger when there are more than 8 toppings.
50. **polish** · `rasterizePizza.js:58` · the snapshot is 457×457 (2× the displayed size at DPR 1, 70 KB WebP). At DPR 2 it's drawn 1:1, and at DPR 3 slightly soft. · **Fix:** size it as `displayed × max(2, devicePixelRatio)`, capped at 1024.
51. **polish** · `DeliveryJourney.jsx` · the scooter faces the horizontal direction of travel and flips at each curve apex. It reads well at 1366; at 1920 the whole rider is small (see bug 4).

**Other**
52. **polish** · `lib/pager.js:62` · `/#%` throws an uncaught URIError from `decodeURIComponent(location.hash)`. The page still renders (tested), but it's a console error. · **Fix:** try/catch → page 0.
53. **polish** · there is no error boundary in `src`, so any render throw (bug 2) blanks the site. · **Fix:** a top-level boundary with a 19277/WhatsApp fallback.
54. **polish** · `OrderCard.jsx:452-458` · "انسخ اللينك" fails silently without clipboard access (http or blocked permission). · **Fix:** fall back to selecting the URL in a read-only input.

---

## 0. The five pre-checks in detail

### 0.1 Posters after the delivery journey: NOT confirmed (capture artifact)
At 1366×657, one wheel step from the end of the journey lands exactly on العروض (y = 1774 = offers top). The fridge and all 7 posters animate in (opacity 1) and all 7 images are loaded (`01-offers-after-journey-1366x657.png`).

The empty fridge only appears in a full-page capture taken without scrolling there (`01-fullpage-before-visit.png`). The fridge's `whileInView` + `once` entrance (`Offers.jsx:67-68`) never fires for content that hasn't intersected the viewport, so it stays at opacity 0, translated 615px off-screen.

On a **landscape phone** the same entrance genuinely fails (bug 6).

### 0.2 "وصلت" and the lone receipt: CONFIRMED
- **"وصلت":** centred on the page, not the house. Fonts are 52 / 38 / 32px at desktop / 768 / 390. Faint (see 0.3).
- **Receipt:** at 1366×657 it's still in view at p=0.5 (top −445, bottom 50) and disappears by p≈0.6. At 768 and 390 the sheet is visible across the top for the first half.
- **Proposal:** bug 4 and polish A1. Hide the receipt once `departed` is true; anchor "وصلت" above the house roof at about 1.6× size with the chalk halo; scale the landmarks with the viewport.
- **Evidence:** `02-journey-{1366x657,1920x945,768x1024,390x844}-ar-{p25,p50,p75,arrived}.png`, `02-grid-1920.png`, `02-grid-768.png`.

### 0.3 Chalk landmarks: CONFIRMED (contrast measured)

| Pair | Ratio |
|---|---|
| White core (95%) on marble #ece8e3 | 1.40:1 |
| Halo now (ink 28%) on marble #ece8e3 | 1.79:1 |
| Halo now (ink 28%) on vein #d9d3cc | 1.76:1 |
| Proposed halo (ink 55%, 7px) on #ece8e3 | 3.63:1 |
| Proposed halo (ink 55%, 7px) on #d9d3cc | 3.40:1 |
| White on proposed halo | 4.4–5.0:1 |

Label text: `stroke-width: 5px` with the same halo. Night mode makes the current values worse (`L-journey-night-arrived.png`).

### 0.4 Presets strip clipped on the start side at 1366: NOT confirmed
In building at 1366×657 (AR and EN), 1366×768, 1280×609 and 1920×945:
- the first card always sits 8px inside the strip, with scrollLeft 0;
- the fade mask is only on the side with more cards (`04-presets-*.png`).

What *is* visible: in EN, three "Chicken Ranch –…" presets with identical truncated labels (polish 16).

### 0.5 Whole page in English (LTR): done, see D and J
Walked at 1366×657 EN through idle, building, baking, slicing, done, journey mid and arrival, offers, menu, quality, branches + ticket, footer and lightbox (`05-1366x657-en-*.png`, `05-grid-en.png`). EN was also covered in the responsive sweep at 390×844, 844×390 and 768×1024.
- **Untranslated UI text:** none. The only Arabic left is intentional: the "ع" toggle with its Arabic label, and branch addresses (Arabic-only by design, `data/branches.js:3`).
- **Lightbox by keyboard:** Enter opens with focus on close; → goes to the next poster in LTR; Tab is trapped; Esc returns focus to the opening poster and unlocks scrolling.
- **EN-specific issues:** polish 16 (identical "Chicken Ranch" labels), and "Delivered!" is just as faint (bug 5).

---

## PART 1: Sections A–K re-run

Each section lists: **regressed** / **still open from REVIEW.md** / **new**.

### A. Layout and overlap
- **Regressed:** none. A1–A3 are still fixed; A6 is fixed (CursorFollower portalled).
- **Still open:**
  - A4: the topping grid still wraps.
  - A5: the short-desktop receipt is now handled by pinning the actions, but the list can collapse (polish A2).
  - A7 (see E).
  - A8: both sides are `z-index: 5`; a dragged chip can't leave `.scene__side`. Not visible in testing.
- **New:** bug 4 ("وصلت" placement), polish A1 (receipt during the journey). Every primary action was on screen and reachable at all 7 viewports.

### B. State machine
- **Regressed:** none.
- **Still open:** B3 (assertion #12), B4, B5 (`BranchesMap.jsx:121-124`: `open()` doesn't close the ticket on a region change).
- **New:** bug 1 (replay lock), bug 2 (emoji crash), polish 5–10.
- **Verified clean** (static + runtime):
  - timers cleared on every exit path;
  - `placed`/`handled` pruned on remove, clear and reset;
  - the ChefHand key unmounts in-flight hands;
  - `generation` is bumped everywhere;
  - `onDepart(false)` on journey unmount;
  - no eslint-disable hides a bug.

### C. Pricing
`npm run test:pricing`: **51 passed, 1 failed**. The failure is the known #12 (B3).
- **New since REVIEW:** the slicing (15a–g), chef-hand (16a–e) and share (17a–n) suites, all passing.
- **Exit code:** the script now exits 0 unless something other than #12 fails.

### D. RTL / LTR
- **Regressed:** the frozen-direction rule (REVIEW B1) isn't applied to the new journey (polish 11).
- **Still open:** D1 (Arabic-Indic vs Latin digits mixed: receipt date, area count, "اشتري ٢ وخد ١", "من ١٩٨٤" next to the "1984" doodle), D2 remainder (polish 47), D3 (`BranchTicket.jsx:82`: "↗" not mirrored and not `aria-hidden`).
- **New:** polish 12 and 13.
- **Fine:** ChefHand mirroring and the slicing geometry.

### E. Responsiveness
Swept: 1366×657, 1280×609, 1920×945, 768×1024, 390×844, 360×780 and 844×390 in AR, plus 390×844, 844×390 and 768×1024 in EN. Each run covered every phase and section.
- **Horizontal overflow:** none at any size.
- **Primary actions:** all reachable.
- **Contact sheets:** `E-grid-*.png`.
- **Still open:** A7 tablet layout (polish 15), E2 (polish 16), E3 (polish 17).
- **New:** bug 6 (landscape العروض empty), polish 14 (landscape done covers the box). Also, 1920×945 makes the journey look sparse (bug 4).

### F. Scrolling / pager
- **Pager:** hero + journey behave as one tall page.
  - Wheel steps inside the journey scroll natively.
  - The step after its end pages to العروض.
  - From العروض, ↑ lands at the journey's end.
  - Keyboard: PageDown scrolls natively, then pages; End goes to #branches; Home goes to the top; ↓ scrolls natively.
  - The lightbox keeps the scroll position (657 → 657).
- **Regressed:** none.
- **Still open:** F2 (polish 18), F3 (polish 19).
- **New:** polish 20 (whileInView in captures).

### G. Accessibility
- **Lighthouse:** Accessibility 100 desktop / 97 mobile; mobile fails only `target-size` on the map dots.
- **Daylight toggle:** Enter and Space both cycle it, with a 3px focus ring, and Space doesn't scroll.
- **Reduced motion:** every new feature degrades correctly (hand off, spring off, instant journey; the tests produced identical end states).
- **Regressed:** none (G1–G5 fixes are still in place).
- **Still open:**
  - G7: the disabled `.btn` at 0.45 opacity, and the "ابدأ بالصوص الأول" CTA styled as disabled.
  - G8: `role="tab"` without arrow keys.
  - G9: pointer-only remove on the dough.
- **New:** bug 5 (chalk contrast), polish 21–27.

### H. Performance
- **Lighthouse:**

  | Preset | Performance | FCP | LCP | TBT | CLS | Weight |
  |---|---|---|---|---|---|---|
  | Desktop | 91 | 0.8s | 1.7s | 50ms | 0 | 1.37 MB |
  | Mobile | 76 | 1.5s | 5.0s | 240ms | 0 | 0.89 MB |

  Mobile main-thread work is 2.6s.
- **Runtime:**
  - slicing snapshot 70 KB;
  - JS heap 22 MB after slicing at DPR 1 and 2;
  - no leaks seen across reset cycles in the hand tests.
- **Regressed:** LCP 1.1s → 1.7s desktop (bug 7).
- **Still open:** H5 (`PresetsBar` not memoised; cheap now), H6 (polish 30).
- **New:** polish 28 (fonts), polish 29 (poster sizes), plus §M.

### I. Code hygiene
- **Hard rules:**
  - no hardcoded colours or fonts in component CSS (grep clean);
  - every component has its JSX and CSS side by side;
  - no UI strings outside `strings.js` (script-checked; every key has AR and EN).
- **Exceptions to document:** polish 32–34.
- **Still open:** I3 (dead strings, `PHASES`, tokens; grew by one: `--pj-red-soft`), I4 (duplicates, breakpoints).
- **New:** polish 31 (`react-router-dom`), 35–42.

### J. Content
- **Still open:** J1 half done (polish 43), J3 (`contact.js:4-8`: URLs and WhatsApp number unconfirmed; `creditWhatsapp` equals the order number), J4–J6 (unchanged copy for the client to review), J7 (Chicken Ranch trio identical; cheeseBurger hidden; buffalo now fixed and enabled).
- **New:** bug 3 (name semantics), polish 44–47.

### K. Site-level
- **Lighthouse:** as above. Best Practices 100 on both presets; SEO 100 desktop (mobile 92 is the local robots.txt timeout).
- **Site files:** `robots.txt` and `sitemap.xml` serve correctly; canonical, OG, favicons and manifest are unchanged since the fix pass.
- **Still open:** none of K1–K9 that can be checked locally.
- **New:** polish 48 (informational).

### P1-open: REVIEW.md polish items still applying
A4, A5 (partly), A7, A8, B3, B4, B5, C3 (Family filtered out: product decision), D1, D2 (remainder), D3, E2, E3, F2, F3, G7, G8, G9, H5, H6, I3, I4, J3, J4–J6, J7 (partly).

Evidence for each is in the static review ("REVIEW.md items still open") and in the sections above.

---

## PART 2

### L. New-feature robustness (hostile tester)

**Chef hand** (`L-hand-*.png`)

| Test | Result |
|---|---|
| 10 taps in 2.0s (10 toppings) | Queue drains in 4.2s; receipt lines = pizza layers (8 = 8) |
| Same chip on/off during a job | Consistent (3 = 3) |
| Tap during a preset, then the busy CTA | Preset finishes, no ghosts (3 = 3) |
| Drag-drop a chip while the hand works | Accepted, 5 = 5 |
| "ابدأ من جديد" 100ms into a 4-item queue | Hand gone instantly; everything clears (0/0) |
| Language toggle mid-gesture | Hand finishes in the old direction; state consistent; CTA re-labelled "Place order" |
| Reduced motion | No hand; every action instant; identical end states |

Console clean throughout.

**Slicing**

| Test | Result |
|---|---|
| 0 / 1 / 4 cuts | Pass |
| Drag starting on the marble and ending past the centre | Cuts |
| Two cuts 60ms apart during the roll | One cut (polish 5) |
| Resize 1366 → 1024 mid-slicing | Slices re-flow with the sizer; the next drag cuts with the new geometry |
| Snapshot size | 457×457, 70 KB WebP; heap 22 MB at DPR 1 and 2 (polish 50) |

Safari (no canvas `filter`): **not testable here** (Windows). The code applies `ctx.filter` for the baked tint; on Safari the snapshot would be the unbaked colours for slicing. Check on an iPhone before the demo if it's shown on iOS.

**Share and replay**

| Test | Result |
|---|---|
| All fields empty (`v1......`, `v1.`) | "اللينك مش مظبوط" toast, `?p` stripped |
| `v1.13` | Replays with defaults |
| 20 toppings + 5 cuts | Capped at 12 toppings / 4 cuts; replay 14.2s (polish 49) |
| Name with emoji + `<img onerror>` + RTL marks | `<>` stripped, nothing injected, cut at 24; shows "🍕img src=x onerror=aler" on the card, receipt, lid and WhatsApp text |
| Name 23 chars + emoji | Blanks the app (bug 2) |
| Back during a replay | Returns cleanly to idle |
| Second link opened in the same tab mid-replay | New card "سارة بعتلك بيتزا" |
| Night mode | Readable (`L-share-night-*.png`) |
| 360×780 | No overflow, replay bar present, done in 11.2s (`L-share-360-*.png`) |
| Pre-fix link with a trailing dot | Works |
| Recipe click during replay | Hijacks it (bug 1) |

**Delivery journey**

| Test | Result |
|---|---|
| Wheel bursts | See polish 18 |
| Keyboard paging | See F |
| Resize mid-journey | Rider re-centres on the rescaled route (1366 → 1025: x 678 → 509; 768 → 576; 390 → 293) |
| "اطلب تاني" at 50% | At 1366 the receipt's CTA is already above the viewport (top −4), so mid-way there's no visible way to reorder, only "تخطي التوصيل". When reached, it resets to building with the journey unmounted and scroll at 0. At 768 and 390 it's reachable and works. |
| Journey + lightbox | Fine |
| 768×1024 | Fine (`L-journey-*-768*.png`) |
| Longest area name (الساحل الشمالي) on the house | Fits (`L-journey-longest-area-1366x657-ar.png`) |
| Night | Readable but fainter (bug 5) |

**Daylight**

| Test | Result |
|---|---|
| Contrast, each mode | Analytic WCAG check passes AA for hero text, receipt, tickets, buttons and chalkboard in all four modes (lowest 4.69:1, white on WhatsApp green at night) |
| Mode screenshots | `L-done-{mode}-1280x609.png` |
| Toggle by keyboard | Works |
| `sessionStorage` blocked (getItem/setItem throw) | No error; the site renders; the toggle cycles in memory; the language toggle works |

**Lid stickers:** a 24-character name at the 235px lid in all four modes, both inside and non-overlapping, name font 12px (`L-lid-4modes.png`).

### M. Bundle

Measured; nothing changed. Full report in the scratchpad's `bundle-review.md`.

**Today:** one JS chunk of **505.8 kB raw / 161.6 kB gzip**, plus CSS 79.7 / 16.2 kB.

| Group | Raw | Share |
|---|---:|---:|
| react-dom | 207.1 kB | 41% |
| framer-motion (motion-dom 123.8, framer-motion 33.1, utils 1.7) | 158.7 kB | 31% |
| App `src/` | 126.6 kB | 25% |
| react + scheduler | 11.6 kB | 2% |

App code by folder: components 72.4, data 23.0, hooks 12.5, i18n 9.5, lib 8.0 kB.

**Proposed `React.lazy` split** (built and measured in a scratch copy):

| Item | Import sites | Out of the first load (raw / gzip) | Prefetch when |
|---|---|---|---|
| DeliveryJourney | `Scene.jsx:17`; rendered `:556-567` | 12.4 / 4.7 kB | phase → `slicing` |
| SlicedPizza + SliceLayer + `rasterizePizza` | `Scene.jsx:14, 15, 19`; rendered `:324`, `:505` | 7.4 / 3.8 kB | phase → `baking`; replay start |
| BranchesMap + BranchTicket | `Branches.jsx:4`; rendered `:17` | 14.9 / 4.7 kB | within one viewport of the section / idle |
| `data/branches` | follows Journey + map | 5.4 / 2.2 kB | — |
| Lightbox | `Offers.jsx:11`; rendered `:91-93` | 3.5 / 1.5 kB | poster hover / focus / touchstart |
| Share / replay | must stay: `takeIncomingPizza()` runs at load; the reducer uses `sanitizeName` | ≈1 kB | replay reuses the lazy slicing + journey chunks |

**Measured first load:**

| Build | JS raw / gzip | CSS raw / gzip |
|---|---|---|
| Today | 505.8 / 161.6 kB | 79.7 / 16.2 kB |
| Requested split | 481.8 / 154.9 kB | 65.3 / 13.8 kB |
| + LazyMotion (`domMax`, async) | 422.7 / 138.8 kB | 65.3 / 13.8 kB |
| + lazy OrderCard + ChefHand | 361.6 / 118.5 kB | 51.9 / 11.6 kB |

**Expected first-paint saving:**
- Requested split alone: about 9 kB gzip (about 50ms on slow 4G).
- With LazyMotion: about 25 kB.
- With the deferred OrderCard and ChefHand as well: about 48 kB gzip (−30%) and 144 kB less JS to parse, roughly 250ms plus 70–140ms CPU on a mid-range phone.
- This pairs with bug 7. The LCP problem is render delay, not bytes; cutting JS shortens it, but removing the dough's fade fixes most of it on its own.

**Risks to handle in the same change:**
- **Slicing fallback:** Suspense must fall back to the baked `<Pizza>`, not `null`.
- **Replay cuts:** `sliceApi.current?.cut` no-ops until SliceLayer mounts, so prefetch before replay cuts.
- **Journey placeholder:** it needs its 170/150dvh height in `Scene.css`, or العروض jumps.
- **LazyMotion and the hero:** the hero's `initial` opacity-0 elements wait for `domMax`, so render the hero without `initial`.
- **CSS order:** lazy CSS is appended last; re-check the cascade.
- **Pager:** unaffected (it re-measures every event).
- **Dead dependency:** remove `react-router-dom` (I-31).

### N. Demo readiness

**Click-by-click script (under 3 minutes, starts in evening mode):**
1. **Before the client joins:** open the site at 1366×768 or larger, press `End`, and click "جرّب الإضاءة" in the chalkboard until it reads **المغرب**. Press `Home`. (Between 17:00 and 21:00 it's already evening on "تلقائي".)
2. **Hero:** "This is the whole brand on one table." Click **ابدأ طلبك**.
3. **Chef's hand:** tap صوص، موتزاريلا، بيبروني. The chef's hand places each one. Drag a mushroom onto the dough to show drag-and-drop.
4. **Recipe:** click a recipe in **وصفات جاهزة**; the hand speeds through it. Switch the size to **كبير** and watch the price count up on the receipt.
5. **Order:** **اطلب دلوقتي**: the peel slides it into the oven, then the timer runs.
6. **Slicing:** drag twice across the pizza (knife and crumbs). Type a name like **نور** in "سمّي بيتزاك". Avoid names starting with "بيتزا" until bug 3 is fixed. Press **عبّيها في العلبة**: the lid closes with "في الطريق" and the name stickers.
7. **Share:** click **انسخ اللينك**, open it in a new tab, and press **شوفها بتتعمل**. The same pizza rebuilds itself in about 10s. Don't click anything during the replay (bug 1).
8. **Delivery:** back in the first tab, scroll down: the box rides the chalk route past the oven and النيل to the house, "وصلت". If you picked an area on the branches map earlier, it's written on the house.
9. **Sections:** keep scrolling (one wheel step per section): العروض (click a poster for the lightbox), المنيو, الجودة, الفروع (tap an area chip for the branches ticket with "اتصل 19277").
10. **Language and lighting:** click **EN** in the header; the whole page mirrors to English. In the chalkboard switch to **بالليل** (night lamp). End on the chalkboard credit.

Avoid on the demo device until fixed: landscape phones on العروض (bug 6), and clicking recipes during a replay (bug 1).

**Likely questions and suggested answers:**

1. **"Where does the data come from?"**
   - Prices, menu items and images: taken from the official papajohnsegypt menu (`src/data/menu.js`, `pizzas.js`, `priceTiers.js`; `remote` keeps each image's source URL).
   - Offers: the published campaign posters.
   - Branches: addresses as published, listed per area (`data/branches.js`).
   - It's static data in the repo today. Before launch, Papa John's should confirm the prices, phone numbers and WhatsApp links (J3), or we connect it to their menu API so prices never drift.

2. **"How would real ordering connect to a backend?"**
   - **Today:** ordering is a demo. The real paths are a 19277 call or a pre-filled WhatsApp message with the full order.
   - **Production:** the builder already produces a structured order (base pizza, size, crust, toppings and totals in `usePizzaOrder`). Wiring it in means:
     - posting that object to Papa John's ordering / POS API (or their aggregator, e.g. Talabat or Elmenus integration);
     - adding customer details and address;
     - routing to the nearest branch using the same area data;
     - online payment through a local gateway (Paymob or Fawry);
     - tracking the order: the delivery-journey animation can then be driven by real order status instead of scroll.
   - **Estimate:** 3–5 weeks, including the API contract, auth, payment, and QA with their ops team.

3. **"What does it cost to maintain?"**
   - **Hosting:** a static site on Vercel, free or about $20/month on Pro. No servers or database today.
   - **Content updates:** prices, offers and branches live in plain data files, so a developer edit takes minutes. To let their marketing team edit directly, add a headless CMS (Sanity or Contentful free tiers, or a JSON file in Google Sheets): about 1 week of setup, then roughly zero running cost.
   - **Ongoing:** a few hours a month for content and dependency updates; more once real ordering is live (monitoring, the API contract, seasonal campaigns).

---

## Screenshot index (`review-shots/final/`)
- `01-*`: posters after the journey (real path) vs full-page capture.
- `02-*`: journey p25 / p50 / p75 / arrived at 1366, 1920, 768, 390; `02-grid-*`.
- `04-*`: presets strip at 4 sizes, AR + EN.
- `05-1366x657-en-*`, `05-grid-en.png`: the full English walk.
- `E-{size}-{lang}-{phase|section}.png`, `E-grid-*.png`: the responsive sweep.
- `E-offers-probe-844x390.png`: landscape العروض (bug 6).
- `V-B1-*`, `V-B2-*`, `V-hash-percent.png`: static-review confirmations.
- `L-hand-*`, `L-slice-*`, `L-share-*`, `L-journey-*`, `L-lid-*`, `L-done-{mode}-1280x609.png`: section L.
- `lighthouse-desktop.json`, `lighthouse-mobile.json`.
