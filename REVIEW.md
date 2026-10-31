# Review — Papa John's Egypt rebrand (build-your-pizza)

Reviewed 31 Oct 2026 · commit `021b57f` + working tree · read README.md and every file under `src/`.
Evidence: 124 screenshots + Lighthouse JSON in `review-shots/` (git-ignored). Nothing was changed except adding `review-shots/` to `.gitignore`.

## Executive summary

1. **61 findings: 2 blockers · 20 bugs · 39 polish.** Build passes (JS 458 KB / 147 KB gz), `oxlint` is clean, and the hard rules hold: JSX+CSS pairs, no hex colours in components, no TODOs, no router leftovers.
2. **Blocker — fake checkout:** "اطلب دلوقتي" shows an order number and "في الطريق / هتوصل خلال 30–45 دقيقة" without ordering anything. A real visitor will think they ordered (J1).
3. **Blocker — weight:** entering the builder downloads **19.4 MB**: 1–2.5 MB PNGs drawn at 47–64 px in the preset thumbnails. First paint is already 4.5 MB (H1, H2).
4. **Lighthouse (desktop, `vite preview`): Performance 78 · Accessibility 97 · Best Practices 96 · SEO 92.** LCP is 4.4 s on the 2.2 MB dough PNG.
5. **Layout holds** at 1920×1080, 1366×768, 1280×720, 390×844 and 360×780 in both languages: no overlaps or cut-offs in idle, building, baking, done or any section.
6. **Layout breaks** on landscape phones (the dough collapses to 0 px), on tablets (the branch ticket covers the map), and the "↓" hint touches the CTA at 1366×768 (A1–A3).
7. **Pricing:** 12/12 grid assertions pass. Two rule bugs: with no sauce, toppings still cost 25 EGP; a preset's tier sticks after edits, so Margherita + pepperoni (221) undercuts the Pepperoni pizza (251) (C1, C2).
8. **State machine:** the full walkthrough is clean. Bugs: switching language mid-bake reverses the peel's direction, and ordering during the preset stagger bakes a partial pizza at the full preset price (B1, B2).
9. **Accessibility:** no brand focus ring anywhere, and no focus trap in the Lightbox, branch ticket or mobile menu. The "19277" pill fails contrast at 1.98:1 (G1–G5).
10. **Site level:** no favicon (it 404s on every load), no robots.txt or sitemap, no OG/Twitter tags, and the `<title>` and description never switch language (K1–K3). The README is stale (I1).

| Section | Blocker | Bug | Polish |
|---|---|---|---|
| A Layout & overlap | – | 3 | 5 |
| B State machine | – | 2 | 3 |
| C Pricing | – | 2 | 1 |
| D RTL/LTR | – | – | 3 |
| E Responsiveness | – | – | 3 |
| F Scrolling | – | 1 | 2 |
| G Accessibility | – | 5 | 4 |
| H Performance | 1 | 1 | 5 |
| I Code hygiene | – | 1 | 3 |
| J Content | 1 | 2 | 4 |
| K Site-level | – | 3 | 6 |
| **Total** | **2** | **20** | **39** |

## Fix status — commit `3d1c836` (31 Oct 2026)

**All blockers and all bugs except J3 are fixed** (21 of 22). J3 needs client input. The 39 polish items are untouched.

| | Before | After |
|---|---|---|
| Weight on first paint (Edge, cache off) | 4558 KB | **1100 KB** |
| Weight after opening the builder (cumulative) | 19429 KB | **1285 KB** |
| `public/` | 32 MB | 6.4 MB (originals → `assets-src/`, git-ignored) |
| Lighthouse desktop Performance / A11y / Best Practices / SEO | 78 / 97 / 96 / 92 | **98 / 100 / 100 / 100** |
| LCP (Lighthouse) | 4.4 s | 1.1 s |
| Console on load (12 viewport × language runs) | favicon 404 | clean |
| Pricing assertions (`npm run test:pricing`) | 12/15 | 24/25 — the 1 open is B3 (polish) |

**How it was verified:**
- a headless-Edge script with 24 checks (all PASS):
  - A1 (844×390), A2 (768×1024 and 1024×768), A3;
  - B1, B2;
  - C1, C2 in the UI;
  - F1 push / back / forward / wheel / deep link;
  - G1–G5;
  - J1 (tel + WhatsApp text);
  - K1–K3;
- the original layout matrix, re-run at 1920×1080, 1366×768, 390×844 and 360×780.

**Still open:**
- **J3** — the Facebook/Instagram URLs and the WhatsApp number still need the client to confirm them.
- **Polish** — every polish item is untouched. Some notes on where they stand:
  - **H3:** the offer posters still load at idle, but they're now 744 KB in total, inside the budget.
  - **B3:** the reducer still has no phase guard on size/crust. Its assertion is kept and still fails, on purpose.

**Assumption:** the site URL used for canonical, `og:image` and the sitemap is `https://papajohns-rebrand.vercel.app`, set in `.env` → `VITE_SITE_URL`. Change it there if the real domain differs.

Evidence:
- `review-shots/fix-*.png`;
- `review-shots/after/` — the layout matrix after the fixes;
- `review-shots/lighthouse-desktop-after.json`.

**Finding format:** severity · file:line, then what happens · how to reproduce · proposed fix. Severity: **blocker** = fix before anyone outside the team sees it · **bug** = broken behaviour · **polish** = works, but rough.

