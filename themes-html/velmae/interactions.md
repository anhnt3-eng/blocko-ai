# Velmae interactions (M6)

HTML = themes-html/velmae/html on a local server. Canvas = theme 169655369798, preview frame, read-only evals. Canvas intercepts every `a[href]` click (preventDefault + navigate), so JS must not bail on `event.defaultPrevented` for link triggers.

| Behaviour | HTML | Canvas | Result |
|---|---|---|---|
| Search overlay opens from header icon, no navigation | opens, URL unchanged, Esc closes | opens, URL unchanged, typing "serum" shows 4 real products, Esc closes | PASS |
| Search suggestions | `/search/suggest.json` | 404 in Canvas, falls back to parsing `/search?q=` cards | PASS (fallback) |
| Localization auto-submit | `change` on select submits the form, Update button hidden | select present, Update button hidden; submit itself cannot be sent in Canvas (`/localization` blocked) | PASS HTML, PARTIAL Canvas |
| Footer language option | n/a (demo) | options English and Tiếng Việt | PASS |
| Cart drawer | opens from header bag | was FAIL (click prevented, bail). Fixed in a70088e (no defaultPrevented check). Not re-measured after sync | PASS HTML, retest pending Canvas |
| Mobile menu (390) | was missing in HTML (theme-only edit, rule M2). Ported button, dialog, CSS, JS to 63 pages. Opens, X closes, aria-expanded flips | button and dialog exist in the theme; open at 390 not run (Canvas frame is desktop) | PASS HTML, NOT RUN Canvas |
| Accordions (details) | toggles | not run | PASS HTML, NOT RUN Canvas |
| Quick view | opens from card trigger | trigger and dialog present, open not run | PASS HTML, NOT RUN Canvas |
| Wishlist heart | `aria-pressed` toggles | button present, toggle not run | PASS HTML, NOT RUN Canvas |
| Ingredients show full list (PDP) | toggles clamp, label flips | same JS, not run | PASS HTML, NOT RUN Canvas |
