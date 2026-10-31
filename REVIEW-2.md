# Review 2 (pre-demo): status

**What this was:** a final pass before the client demo. It re-ran sections A–K of [REVIEW.md](REVIEW.md) and added L (new-feature robustness), M (bundle) and N (demo readiness). It found 0 blockers, 7 bugs and 54 polish items.

**Testing method:**
- real viewports: 1366×657, 1280×609, 1920×945, 768×1024, 390×844, 360×780, 844×390;
- AR and EN;
- Lighthouse desktop and mobile.

**Full write-up** (repro, evidence, measurements): git history, `9f21a5d:REVIEW-2.md`.

**Open items:** all live in **[BACKLOG.md](BACKLOG.md)**.

**Demo script:** README → "Demo script".

**Fix commits:**
- `ae4876c` fix: REVIEW-2 bugs + bundle split;
- `polish: final pass + backlog`.

Legend: ✅ fixed · 📋 open → backlog · 🤝 needs the client.

## Results at a glance

| | Before review | Now |
|---|---|---|
| Lighthouse desktop (Perf / A11y / BP / SEO) | 91 / 100 / 100 / 100 · LCP 1.7s | 100 / 100 / 100 / 100 · LCP 0.6s |
| Lighthouse mobile | 76 / 97 / 100 / 92 · LCP 5.0s | 90+ / 97+ / 100 / 100 · LCP ≈ 2.6s |
| First-load JS (raw / gzip) | 505.8 / 161.6 kB, one chunk | 364.5 / 119.4 kB + lazy chunks |
| Pricing and state assertions | 51/52 | 66/66 |

The latest Lighthouse figures are in the commit message of `polish: final pass + backlog`.

**The five pre-checks:**

| # | Claim | Verdict |
|---|---|---|
| 0.1 | Posters missing after the journey | Capture artifact (a real visit is fine). Landscape had a real entrance bug → bug 6 ✅ |
| 0.2 | "وصلت" far from the house; receipt left alone | Confirmed → bug 4 ✅, polish 1 ✅ |
| 0.3 | Chalk too faint | Confirmed (1.4–1.8:1) → bug 5 ✅ (≥ 3.4:1) |
| 0.4 | Presets strip clipped at 1366 | Not reproduced at 4 desktop sizes |
| 0.5 | Whole page in English | Done; no untranslated UI text |

## Bugs (7): all ✅ `ae4876c`

| # | Bug | Fix |
|---|---|---|
| 1 | Replay not locked (a recipe click hijacked it) | Reducer `replaying` flag ignores user actions; scene `inert`; pager keys blocked |
| 2 | Crafted share link blanked the page | Names cut by code points; `encodePizza` can't throw; ErrorBoundary around the Scene |
| 3 | Name used as both pizza and sender | Wording picked by name type (`isPizzaName`) |
| 4 | "وصلت!" far from the house; arrival scene tiny at 1920 | Anchored above the roof at 2×; the scene scales with the viewport (75% of the height at 1920) |
| 5 | Chalk 1.4–1.8:1 on marble | 55% ink edge, 7px under a 3px white stroke; labels 1.3× |
| 6 | Landscape: العروض never entered | Every `whileInView` uses `IN_VIEW` (any pixel, 12% in) |
| 7 | LCP 1.7s desktop / 5.0s mobile | Static dough shell in `index.html`; React mounts after the shell's LCP; non-blocking fonts |

## Polish (54)

| # | Item | Status |
|---|---|---|
| 1 | Receipt alone during the journey | ✅ `ae4876c` (fades out, back on RESET) |
| 2 | Short desktop `done`: item list collapses | 📋 [backlog](BACKLOG.md#other) |
| 3 | Size/crust after ordering (assertion 12) | ✅ `ae4876c` |
| 4 | "اطلب تاني" drops size/crust | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| 5 | Two quick "اقطع" presses lose a cut | ✅ final pass (in-flight cuts queued) |
| 6 | Snapshot failure stalls a replay; cached rejection | ✅ final pass |
| 7 | Ordering while the hand works pops toppings | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| 8, 9, 10 | Share-decode edge cases | 📋 [backlog](BACKLOG.md#other) |
| 11 | Journey ignored the frozen direction | ✅ final pass |
| 12 | Presets scroller direction during a replay + language switch | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| 13 | Cut angles not mirrored across languages | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| 14 | Landscape `done`: sheet covers the box | ✅ final pass (collapsed sheet = bar only) |
| 15 | Tablet layout | 🤝 [backlog](BACKLOG.md#needs-a-product-or-content-decision) |
| 16 | Identical Chicken Ranch labels | ✅ `ae4876c` (`shortName`) |
| 17 | Phone category tabs: no scroll hint | ✅ final pass (end fade when overflowing) |
| 18 | Wheel/flick carries past العروض | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass): trackpad OK, wheel pages per notch |
| 19 | ↑/↓ page inside the builder | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| 20 | Full-page captures show empty sections | 📋 [backlog](BACKLOG.md#needs-a-product-or-content-decision) |
| 21 | Focus lost on phase change | ✅ final pass (next control when focus was lost) |
| 22 | "وصلت" not announced | ✅ `ae4876c` (`role="status"`) |
| 23 | Touch targets under 44px | ✅ final pass (hit areas; done buttons 44px) |
| 24 | Pizza label "click to remove" in every phase | ✅ final pass |
| 25 | Sliced pizza had no accessible image | ✅ final pass (`role="img"` + slice count) |
| 26 | Branch ticket not `aria-modal` | 📋 [backlog](BACKLOG.md#accessibility-no-visible-change-for-most-users) |
| 27 | Menu track has no name | 📋 [backlog](BACKLOG.md#accessibility-no-visible-change-for-most-users) |
| 28 | Self-host fonts | 📋 [backlog](BACKLOG.md#performance) |
| 29 | Poster `srcset` | 📋 [backlog](BACKLOG.md#performance) |
| 30 | Breathe animation runs off-screen | 📋 [backlog](BACKLOG.md#performance) |
| 31 | Unused `react-router-dom` | ✅ final pass (uninstalled) |
| 32, 33, 34 | Rule exceptions undocumented (non-transform animations, hover colour transitions, physical CSS) | ✅ documented in README → "Rules" |
| 35–42 | Code hygiene (cross-component CSS, raw values, dead strings / exports / tokens, duplicates, breakpoints, stale comments) | 📋 [backlog](BACKLOG.md#code-hygiene-section-i) |
| 43 | Demo label hidden in the phone bar | ✅ final pass ("طلب تجريبي" badge); ETA wording → 🤝 backlog |
| 44 | Journey tag "اطلب تاني" after a replay | ✅ final pass (same label as the receipt) |
| 45 | "2 شرايح" after one cut | ✅ final pass ("شريحتين") |
| 46 | `pizzaLabel` in non-interactive phases | ✅ final pass (same as 24) |
| 47 | Language toggle name ≠ visible text | ✅ final pass |
| 48 | `llms.txt` | 📋 [backlog](BACKLOG.md#needs-a-product-or-content-decision) |
| 49 | Max-topping replay takes 14s | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| 50 | Snapshot soft on DPR-3 phones | ✅ final pass (resolution × DPR, cap 1024) |
| 51 | Scooter flips at curve apexes | 📋 [backlog](BACKLOG.md#other) |
| 52 | `/#%` throws in the pager | ✅ final pass |
| 53 | No error boundary | ✅ `ae4876c` |
| 54 | Copy link fails silently without clipboard | 📋 [backlog](BACKLOG.md#other) |