---

## A. Layout & overlap

- ✅ `3d1c836` **A1 · bug · `src/components/Scene/Scene.css:242`**
  - **What:** on a landscape phone the dough collapses to **0×0 px** in building/baking/done. `--dough: min(54vw, 260px, calc(100dvh - header - sheet - 320px))` goes negative when the viewport is under ~440 px tall. The pizza, the product itself, disappears.
  - **Repro:** 844×390 touch → "ابدأ طلبك". See `probe-844x390-building.png`.
  - **Fix:** floor it with `max(140px, …)` and add a `(max-height: 500px) and (orientation: landscape)` layout with the dough beside the panel.
- ✅ `3d1c836` **A2 · bug · `src/components/BranchesMap/BranchesMap.css:22-25`**
  - **What:** between 761 and 1060 px the branch ticket switches to `right: 2%` and sits on top of the towel. It covers the Alexandria dot and half the map; the Delta and Giza dots stay reachable only by luck.
  - **Repro:** 768×1024 or 1024×768 → Branches → tap a dot → tap "مصر الجديدة". See `probe-ticket-768x1024.png` and `probe-ticket-1024x768.png`.
  - **Fix:** use the bottom-sheet mode up to 1060 px, or place the ticket under the towel instead of over it.
- ✅ `3d1c836` **A3 · bug · `src/components/Scene/Scene.css:187`**
  - **What:** the "↓" scroll hint (`bottom: var(--sp-3)`, 36 px) touches the bottom of the "ابدأ طلبك" CTA at 1366×768 (CTA bottom 721 px, hint top 720 px). In Firefox the two visibly overlap, because font metrics push the CTA lower.
  - **Repro:** 1366×768 idle. See `1366x768-ar-1-idle.png` and `firefox-1366x768-idle.png`.
  - **Fix:** move the hint into the intro flow under the CTA, or hide it when the CTA bottom is within 56 px of the viewport bottom.
- **A4 · polish · `src/components/ToppingsPanel/ToppingsPanel.css:37`**
  - **What:** at desktop widths of 1366 and below, the five category tabs wrap to two rows ("الخضار" drops down), pushing the chip grid down.
  - **Repro:** 1280×720 → building. See `1280x720-ar-2-building.png`.
  - **Fix:** `flex-wrap: nowrap` with horizontal scroll, or tighten tab padding below 1400 px.
- **A5 · polish · `src/components/OrderCard/OrderCard.css` (building)**
  - **What:** on 720–768 px tall desktops the receipt shows only ~3.5 topping rows in building and done. It scrolls with a fade but reads as cramped.
  - **Repro:** 1280×720 with the Super Papa preset. See `1280x720-en-5-done.png`.
  - **Fix:** put the meta block's date/time on one line, or collapse the meta block while building.
- **A6 · polish · `src/components/Scene/Scene.jsx:298` + `CursorFollower.css:6`**
  - **What:** the drag glove is rendered inside `.scene`, a sticky element with `z-index: 0` that forms its own stacking context. Its `z-index: 1000` therefore can't lift it above the header (z 100), so dragging a chip near the top edge hides the glove under the header.
  - **Repro:** drag a chip upward over the header.
  - **Fix:** render `CursorFollower` through a portal on `document.body`.
- **A7 · polish · `src/components/Scene/Scene.css:239-345`**
  - **What:** tablets (760–960 px) get the phone layout. On 768×1024 the dough is capped at 260 px, with large empty bands above the presets and above the panel.
  - **Repro:** 768×1024. See `768x1024-ar-1-idle.png` and `768x1024-ar-2-building.png`.
  - **Fix:** add a tablet tier with the dough around 360 px, a 2-row chip grid, and the receipt as a side card in landscape.
- **A8 · polish · `src/components/Scene/Scene.css:42-44`**
  - **What:** both side columns are `z-index: 5`, and the receipt comes later in the DOM. A chip dragged across the receipt column passes *under* the receipt.
  - **Repro:** drag a chip all the way to the opposite side.
  - **Fix:** give `.scene__side--start` `z-index: 6`, or raise the dragging chip via a portal.

## B. State machine (`usePizzaOrder` + dispatchers)

**Walkthrough passed with no stale UI:** idle → building → preset → clear → preset → size change → order → bake → done → order again → build → order again. Also verified clean:
- **Double-clicking "اطلب":** guarded by `phase` in `PLACE_ORDER`.
- **Clicking a placed topping during baking or done:** `interactive` is false there, so it's a no-op.
- **Sauce after "ابدأ من جديد":** fixed by the `generation` keys.

- ✅ `3d1c836` **B1 · bug · `src/components/Scene/Scene.jsx:70-77`**
  - **What:** `startOff`/`endOff` are recomputed from the *current* language on every render. Switching language mid-bake flips the oven to the other side, so the pizza and peel reverse direction mid-flight and peek in from the wrong edge.
  - **Repro:** order in Arabic, then press "English" within 1 s. See `probe-lang-switch-mid-bake-a.png`.
  - **Fix:** freeze the direction sign in a ref or state at `PLACE_ORDER`, and use it until `RESET`.
