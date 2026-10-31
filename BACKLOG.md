# Backlog: Papa John's Egypt rebrand

**What this is:** every review finding that is still open after the final polish pass (`polish: final pass + backlog`).

**Status of everything else:** see [REVIEW.md](REVIEW.md) (first review) and [REVIEW-2.md](REVIEW-2.md) (pre-demo review).

**Id prefixes:**
- `R-` = REVIEW.md;
- `#n` = REVIEW-2.md polish number;
- `B-`, `D-`, `E-`, `G-`, `I-`, `J-`, `L-` = the REVIEW-2 section of that polish item.

**Format:** id · what · why deferred.

## Needs a product or content decision

- **R-J3** · The Facebook/Instagram URLs and WhatsApp numbers in `data/contact.js` are unconfirmed; `creditWhatsapp` equals the order line. · Only the client can confirm them.
- **R-J4 / R-J5 / R-J6** · Copy that was written for the site (Quality text, offer blurbs, branch area wording). · The client must approve or replace it.
- **R-J7** · The three Chicken Ranch pizzas share identical ingredients; Cheese Burger is hidden. · These depend on the client's menu data, not code.
- **R-C3** · The Family size is filtered out of the builder. · Product decision: Family exists only for some pizzas, at fixed prices.
- **J-43 (ETA part)** · The demo receipt still says "هتوصل خلال 30–45 دقيقة" next to "طلب تجريبي". · Wording decision: keep it as flavour, or drop it. The demo label itself is fixed.
- **R-D1 (remainder)** · The official offer name "اشتري ٢ وخد ١" keeps Arabic-Indic digits (everything the app generates is now Latin). · It's the published offer name, so the client chooses.
- **R-A7 / #15** · Tablets (768–960px) get the phone layout, with the dough capped at 260px. · A tablet layout is a design task, not a polish fix.
- **#20** · Full-page screenshots show empty sections, because entrances are `whileInView`. · Option: render the final state for automation (`navigator.webdriver`). It's a choice about capture tools, not users.
- **#48** · Lighthouse "agentic browsing" (no `llms.txt`). · Optional; decide if the client wants it.

## Changes behaviour (kept out of the polish pass)

- **R-B4 / #4** · "اطلب تاني" resets size and crust to medium/original. · It would change what "order again" means.
- **B-7 / #7** · Ordering while the chef's hand is still placing a recipe makes the remaining toppings pop on instantly. · The fix is to wait for the hand or keep the CTA busy, which changes order timing.
- **R-F2 / #18** · A mouse wheel spun continuously (events more than 150ms apart) pages once per notch, so it can pass العروض. · Re-tested: trackpad inertia (16–40ms) lands correctly. Making the wheel "one page per gesture" changes paging behaviour.
- **R-F3 / #19** · ↑/↓ page the site while focus is on builder buttons. · Changing key handling inside the builder changes keyboard behaviour.
- **#13** · Cut angles aren't mirrored when a shared pizza is replayed in the other language, so slices cross different pieces. · It needs a share-format change (inline-relative angles), plus migration of v1 links.
- **#49** · A max-topping link (12 toppings) replays in about 14s (typical links take 9–11s). · It needs a shorter stagger for big recipes, which changes the replay's pacing.
- **#12** · During a replay with a language switch, the presets arrows and fades use the live direction. · Replay-only edge case; needs a scroller refactor.

## Accessibility (no visible change for most users)

- **R-G8** · `role="tab"` (topping tabs, menu tabs) without arrow-key / roving-tabindex behaviour.
- **R-G9** · Removing a topping by clicking it on the dough is pointer-only (the receipt × is the keyboard path).
- **#26** · The desktop branch ticket traps Tab but isn't `aria-modal`.
- **#27** · The focusable menu track has no accessible name.
- **G-23 (map dots)** · Lighthouse mobile `target-size` still flags the branch-map dots: Cairo's dots sit closer than 24px. · A hit area would overlap the neighbours; it needs a map layout change (spread or cluster the dots).

These aren't visible in a demo, so they were ranked below the client-visible items; each is small.

## Performance

- **#28 / R-K5** · Self-host and subset the four font families (13 weights) and preload Cairo 700/900. · The stylesheet is already non-blocking (REVIEW-2 #7); this is a further, larger task.
- **#29 / R-H3** · Offer posters are served at 800px into ~150px slots (Lighthouse estimates ~620 KB savings). · Needs a 400w variant in the `npm run images` pipeline, plus `srcset`.
- **#30 / R-H6** · The idle "breathe" animation keeps running when the hero is off-screen. · Invisible; small CPU cost.
- **R-H5** · `PresetsBar` isn't memoised. · Cheap now; no measurable gain.
- **#50 (follow-up)** · The snapshot is capped at 3× DPR / 1024px. · Fine for current phones; revisit if lids get bigger.

## Code hygiene (section I)

- **#35** · Some components style other components' classes (contextual overrides).
- **#36** · Raw values instead of tokens: `0.6875rem`, `gap: 6px`, the journey's `270·k` magic number.
- **#37 / R-I3** · Unused strings `menu.promotions`, `menu.pizzas`, `builder.baking`.
- **#38 / R-I3** · Unused export `PHASES`; unused `image` path in `pizzas.js`.
- **#39 / R-I3** · Unused tokens `--pj-red-soft`, `--pj-cream`, `--ink-veil`, `--timer-track`, `--fs-3xl`.
- **#40 / R-I4** · `SPREAD_CATEGORIES` is defined 3×; the WhatsApp SVG and the zig-zag CSS are duplicated; hand-rolled `matchMedia` in 3 places.
- **#41 / R-I4** · Breakpoints overlap: the pager uses `min-width: 960`, the scene `max-width: 960`, the header 900.
- **#42** · Stale comments (`PresetsBar.jsx` "buffalo unavailable", `Pizza.jsx` `available`, an orphaned "REVIEW A3" in `Scene.css`).

None of these is visible; they were left for a refactor pass so this pass didn't touch unrelated files.

## Other

- **#2 / R-A5** · On short desktop screens in `done` (1280×609), the receipt's item list can collapse to zero rows. · The actions win by design; a one-line "N مكونات" summary needs a measured fallback.
- **#51** · The scooter flips direction at each curve apex. · Subjective; reads fine at 1366.
- **#54** · "انسخ اللينك" fails silently without clipboard access (http or blocked permission). · Needs a fallback UI (select the URL in an input); production is https.
- **#8 / #9 / #10** · Share-link decoding edge cases: the hidden Cheese Burger base is accepted, `45--90` decodes an empty cut as 0°, and a stray `%` in the name rejects the link. · Crafted links only; there are tests to add with the fix.
- **R-A4** · The desktop topping grid wraps unevenly for long category lists.
- **R-A8** · Both side columns are `z-index: 5`; a dragged chip can't leave its column's stacking context (not visible in testing).
- **R-E1** · At 360×780 in English the Quality page is 35px taller than the area under the header and scrolls inside.
- **R-K7** · Unknown paths render the page; optionally redirect to `/` or add `noindex`.
- **R-K8** · Security headers in `vercel.json` (nosniff, referrer policy, permissions policy) aren't added.
- **R-K9** · No `<noscript>` message (without JS the page shows the static dough only).
