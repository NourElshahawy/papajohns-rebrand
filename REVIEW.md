# Review 1: status

**What this was:** the first full review (A layout · B state · C pricing · D RTL/LTR · E responsive · F scrolling · G accessibility · H performance · I hygiene · J content · K site-level). 2 blockers, 20 bugs, 39 polish.

**Full write-up** (what, repro, fix for every item): git history, `a4888ce:REVIEW.md` (`git show a4888ce:REVIEW.md`).

**Open items:** all live in **[BACKLOG.md](BACKLOG.md)**.

**Later review:** [REVIEW-2.md](REVIEW-2.md).

**Fix commits:**
- `3d1c836` fix: review blockers and bugs;
- `ae4876c` fix: REVIEW-2 bugs + bundle split;
- `polish: final pass + backlog`.

Legend: ✅ fixed · 📋 open → backlog · 🤝 needs the client.

## Blockers and bugs (22)

| Id | Severity | Status |
|---|---|---|
| H2, J1 | blocker | ✅ `3d1c836` |
| A1, A2, A3 | bug | ✅ `3d1c836` |
| B1, B2 | bug | ✅ `3d1c836` |
| C1, C2 | bug | ✅ `3d1c836` |
| F1 | bug | ✅ `3d1c836` |
| G1, G2, G3, G4, G5 | bug | ✅ `3d1c836` |
| H1 | bug | ✅ `3d1c836` |
| I1 | bug | ✅ `3d1c836` |
| J2 | bug | ✅ `3d1c836` |
| K1, K2, K3 | bug | ✅ `3d1c836` |
| J3 | bug | 🤝 [backlog](BACKLOG.md#needs-a-product-or-content-decision): social URLs and WhatsApp numbers to confirm |

## Polish (39)

| Id | What | Status |
|---|---|---|
| A4 | Category tabs wrap to two rows at ≤ 1366 | 📋 [backlog](BACKLOG.md#other) |
| A5 | Short desktops: few receipt rows | ✅ actions pinned (`fix: primary action always visible`); list collapse → 📋 #2 |
| A6 | Drag glove under the receipt (stacking) | ✅ CursorFollower portalled |
| A7 | Tablets get the phone layout | 📋 [backlog](BACKLOG.md#needs-a-product-or-content-decision) |
| A8 | Both side columns `z-index: 5` | 📋 [backlog](BACKLOG.md#other) |
| B3 | Size/crust change after ordering | ✅ `ae4876c` (assertion 12 passes) |
| B4 | "اطلب تاني" resets size/crust | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| B5 | Ticket stays open when the region changes | ✅ final polish pass |
| C3 | Family size not in the builder | 🤝 [backlog](BACKLOG.md#needs-a-product-or-content-decision) |
| D1 | Two numeral systems in Arabic | ✅ generated numbers are Latin, plus "1984" (final pass); offer name → 🤝 backlog |
| D2 | Language toggle `lang` / name | ✅ final polish pass (REVIEW-2 G-47) |
| D3 | "↗" not mirrored in RTL | ✅ final polish pass |
| E1 | 360×780 EN Quality scrolls inside | 📋 [backlog](BACKLOG.md#other) |
| E2 | Chicken Ranch presets indistinguishable | ✅ `ae4876c` (`shortName`) |
| E3 | Phone category tabs: no scroll hint | ✅ final polish pass (fade) |
| F2 | Wheel inertia re-arms the pager | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass): trackpad fine, wheel pages per notch |
| F3 | ↑/↓ page inside the builder | 📋 [backlog](BACKLOG.md#changes-behaviour-kept-out-of-the-polish-pass) |
| G6 | Accessible name ≠ visible text | ✅ fixed before REVIEW-2 |
| G7 | "ابدأ بالصوص الأول" at 2.32:1 | ✅ final polish pass (hint style, 7.3:1) |
| G8 | Tabs without the arrow-key pattern | 📋 [backlog](BACKLOG.md#accessibility-no-visible-change-for-most-users) |
| G9 | Remove-on-dough is pointer-only | 📋 [backlog](BACKLOG.md#accessibility-no-visible-change-for-most-users) |
| H3 | Posters download at idle | 📋 [backlog](BACKLOG.md#performance) (#29 srcset) |
| H4 | Images over 400 KB | ✅ image pipeline (`npm run images`): none left over 400 KB |
| H5 | `PresetsBar` not memoised | 📋 [backlog](BACKLOG.md#performance) |
| H6 | Animations run while covered | 📋 [backlog](BACKLOG.md#performance) |
| H7 | One 458 KB chunk | ✅ `ae4876c` (LazyMotion + lazy chunks: first-load JS 119 KB gz) |
| I2 | UI strings outside i18n | ✅ fixed before REVIEW-2 |
| I3, I4 | Dead code; duplicates and drift | 📋 [backlog](BACKLOG.md#code-hygiene-section-i) |
| J4, J5, J6 | Copy written for the site | 🤝 [backlog](BACKLOG.md#needs-a-product-or-content-decision) |
| J7 | Buffalo / Ranch trio / Cheese Burger | ✅ buffalo; the rest → 🤝 backlog |
| K4 | No `og:image` | ✅ `public/og/og-image.jpg` |
| K5 | Render-blocking fonts | ✅ non-blocking (`ae4876c`); self-hosting → 📋 [backlog](BACKLOG.md#performance) |
| K6 | No preload for LCP / background | ✅ preloads + static dough shell (`ae4876c`) |
| K7 | Unknown paths render the page | 📋 [backlog](BACKLOG.md#other) |
| K8 | Security headers | 📋 [backlog](BACKLOG.md#other) |
| K9 | No `<noscript>` | 📋 [backlog](BACKLOG.md#other) |