- ✅ `3d1c836` **B2 · bug · `src/hooks/usePizzaOrder.js:134-151`**
  - **What:** a preset adds its ingredients one every 120 ms, and the sauce arrives first, so "اطلب دلوقتي" enables at 120 ms. Ordering then calls `clearPresetTimers()`: the pizza bakes with only the first 1–3 ingredients but is charged the full preset price.
  - **Repro:** click "سوبر بابا", then immediately "اطلب دلوقتي".
  - **Fix:** on `placeOrder`, flush the pending preset ingredients first, or keep `canOrder` false while preset timers are pending.
- **B3 · polish · `src/hooks/usePizzaOrder.js:59-66`**
  - **What:** `SET_SIZE` and `SET_CRUST` have no phase guard (pricing assertion 12). The UI hides the controls after ordering, so this isn't reachable today, but the reducer accepts it.
  - **Repro:** `orderReducer({...done}, {type:"SET_SIZE", size:"large"})` changes `size`.
  - **Fix:** `if (state.phase !== "building") return state;`.
- **B4 · polish · `src/hooks/usePizzaOrder.js:76-77`**
  - **What:** "اطلب تاني" resets size and crust to medium/original, so a returning customer loses their choice.
  - **Repro:** choose Large + Pan → order → "اطلب تاني".
  - **Fix:** carry `size` and `crust` over in `RESET`.
- **B5 · polish · `src/components/BranchesMap/BranchesMap.jsx:153`**
  - **What:** with a ticket open, hovering another dot swaps the stickers to the new region while the ticket still shows the old area.
  - **Repro:** desktop → open the "التجمع" ticket → hover the Alexandria dot.
  - **Fix:** close the ticket in `open()` when the region changes.

## C. Pricing (`computeTotals` vs `priceTiers.js` / `pizzas.js`)

A throwaway script loaded the real modules through Vite's SSR loader and ran these assertions. Result: **12 passed, 3 failed**; the 3 failures are the deliberate edge-case probes.

| # | Assertion | Result |
|---|---|---|
| 1 | Empty builder total = 0 | ✅ 0 |
| 2 | 3 Cheese 2X (tier 2) + sauce, medium/original = 281 | ✅ |
| 3a/3b | 2-free rule: +2 extras = 281, +3 extras = 306 | ✅ ✅ |
| 4 | Included cheddar/gouda don't use free slots | ✅ 281 |
| 5 | Super Papa preset (tier 1) medium/original = 251 | ✅ |
| 6 | Margherita (tier 5) large cheese-stuffed = 369 | ✅ |
| 7a/7b | small + pan → crust falls back to original; price 208 | ✅ ✅ |
| 8a/8b | Pepperoni family = 500; Family 4×4 fixed 460 | ✅ ✅ |
| 9 | No sauce + 3 paid toppings = 0 | ❌ 25 |
| 10 | Margherita preset + pepperoni ≥ Pepperoni pizza (251) | ❌ 221 |
| 11 | Clear → base back to 3 Cheese 2X | ✅ 281 |
| 12 | SET_SIZE ignored after ordering | ❌ changes (see B3) |

- ✅ `3d1c836` **C1 · bug · `src/hooks/usePizzaOrder.js:96-112`**
  - **What:** the "pizza exists from the first sauce" rule only zeroes the *base*. Paid toppings still add up, so the receipt shows no base line but a total of 25 EGP. It's also reachable by removing the only sauce with × on a built pizza.
  - **Repro:** add Mozzarella, Pepperoni, Onion and Mushroom with no sauce.
  - **Fix:** `total = hasBase ? basePrice + extras : 0` (and mute the line prices until a sauce is added).
- ✅ `3d1c836` **C2 · bug · `src/hooks/usePizzaOrder.js:50-52, 101-103`**
  - **What:** a preset's `basePizzaId` and its tier stick for the rest of the build. A cheap preset can be edited into an expensive pizza: Margherita + pepperoni = 221 vs Pepperoni pizza 251. The reverse also happens: removing a preset's ingredients one by one with × keeps charging the higher tier.
  - **Repro:** preset "مارجريتا" → add Pepperoni → total 221.
  - **Fix:** once the toppings diverge from the preset's ingredients, fall back to `BUILDER_BASE_PIZZA_ID` pricing, or match the cheapest pizza that contains them.
- **C3 · polish · `src/components/OrderCard/OrderCard.jsx` (sizes)**
  - **What:** Family size is filtered out of the builder, although 14 pizzas carry a `familyPrice` in the data.
  - **Repro:** the size chips show only صغير/وسط/كبير.
  - **Fix:** product decision. Offer عائلي on presets that have a `familyPrice` (original crust only).

## D. RTL / LTR

Verified correct in both directions:
- logical properties throughout (the physical ones in the map, timer and cursor follower are deliberate and documented);
- phone number, order number and timer readout marked `dir="ltr"`;
- carousel and lightbox arrows flip (← → mapped by direction);
- the receipt grid follows the page direction;
- branch addresses are pinned `lang="ar" dir="rtl"` in English.

- **D1 · polish · `src/components/AnimatedNumber/AnimatedNumber.jsx:9`, `BranchesMap.jsx:114`, `OrderCard.jsx:83`, `offers.js:16`**
  - **What:** Arabic mode mixes two numeral systems. Prices, the total and the order number use Latin digits, while the receipt date and time, "٢٠ منطقة" and "اشتري ٢ وخد ١" use Arabic-Indic digits.
  - **Repro:** Arabic → building → compare the receipt date with the total.
  - **Fix:** pick one system (Latin, matching the official posters) and format with `ar-EG-u-nu-latn`.
