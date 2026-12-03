# fizzpop build notes (INTERNAL ONLY, noindex)

## Layout
- `src/_layout.html` page shell. `src/<page>.html` = front matter + body sections (no `<main>`, no header/footer).
- `html/_partials/*.html` shared partials (announcement, header, mobile-menu, cart-drawer, newsletter, footer, cookie-bar). Edit a partial, rebuild all.
- `catalog.json` products, variety packs, collections. `assets/tokens.css`, `theme.css`, `theme.js`, `img/` + `img/images.json`.
- Output `html/<page>.html` is generated. Never edit it by hand.

## Build
`python3 build.py` (all) or `python3 build.py faq contact` (some). Then `python3 -I ~/.claude/skills/theme-html-first/scripts/check_theme.py .`

## Adding a page
Create `src/<name>.html` (file name from standards.md):
```
---
title: 30-60 chars incl. brand
description: 70-160 chars
canonical: <name>.html
og_image: img/hero-cans-armful.webp   (optional, path under assets/)
og_alt: alt text for og image          (optional)
newsletter: false                      (optional, hides the newsletter block)
jsonld:
  {"@context":"https://schema.org","@type":"FAQPage", ...}   (indented lines = one JSON doc, object or array)
---
<section class="blko-section">...</section>
```
Needed JSON-LD: collection BreadcrumbList; product Product+Offer+AggregateRating (only with real rating data) + BreadcrumbList; article Article+BreadcrumbList; faq FAQPage. Home already has Organization+WebSite.
Exactly one `<h1>` per page, no heading skips. Pages needing an h1 banner: use `.blko-page-head`.

## Macros (in src or JSON-LD)
- `{{base}}` site base URL. `{{asset:img/x.webp}}` -> `../assets/img/x.webp`.
- `{{u:<unsplash-id>:<width>}}` Unsplash URL (id without `photo-`). Check with `curl -sI` -> 200 first.
- `{{card:slug}}`, `{{card:slug:eager}}`, `{{cards:a,b,c}}` product/pack card from catalog.json (slugs = `slug` field). `{{price:slug}}` -> $35.99.
- `{{partial:name}}`. `{{title}}`, `{{description}}`, any front-matter key.
- Header/mobile nav get `aria-current="page"` automatically.

## Rules
- Colors only `var(--color-*)`/`var(--flavor-*)` from tokens.css; no hex in src or theme.css. Spacing `--space-*`, type `--text-*`.
- Class prefix `blko-`. Every `<img>`: alt, width, height; `loading="lazy"` below the fold; hero uses `fetchpriority="high"`.
- One primary CTA per block, price beside it, `data-track="cta-<block>-<action>"`. No fake reviews or scarcity: use only facts from content-map.md.
- Product links: `product.html?h=<handle>`; collection filters `collection.html?c=<collection-handle>` / `?vibe=`.
- Add to cart: `<button data-add="handle" data-title data-pack data-price data-img>`; opens drawer; stored in localStorage.

## Component inventory (theme.css)
Layout: `blko-container`, `-section` (`--tint`, `--pop`), `-section__head`, `-grid` (`--2/3/4`), `-split` (`__pic`, `__txt`, `--pop`), `-stack`, `-cluster`, `-center`, `-sr`, `-skip`.
Type/CTA: `-eyebrow`, `-btn` (`--light --ghost --sm --block`), `-link`, `-cta-row`, `-cta-price`, `-cta-note`, `-prose`, `-page-head`.
Chrome: `-announce`, `-header`, `-logo`, `-nav`, `-iconbtn`, `-count`, `-burger`, `-overlay`, `-drawer` (`--left`, `__head/__body/__foot/__row`), `-ship-bar`, `-line`, `-cart-empty`, `-menu-list`, `-footer`, `-cookie`, `-newsletter`.
Hero: `-hero` (`__in`, `__pic`), `-chip` (`--a --b`), `-bubbles`.
Content: `-facts`, `-pcard` (`data-flavor`, `__media/__body/__title/__blurb/__row/__price`), `-badge` (`--soldout`), `-tile` (`__label`), `-steps`, `-tabs` (`__list/__btn/__panel`) + `-panel`, `-bignum`, `-acc` (`__item/__btn/__panel`), `-card`, `-pill`, `-table`, `-breadcrumb`, `-pagination`, `-rating`.
Forms: `-field` (`has-error`, `__err`), `-input`, `-select`, `-textarea`, `-inline-form`, `-alert` (`--ok --err`), `-switch` (`__track`), `-qty`.
JS hooks (theme.js): `data-blko-open="<id>"`, `data-blko-close`, `data-blko-tabs`, `.blko-acc__btn[aria-controls]`, `data-blko-toggle="<id>"`, `data-blko-qty`, `form[data-blko-form]` + sibling `[data-blko-ok]`/`[data-blko-err]`, `data-blko-cookie`.

## Images
Product cans `img/can-<slug>.webp` (560w), packs `img/pack-<slug>.webp`, alt photos `img/alt-<slug>.webp` (800w, 16 flavors, see `catalog.json` `image_alt_file`), `hero-cans-armful.webp`, `group-stack.webp`. Log every new image in `assets/img/images.json`.
Catalog gaps: no per-can sugar in source data (use "5g or less"); gift card and Pineapple Paradise (no local photo) excluded; MINIs have no own photo.
