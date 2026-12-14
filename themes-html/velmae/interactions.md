# Velmae interactions (M6)

HTML = themes-html/velmae/html on a local server. Canvas = theme 169655369798, preview frame in Preview mode (in Select mode Canvas swallows all clicks), read-only evals. Canvas intercepts every `a[href]` click (preventDefault + navigate), so JS must not bail on `event.defaultPrevented` for link triggers.

| Behaviour | HTML | Canvas | Result |
|---|---|---|---|
| Search overlay opens from header icon, no navigation | opens, URL unchanged, Esc closes | opens, URL unchanged, typing "serum" shows 4 real products, Esc closes | PASS |
| Search suggestions | `/search/suggest.json` | 404 in Canvas, falls back to parsing `/search?q=` cards | PASS (fallback) |
| Localization auto-submit | `change` on select submits the form, Update button hidden | select present, Update button hidden; submit itself cannot be sent in Canvas (`/localization` blocked) | PASS HTML, PARTIAL Canvas |
| Footer language option | n/a (demo) | options English and Tiếng Việt | PASS |
| Cart drawer | opens from header bag (click and Enter), URL unchanged | was FAIL: Canvas stops the click on a link. Fix: JS turns the bag link into a button (href kept in data-cart-href, no-JS keeps the link). Opens in Canvas Preview mode | PASS |
| Mobile menu (390) | was missing in HTML (theme-only edit, rule M2). Ported button, dialog, CSS, JS to 63 pages. Opens, X closes, aria-expanded flips | button and dialog exist in the theme; open at 390 not run (Canvas frame is desktop) | PASS HTML, NOT RUN Canvas |
| Accordions (details) | toggles | toggles | PASS |
| Quick view | opens from card trigger | trigger and dialog present, open not run | PASS HTML, NOT RUN Canvas |
| Wishlist heart | `aria-pressed` toggles | button present, toggle not run | PASS HTML, NOT RUN Canvas |
| Ingredients show full list (PDP) | toggles clamp, label flips | same JS, not run | PASS HTML, NOT RUN Canvas |

## Gate run 2026-12-11 (HTML, Chrome 9022, own tab)

| Behaviour | HTML | Result |
|---|---|---|
| Filter and sort opens as a drawer (right on desktop, left under 681px), backdrop, inside the viewport at 320 to 1920 | opens, closes on backdrop and Esc, no JS needed (details) | PASS |
| Tick every filter checkbox (33 in the mock) | `checked` stays true after 300 ms, URL unchanged, no flash | PASS |
| "Show N products" | count updates in place while ticking; the button applies (mock filters cards by type, price, shade, stock; Shopify submits `filter.*`) | PASS |
| Search overlay, cart drawer, quick view, wishlist heart, mobile menu (390), accordion, ingredients toggle, localization select | all open or toggle without leaving the page | PASS |
| JS off (sandboxed iframe, no allow-scripts) | bestsellers shows the first panel only; shoppable video is a plain list, no hidden cards | PASS |

## Missing store data: dimmed state (homepage)

| Behaviour | HTML | Result |
|---|---|---|
| Homepage block whose store data is missing (announcement, hero subtitle, shoppable video, programs, promise, reviews) | HTML shows full demo data, so `.blko-vm-dim` is never set here. Liquid always renders the same layout with neutral Shopify placeholders and skeleton bars (no product, price or claim) on a faded, inert copy (`opacity .35`, grayscale, `aria-hidden`, `inert`; snippet `vm-dim-gate` is the single switch). Never hidden | PASS |