- **D2 · polish · `src/components/LangToggle/LangToggle.jsx:6-10`**
  - **What:** the visible "English" / "العربية" text has no `lang` attribute, so screen readers pronounce "English" with the Arabic voice. The aria-label is a hardcoded English sentence (see I2).
  - **Repro:** NVDA or VoiceOver on the toggle.
  - **Fix:** `<span lang="en">English</span>` / `<span lang="ar">العربية</span>` and an aria-label from `strings`.
- **D3 · polish · `src/components/BranchTicket/BranchTicket.jsx:74`**
  - **What:** the external-link arrow "↗" doesn't mirror in RTL (it should point "↖").
  - **Repro:** Arabic → branch ticket.
  - **Fix:** choose the arrow by `isRtl`, or use a CSS-flipped icon.

## E. Responsiveness

Matrix, run in both languages, covering idle, building, the mobile sheet, baking, done and the four sections:

| Viewport | Hero fits 100dvh | Overlaps/cuts | Notes |
|---|---|---|---|
| 1920×1080 | ✅ | none | |
| 1366×768 | ✅ | hint touches CTA (A3) | tabs wrap (A4) |
| 1280×720 | ✅ | none | tabs wrap (A4), receipt ~3.5 rows (A5) |
| 768×1024 | ✅ | branch ticket covers map (A2) | phone layout, lots of dead space (A7) |
| 390×844 | ✅ | none (the open sheet covers the builder by design) | |
| 360×780 | ✅ | none | E1–E3 |
| 844×390 (landscape) | ❌ dough 0 px | A1 | |
| 930×820 | ✅ | none | desktop header + phone scene (I4 breakpoints) |

- **E1 · polish · `src/components/Quality/Quality.css`**
  - **What:** at 360×780 in English the Quality page content is 759 px, taller than the 724 px under the header, so it scrolls inside the page.
  - **Repro:** 360×780, `?lang=en`, Quality. See `360x780-en-8-quality.png`.
  - **Fix:** shrink the image to 180 px under 400 px wide, or put the image beside the lines.
- **E2 · polish · `src/components/PresetsBar/PresetsBar.css` (`-webkit-line-clamp: 1` on mobile)**
  - **What:** on phones the three "Chicken Ranch – …" presets all truncate to "تشيكن…" / "Chicke…", so they can't be told apart (their thumbnails are identical too, see J7).
  - **Repro:** 360×780 → building. See `360x780-en-2-building.png`.
  - **Fix:** short display names (e.g. "رانش مدخّن") or two-line names.
- **E3 · polish · `src/components/ToppingsPanel/ToppingsPanel.css:80`**
  - **What:** at 360 px the category tab row is cut ("Vegg…") with no fade or arrow, so it isn't obvious that it scrolls.
  - **Repro:** 360×780, `?lang=en` → building.
  - **Fix:** reuse the `ScrollArrows` fade mask on the tab row.

## F. Scrolling (section pager)

Verified:
- one page per wheel gesture, with a 750 ms eased animation;
- the keyboard (↑ ↓ PgUp PgDn Space Home End) pages;
- wheel over the receipt list or the presets strip scrolls those, not the page;
- the wheel is ignored while the Lightbox is open;
- reduced motion jumps instantly;
- the deep links `/#menu`, `/#quality` and `/#branches` land exactly on their section on load.

- ✅ `3d1c836` **F1 · bug · `src/lib/pager.js:73-78`** (used by `Header.jsx:41,57`, `Footer.jsx:36`, `Scene.jsx:291`)
  - **What:** section links call `preventDefault()` and never update the URL. The address bar never shows `#menu`, so there's nothing to share, and browser back/forward doesn't move between sections; it leaves the site or jumps to an old load.
  - **Repro:** click "المنيو" → `location.hash === ""` → Back.
  - **Fix:** `history.pushState(null, "", "#" + id)` in `goToSection`, plus a `popstate` listener that calls `goToPage(index of hash)`.
- **F2 · polish · `src/hooks/useSectionPager.js:8, 69-73`**
  - **What:** the 150 ms inertia guard re-arms the pager if a momentum tail pauses for more than 150 ms. In synthetic tests, wheel events 170–250 ms apart turned two pages. This didn't reproduce with a mouse, and no trackpad was available.
  - **Repro:** a fast trackpad flick on macOS.
  - **Fix:** re-arm only after ≥ 300 ms of wheel silence, or once `|deltaY|` starts rising again.
- **F3 · polish · `src/hooks/useSectionPager.js:35-41, 88-106`**
  - **What:** ↑ and ↓ are taken over even while focus is inside the builder (topping tabs, chips, presets). A keyboard user moving inside the builder gets thrown to the next page.
  - **Repro:** Tab to a topping chip → ↓.
  - **Fix:** skip paging when `activeElement` is inside `.scene` or a `[role=tablist]`.

## G. Accessibility

Verified:
- every control is a real `<button>`/`<a>`/`<select>`;
- `aria-pressed` on chips, sizes and presets; `aria-expanded` on burger, dots and the receipt handle;
- the pizza image has a role and label, and decorative images use `alt=""`;
- muted text on the marble passes (#5c5555 on ≈#ebe7e2 = 5.9:1), as do "Free" green on white (5.4:1) and red on white (5.9:1);
- reduced motion is covered: MotionConfig `user`, the global CSS kill-switch, FlourDust hidden, the pager jumps.

- ✅ `3d1c836` **G1 · bug · `src/styles/base.css` (no global rule)**
  - **What:** there is no brand focus ring. Header links, the CTA (`.btn`), LangToggle, the topping and menu tabs, and the Lightbox buttons fall back to the browser's 1 px dark outline (measured `rgb(16,16,16) 1px`), which is nearly invisible on the marble.
  - **Repro:** Tab from the top of the page. See `probe-focus-cta.png`.
  - **Fix:** `:focus-visible { outline: 3px solid var(--pj-red); outline-offset: 2px; }` in base.css.
- ✅ `3d1c836` **G2 · bug · `src/components/Lightbox/Lightbox.jsx:19-41`**
  - **What:** `aria-modal` is set but focus isn't trapped. After 2 Tabs, focus leaves the dialog and lands on the hidden page behind it.
  - **Repro:** Offers → open a poster → Tab ×3.
  - **Fix:** trap Tab between the first and last button and keep `inert` on `<main>` while open.
- ✅ `3d1c836` **G3 · bug · `src/components/BranchTicket/BranchTicket.jsx:31-43`**
  - **What:** the ticket is `role="dialog"`, but focus isn't moved into it or returned afterwards. The mobile sheet isn't modal: no `aria-modal`, no focus move, and the page scrolls behind the scrim (measured 3376 → 2976).
  - **Repro:** 390×844 → Branches → tap "التجمع" → swipe.
  - **Fix:** focus the close button on open, restore focus on close, set `aria-modal` and `data-scroll-locked` in sheet mode.
- ✅ `3d1c836` **G4 · bug · `src/components/Header/Header.jsx:87-94`**
  - **What:** the mobile menu doesn't close on Esc or on a tap outside, and focus isn't moved into it.
  - **Repro:** 390×844 → burger → Esc (stays open) → tap the page (stays open).
  - **Fix:** Esc and outside-pointerdown listeners while `open`, and focus the first link.
- ✅ `3d1c836` **G5 · bug · `src/components/Header/Header.css:93`**
  - **What:** white "19277" on `--wa-green` (#25d366) is **1.98:1** (WCAG needs 4.5:1). Lighthouse flags it.
  - **Repro:** Lighthouse `color-contrast`.
  - **Fix:** use the `--wa-green-dark` background (#128c4b, ≈4.3:1, needs bold ≥ 18.66 px) or a darker #0e7a3f; or dark text on the green.
- **G6 · polish · `src/components/Header/Header.jsx:82`, `src/components/Offers/Offers.jsx:37`**
  - **What:** the accessible name doesn't contain the visible text (WCAG 2.5.3): the phone link is named "اتصل بالخط الساخن" without "19277", and offer cards omit the visible "عرض". Lighthouse flags both.
  - **Repro:** Lighthouse `label-content-name-mismatch`.
  - **Fix:** include the visible text in the aria-label, or drop the aria-label.
- **G7 · polish · `src/styles/base.css:125`**
  - **What:** the disabled CTA renders its instruction "ابدأ بالصوص الأول" at 45% opacity, which is **2.32:1**. Disabled controls are exempt from WCAG contrast, but this text is the only hint on what to do next.
  - **Repro:** building with no sauce.
  - **Fix:** style the disabled state as an outlined button with full-contrast text instead of using opacity.
- **G8 · polish · `src/components/ToppingsPanel/ToppingsPanel.jsx:18-33`, `src/components/MenuSection/MenuSection.jsx:24-38`**
  - **What:** `role="tab"` without the tablist keyboard pattern: no ←/→ between tabs and no roving `tabIndex`.
  - **Repro:** Tab into the tabs → ← →.
  - **Fix:** implement roving tabindex with arrow keys, or drop the tab roles and keep plain toggle buttons.
- **G9 · polish · `src/components/Pizza/Pizza.jsx:134, 198`**
  - **What:** placed toppings are removable only with a pointer (a click on a `div`). A keyboard path exists via the receipt "×", so this isn't blocking.
  - **Repro:** keyboard only.
  - **Fix:** none required; document it, or give the layers `role="button"` and `tabIndex={-1}` with the receipt as the primary path.

## H. Performance

Bundle: one chunk, `index.js` 458 KB (147 KB gz) and CSS 51 KB (10.5 KB gz). Pizza pieces do **not** re-mount on state changes: their keys are a stable `${generation}-${id}` plus the piece index.

- ✅ `3d1c836` **H1 · bug · `index.html` + `src/components/Pizza/Pizza.jsx:211`**
  - **What:** **4.5 MB** loads on first paint and LCP is 4.4 s (Lighthouse desktop; 1.9 s on an uncapped local run). The LCP element is `dough-raw.png`, 2.2 MB, drawn at 276–420 px. It isn't preloaded and has no WebP/AVIF version or `srcset`.
  - **Repro:** Lighthouse, or `review-shots/lighthouse-desktop.json`.
  - **Fix:** export 840 px WebP/AVIF (≈60–120 KB), `<link rel="preload" as="image" fetchpriority="high">`, `srcset` at 420/840.
- ✅ `3d1c836` **H2 · blocker · `src/components/PresetsBar/PresetsBar.jsx:48-49`**
  - **What:** entering the builder downloads **19.4 MB / 41 images**. Every preset thumbnail is a full `<Pizza still>` built from the same 1–1.8 MB layer PNGs plus `dough-baked.png` (2.5 MB), all rendered at **47–64 px**. On Egyptian mobile data this takes tens of seconds and a large share of a small data plan.
  - **Repro:** DevTools Network, cache disabled → "ابدأ طلبك".
  - **Fix:** ship a pre-rendered 128 px WebP thumbnail per preset (≈8 KB each) and use downsized layer/piece assets (≤ 840 px) for the main pizza.
- **H3 · polish · `src/components/Offers/Offers.jsx:40`**
  - **What:** all 7 offer posters (~2 MB) download at idle despite `loading="lazy"`: the Offers page sits right below the fold, within the browser's lazy-load margin.
  - **Repro:** Network on load. The largest idle images are offer posters.
  - **Fix:** mount the poster `<img>` only after an IntersectionObserver fires for `#offers`, or use 600 px WebP versions (≈60 KB).
- **H4 · polish · `public/` — images over 400 KB vs their rendered size:**

  | File | KB | Natural | Rendered (max) |
  |---|---|---|---|
  | pizza/dough-baked.png | 2474 | 1184×1159 | 420 px (64 px in presets) |
  | box/lid-outer.png | 2285 | 1060×1033 | ≈470 px |
  | pizza/dough-raw.png | 2222 | 1166×1135 | 420 px |
  | toppings/buffalo-layer.png | 1846 | 1254×1254 | unused (see J7) |
  | toppings/pizzaSauce-layer.png | 1822 | ≈1150 | 330 px (50 px in presets) |
  | ui/timer.png | 1814 | 1254×1254 | 200 px |
  | toppings/bbq-layer.png | 1573 | ≈1150 | 330 px |
  | toppings/mozzarella-layer.png | 1388 | 1150×1200 | 320 px |
  | toppings/gouda-layer.png | 1372 | ≈1150 | 320 px |
  | toppings/cheddar-layer.png | 1317 | ≈1150 | 320 px |
  | toppings/smokedCheese-layer.png | 1281 | ≈1150 | 320 px |
  | box/lid-inner.png | 1112 | 804×799 | ≈470 px |
  | toppings/ranch-layer.png | 1046 | ≈1150 | 330 px |
  | box/base-inner.png | 900 | 849×749 | ≈470 px |
  | toppings/cream-layer.png | 856 | ≈1150 | 330 px |
  | offers/Rolls-Squad-Box-…jpg | 569 | 800×1132 | 260 px card / ≈520 px lightbox |
  | offers/Defenders-KV-…jpg | 412 | 800×1132 | 260 px card / ≈520 px lightbox |

  Downscale to 2× the rendered size (≤ 840 px for the pizza/box, 400 px for the timer) and convert to WebP. `public/` is 32 MB today; toppings alone are 15.8 MB.
- **H5 · polish · `src/components/Scene/Scene.jsx:243`**
  - **What:** `PresetsBar` isn't memoised. Every Scene render (each topping toggle, drag start/end, bake step) re-renders ~20 thumbnail pizza trees (~1000 nodes).
  - **Repro:** React Profiler → toggle a topping.
  - **Fix:** `memo(PresetsBar)`, and pass a stable `onSelect` (it already is) and `activeId`.
- **H6 · polish · `src/components/Scene/Scene.jsx:171-175`**
  - **What:** infinite animations keep running while the hero is covered by the stacked pages: the JS-driven framer "breathe" (rAF every frame), plus the CSS flour dust, scroll hint and branch-dot pulses.
  - **Repro:** scroll to Branches → Performance panel shows continuous rAF.
  - **Fix:** pause with an IntersectionObserver / `document.visibilityState`, or make "breathe" a CSS animation.
- **H7 · polish · `src/**` (framer-motion imports)**
  - **What:** a single 458 KB chunk; framer-motion's full `motion` is the bulk.
  - **Repro:** `npm run build`.
  - **Fix:** `LazyMotion` + `m`, and lazy-load the below-fold sections and the Lightbox.

## I. Code hygiene

Verified: every component has `Name.jsx` + `Name.css`; no hex/rgb/hsl in `src/components`; no TODO/FIXME; no `react-router` or other removed-module leftovers; `oxlint` exits 0.

- ✅ `3d1c836` **I1 · bug · `README.md:18, 25-29, 49-54, 58-63, 19-20`**
  - **What:** the README describes a project that no longer exists:
    - `scrollToSection.js`, `useSectionWheel` and `scroll-snap` / `.scene-snap` (all removed);
    - menu data as "sample" and branches as a "placeholder governorates list";
    - offers as "7 red cards".
  - It also omits `useSectionPager`, `lib/pager`, `useHorizontalScroller`, `ScrollArrows`, `Lightbox`, `BranchTicket`, `BranchesMap`, `scripts/fetch-menu-images.mjs`, `public/menu/` and `public/offers/`.
  - **Repro:** read the README.
  - **Fix:** rewrite the scroll, structure and assets sections.
- **I2 · polish · `src/components/LangToggle/LangToggle.jsx:6, 8`, `src/components/Footer/Footer.jsx:10, 16`**
  - **What:** UI strings live outside i18n: the `aria-label={"Switch to " + next}` sentence and the "English"/"العربية" labels. The "Facebook"/"Instagram" labels are brand names, so acceptable.
  - **Repro:** grep.
  - **Fix:** move them into `strings.common` / `strings.nav`.
- **I3 · polish · dead code:**
  - unused string keys `menu.promotions`, `menu.pizzas`, `builder.baking`;
  - `PHASES` export (`usePizzaOrder.js:11`);
  - `pizzas.js:13` `image: /menu/pizzas/<id>.png`, pointing at files that don't exist and never rendered;
  - unused tokens `--box-kraft-dark`, `--fs-3xl`, `--ink-veil`, `--pj-cream`, `--timer-track` (`tokens.css`);
  - `menu.js` `remote` URLs, used only by the fetch script (fine, but say so in the comment).
  - **Fix:** delete them, or mark them as script-only.
- **I4 · polish · duplicates and drift:**
  - `SPREAD_CATEGORIES` is defined twice (`Pizza.jsx:22`, `toppings.js:19`);
  - the zig-zag paper-edge CSS is duplicated (`OrderCard.css`, `BranchTicket.css`);
  - **9 different breakpoints** (420/482/720/760/900/960/1060/1100) and 4 hand-rolled `matchMedia` queries (`BranchesMap.jsx:89`, `ToppingChip.jsx:8`, `useSectionPager.js:5`, `pager.js:56`). For example, the header goes mobile at 900 but the scene at 960 (see the 930×820 shot).
  - **Fix:** export the shared constant, add a `.paper-edge` utility, and define breakpoint tokens plus one `useMedia` hook.

## J. Content

- ✅ `3d1c836` **J1 · blocker · `src/components/OrderCard/OrderCard.jsx`, `src/hooks/usePizzaOrder.js:68-70, 88-90`**
  - **What:** checkout is simulated. "اطلب دلوقتي" generates a random 4-digit order number, plays the bake, stamps "في الطريق" and says "هتوصل خلال 30–45 دقيقة". Nothing is sent anywhere, so a public visitor will believe a pizza is coming.
  - **Repro:** place any order.
  - **Fix:** before any public link, either label it as a demo, or make the final step "اطلب على واتساب / اتصل 19277" with the order summary prefilled (`wa.me/201065801252?text=…`).
- ✅ `3d1c836` **J2 · bug · `src/data/toppings.js:13-16`**
  - **What:** `EXTRA_TOPPING_PRICE = 25` is marked "مؤقت … لحد ما العميل يأكد" (temporary until the client confirms), but every "+25" in the receipt presents it as a real price.
  - **Repro:** add a 3rd paid topping.
  - **Fix:** get the real price from the client, or hide paid extras until it's confirmed.
- ⏳ **J3 · bug · `src/data/contact.js:4-6`**
  - **What:** the Facebook and Instagram URLs were guessed, never verified. The WhatsApp number `201065801252` was provided but isn't printed on any official material we have (the posters show only 19277).
  - **Repro:** open the links.
  - **Fix:** confirm all three with the client.
- **J4 · polish · invented copy:**
  - section subtitles ("عروض بابا جونز للّمة والعزومات", "أكتر من بيتزا — اختار اللي يكمّل طلبك", "بابا جونز قريب منك في محافظات كتير");
  - the Arabic offer names ("بابا بيرينجز", "كومبو بابا سينجل", "بابا ديو"), where the posters are English-only;
  - all English menu names;
  - the 3 Quality lines, paraphrased from the official site;
  - the Quality image, which is the dough render rather than a real photo.
  - **Fix:** client copy review.
- **J5 · polish · `src/data/offers.js:5-9`**
  - **What:** three posters were mapped by what the poster says, not by filename:
    - Defenders-KV → Papa Double;
    - Lebro-KV → Papa Duo;
    - PJ-Valantine → Papa Single Combo.
  - **Fix:** confirm these campaigns are still current.
- **J6 · polish · `src/data/branches.js`**
  - **What:**
    - شبرا، العبور، طنطا and المنصورة have no address and fall back to "call 19277";
    - Dokki and Mohandessin sit in "Giza" as instructed, though one Mohandessin branch is actually in Zamalek;
    - the map coordinates are approximate, and the Giza dot is deliberately offset.
  - **Fix:** get the four missing addresses from the client.
- **J7 · polish · `public/toppings/buffalo-layer.png`, `src/data/pizzas.js`**
  - **What:**
    - `buffalo-layer.png` has now arrived, but it's a 1254² **RGB image with no alpha**, so it would paint an opaque square. Buffalo and its "Bacon & Spicy Buffalo" preset stay hidden.
    - Cheese Burger stays hidden (no burger-sauce layer).
    - The three "Chicken Ranch –" presets have identical ingredients, so they look identical.
  - **Fix:** ask for a transparent buffalo PNG; give the Chicken Ranch variants distinguishing toppings or merge them.

Hotline: **19277 everywhere** in `src` (header, receipt, ticket, footer, `tel:` links). `contact.js` and the README agree, and `index.html` has no number. ✅ WhatsApp: `https://wa.me/201065801252` in one place. ✅

## K. Site-level / outside the page

Lighthouse 13.6, desktop preset, against `vite preview` on `localhost:4173` — so no CDN, compression or HTTP/2. JSON in `review-shots/lighthouse-desktop.json`.

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| **78** | **97** | **96** | **92** |

FCP 0.5 s · LCP 4.4 s · TBT 30 ms · CLS 0 · total weight 7.1 MB. Failing audits: LCP; color-contrast (G5); errors-in-console (the favicon 404); robots-txt (K2); label-content-name-mismatch (G6).

- ✅ `3d1c836` **K1 · bug · `index.html`, `public/`**
  - **What:** there is no favicon set at all, so `/favicon.ico` 404s on **every** page load. That 404 is the only console error at all 12 viewport/language runs in Edge.
  - **Needed (from `public/Logo/`):** the logo is white, so every icon needs the red badge (`#c8102e`) behind it:
    - `favicon.ico` (32 px)
    - `favicon.svg`
    - `apple-touch-icon.png` (180 px)
    - `icon-192.png`
    - `icon-512.png` (+ a maskable variant)
    - `site.webmanifest`: name "بابا جونز مصر", short_name "بابا جونز", `theme_color` #c8102e, `background_color` #fff8ef, `display` standalone, `dir` rtl, `lang` ar, plus the icons.
  - **Fix:** generate the set and link it in `<head>`.
- ✅ `3d1c836` **K2 · bug · `public/` + `vercel.json`**
  - **What:** there's no `robots.txt` or `sitemap.xml`. The SPA fallback serves `index.html` for `/robots.txt`, so Lighthouse reports "robots.txt is not valid (21 errors)".
  - **Fix:** add `public/robots.txt` (Allow all, with a `Sitemap:` line) and a one-URL `sitemap.xml` with `hreflang` alternates for `?lang=en`.
- ✅ `3d1c836` **K3 · bug · `index.html:5-8`, `src/i18n/LangContext.jsx:23-31`**
  - **What:** `lang`/`dir` switch correctly on toggle (verified), but `<title>` and `<meta name="description">` are static Arabic: `/no/such/path?lang=en` renders an English page with an Arabic title. The `<head>` is also missing:
    - `viewport-fit=cover`
    - `canonical`
    - `robots`
    - `og:title`, `og:description`, `og:image`, `og:url`, `og:locale` ar_EG + `og:locale:alternate` en_US
    - `twitter:card` summary_large_image
    - the manifest and apple-touch-icon links
  - **Fix:** set `document.title` and the description per language in the `LangContext` effect, and add the static tags with an **absolute** `og:image` URL.
- **K4 · polish · social preview**
  - **What:** no `og:image` exists.
  - **Fix:** generate a 1200×630 card from the hero: the marble from `bg/table.jpg`, the baked pizza centred, the red logo badge top-start and "اعملها على ذوقك" + 19277. Save it as `public/og/og-ar.jpg` (+ `og-en.jpg`) and reference it with the full `https://` URL.
- **K5 · polish · fonts (`index.html:9-13`)**
  - **What:** Google Fonts CSS is render-blocking. The 9 requested weights (Cairo 400/600/700/800/900, Poppins 400/600/700/800) all match weights used in the CSS, so the list is correct. `display=swap` produces visible FOUT on the hero headline, which jumps from Segoe UI/Tahoma to Cairo 800.
  - **Fix:** self-host woff2 subsets (Arabic + Latin) and `preload` Cairo 800 for the headline, or keep Google Fonts and add `<link rel="preload" as="style">`.
- **K6 · polish · preload**
  - **What:** neither `bg/table.jpg` (272 KB, full-page background) nor `dough-raw.png` (the LCP image) is preloaded.
  - **Fix:** `<link rel="preload" as="image" href="/bg/table.jpg">` and a preload with `fetchpriority="high"` for the downsized dough (see H1).
- **K7 · polish · deep links / 404 (`vercel.json`)**
  - **What:** verified that `/#menu`, `/#branches`, `/#quality`, `/?lang=en` and an unknown path (`/no/such/path?lang=en`) all render the page. `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}` is still correct: Vercel serves real files before rewrites. Unknown paths return a 200 soft-404.
  - **Fix:** optional — redirect unknown paths to `/` or add a `noindex` for them.
- **K8 · polish · headers (list only, not added)**
  - **Proposed `vercel.json` `headers`:**
    - `X-Content-Type-Options: nosniff`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
    - `X-Frame-Options: SAMEORIGIN` (or CSP `frame-ancestors 'self'`)
    - a CSP allowing `fonts.googleapis.com` / `fonts.gstatic.com`
    - `Cache-Control: public, max-age=31536000, immutable` for `/assets/*`
- **K9 · polish · misc**
  - **What:** there's no `<noscript>` message, so the page is blank without JS. ✅ The tab title is real (not "Vite + React"), and there's no leftover `vite.svg`.
  - **Console:** Edge 130-class headless shows **only** the favicon 404, with no JS errors or React warnings in any run. Firefox renders correctly (`firefox-1366x768-idle.png`), but its console couldn't be captured headless. Chrome and Safari aren't installed on this machine, so they weren't tested.
  - **Fix:** add a `<noscript>` line with 19277 + WhatsApp.

---

## Screenshot index (`review-shots/`)

- `<w>x<h>-<ar|en>-<n>-<state>.png` for each viewport in E. The states:
  - `1-idle`, `2-building`, `3-sheet-open` (touch only), `4-baking`, `5-done`
  - `6-offers`, `7-menu`, `8-quality`, `9-branches`, `10-footer`
- `probe-*.png`:
  - landscape: `844x390-idle`, `844x390-building`
  - branch ticket: `ticket-768x1024`, `ticket-1024x768`
  - breakpoint gap: `930x820-building`
  - language switch mid-bake: `lang-switch-mid-bake-a`, `-b`, `-done`
  - focus: `focus-cta`
- `firefox-1366x768-idle.png`
- `lighthouse-desktop.json`
