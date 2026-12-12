# Velmae conversion notes (phase 1 and 2)

Source: `themes-html/velmae/html` (63 pages). Dialect: Canvas (no sections/, no JSON templates).

## Page to template map
| HTML page | Template | Phase |
|---|---|---|
| index | index | 1 |
| collection, collection-* (7) | collection | 1 |
| product, product-* (10) | product | 1 |
| set | product.set | 1 |
| cart | cart (+ cart.drawer for the drawer) | 1 |
| search | search | 1 |
| 404 | 404 | 1 |
| gift-card | product.gift-card (+ gift_card for the recipient page) | 1 |
| journal, article-* (6) | blog, article | 2 |
| login, register, account | customers/login, customers/register, customers/account | 2 |
| policy-* (4) | policy wrapper in layout | 2 |
| about, faq, contact, refer, refill, shade-finder, shades, store-locator, order-tracking, whats-in-it, guarantee, planet, pro, recycling, student, events, affiliates, promotions, accessibility, legal, wishlist, sitemap | page.<name> (or page) | 2 |

## Shared pieces phase 2 must reuse
- Layout chrome blocks: vm-announcement, vm-header, vm-mega-menu, vm-footer, vm-offers, vm-cookie, vm-popup, vm-search-overlay, vm-quick-view, vm-cart-drawer, vm-notify (all called from layout/theme.liquid).
- Snippets: blko-vm-product-card (the one card), blko-vm-price, blko-vm-rating, blko-vm-shade-chips, blko-vm-icon, blko-vm-button, blko-img-url (images via Shopify Files), vm-asset (CSS/JS loader, browser dedupe), vm-url (html stem to route), seo-meta, json-ld-*.
- Port new page parts with the same method: copy the HTML part, slot data, keep classes.

## Deviations
- Header, mega menu and footer links are static (vm-url maps stems to routes); menus are not read yet.
- No Section Rendering API in Canvas: cart refresh fetches `cart` or `cart?view=drawer`.
- Webp are not in assets/: all images come from Shopify Files through blko-img-url and files-manifest.json. Only lifestyle images are shipped.
- Quick view and search suggest degrade: no section fetch, markup is present, data JS not adapted.
- Review list is built by assets/blko-vm-reviews-feed.js from the Blocko proxy; shade and skin filter fields are guesses (r.shade, r.skin_type).
- Cart page shows the offers bar (not in the HTML page). collection-sets has no separate sets-builder part. Gift card recipient page has no QR.
- vi translated by an agent, review once.
- Settings defaults are not applied by Canvas: every setting has `| default:`.

## JS mapping
| HTML | Liquid theme |
|---|---|
| blko-vm-demo.js (mock data) | not shipped; replaced by `blko-vm-base.js` + live Liquid data |
| blko-vm-demo-data.json | not shipped |
| all other CSS/JS | byte-identical flat copy in assets/ (except below) |

## JS diverged (allowed by M2)
| File | Change |
|---|---|
| blko-vm-cart.js | bag refresh fetches `<root>cart` (page) or `<root>cart?view=drawer` (drawer) and picks `[data-bag-content]`, no `?sections=` |
| blko-vm-base.css | `.blko-vm-rating-value` rule added in the HTML copy too (check 16), kept byte-identical |
| blko-vm-reviews-feed.js | new file, feed from `/apps/blocko/*` (phase 1; builds the `blko-vm-pdp-review-*` markup, so parity check 1 lists those classes) |
| blko-vm-c-wishlist.js | replaces blko-vm-wishlist-main.js: reads saved handles, fetches product cards from the store, strings from `data-t-*` |
| blko-vm-c-feeds.js | new file, phase 2 feeds from `/apps/blocko/*` (account, refer, store locator, order tracking) |
| blko-vm-finder-quiz.js | strings (`Question n of m`, results, sold out, add to bag) read from `data-t-*`, English fallback; edited in the HTML source and re-copied |

## Phase 2: page to template map
| HTML page | Template | Block(s) |
|---|---|---|
| journal | blog | vm-journal-index |
| article-* (6) | article | vm-article-reading (custom.products = featured products) |
| login, register | customers/login, customers/register | vm-login-main, vm-login-register |
| account | page.account (+ customers/account); header icon goes to /pages/account when `customer` is set | vm-account-main |
| policy-* (4) | `/policies/*` through layout (`request.page_type == 'policy'` renders snippet vm-policy) | vm-policy |
| about, faq, contact, whats-in-it, guarantee, planet, pro, recycling, student, events, affiliates, promotions, refer, refill, shade-finder, shades, store-locator, order-tracking, wishlist, sitemap, accessibility, legal | page.<handle> | vm-<handle>-* blocks |
| plain page | page | vm-page-body (admin body; on designed templates only when its `show` setting is on) |
| collection-sets | collection (handle `sets` adds vm-sets-builder) | vm-sets-builder |
| soft-cover-concealer compare slider | product | vm-product-compare (needs custom.on_skin and custom.arm_swatches) |

## Known gaps (phase 2)
- Order tracking shows only Ordered and Shipped steps.
- Referral link is null until the proxy returns one: the invite block hides.
- vi locale was written by agents: needs human review.
- Product handle missing in a hardcoded card list: its `<li>` is skipped.
- Parity script limits accepted: check 3 maps login/register/journal/article-* stems to page.* (not customers/*, blog, article); blko-vm-cookie.css (loaded only when the cookie block is on) and blko-vm-demo.js (mock, not shipped) flagged on every page; 2a product webp come from store media; check 1 lists `blko-vm-pdp-review-*` (built by blko-vm-reviews-feed.js).

## Unused HTML images
Product media (packshots, on-skin, swatches, shade images) come from the store's product data, not from the theme. List: see `themes-data/velmae/files-manifest.json` for shipped files; the rest are store product images (41 files, all `blko-vm-<product>--*.webp`).

## Classes not in Liquid
- blko-vm-events__chips: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__date: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__day: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__empty: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__kind: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__month: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__past: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__pulse: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__row--full: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__row--past: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__status: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-events__status--few: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-pp-chip: HTML-only, demo events with dates, kinds, seats-left status and a past list; Liquid lists only events the merchant types in theme settings (plain rows), no invented dates or availability
- blko-vm-promotions-code: HTML-only, demo promo code tile (KITBACK8, $8); codes are a claim, the merchant states offers through settings
- blko-vm-promotions-code__value: HTML-only, demo promo code tile (KITBACK8, $8); codes are a claim, the merchant states offers through settings
- blko-vm-promotions-tile--code: HTML-only, demo promo code tile (KITBACK8, $8); codes are a claim, the merchant states offers through settings
- blko-vm-promotions-progress: HTML-only, demo free-shipping progress bar with a $45 threshold; the real threshold bar lives in the cart (vm-cart-offers, setting)
- blko-vm-recycling-parts: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part--back: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part--bin: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part--waste: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part__bin: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part__no: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part__what: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-part__where: HTML-only, demo per-product part list (materials and which bin); invented material claims, the Liquid guide shows steps only
- blko-vm-recycling-form__select: HTML-only, demo "how many empties" bands inside the mail-back form; the mail-back promise is dropped (C105), the real form stays a plain contact form
- blko-vm-affiliates-kit__item: HTML-only, demo kit contents list; Liquid shows the real products as shots (affiliates-kit__shot)
- blko-vm-affiliates-kit__list: HTML-only, demo kit contents list; Liquid shows the real products as shots (affiliates-kit__shot)
- blko-vm-affiliates-kit__note: HTML-only, demo kit contents list; Liquid shows the real products as shots (affiliates-kit__shot)
- vm-ib--inline: HTML-only, inline figure injected inside the policy prose; policy bodies are the merchant text, never edited
- blko-vm-components-index: HTML-only, HTML-only preview boards (components index, ?states pickers)
- states-grid: HTML-only, HTML-only preview boards (components index, ?states pickers)
- states-heading: HTML-only, HTML-only preview boards (components index, ?states pickers)
- states-label: HTML-only, HTML-only preview boards (components index, ?states pickers)
- states-page: HTML-only, HTML-only preview boards (components index, ?states pickers)
- vm-page-states: HTML-only, HTML-only preview boards (components index, ?states pickers)
Only classes built by JS (review list) are absent from Liquid. Check 1 of parity lists them.

## Store claims and demo content (2026-12-11)
- Claims come from Store rules settings, blank by default, blank hides: free_shipping_threshold, shipping_fee, shade_swap_days, sample_kit_credit, gift_threshold, gift_product. Used by announcement (home only), offers panel, cart bar, footer promise, product trust list, home promise.
- Home reviews read Judge.me metafields (`judgeme.reviews_grid` on the shop, else `judgeme.review_widget_data` per product); no review text lives in the theme. Rating stars fall back to Judge.me when `reviews.rating` is empty.
- Header and footer show the store name when no logo is set. Mega menu and search overlay read real collections and products. Footer, header and offers links to designed pages show only when the page exists.
- Product page blocks hidden until the product has the data: claims (custom.claims or custom.results), how to use (custom.application_steps or how_to_use), faq (custom.faq), ingredients (custom.ingredients or key_ingredients), picker (a Shade option), pairs with (custom.pairs_with), bundle offer (product prep-and-tint-set), compare (custom.on_skin and arm_swatches), reviews score (reviews metafields or Judge.me).
- Designed program pages (guarantee, refer, promotions, recycling, student, pro, affiliates, events, planet, refill, whats-in-it and others) still carry Velmae brand copy: they render only on a page the merchant creates with that template suffix.

## Run 3: pages follow store data (audit fixes)

Parity after the fix pass: fails 1, 2a, 3, 4a, 6c, 8. 2a and 3 are the accepted ones. The others come from store data replacing demo data and are accepted:
- 1 class coverage: program blocks that now drop demo-only markup (events list, affiliates kit list) when the store has no data.
- 4a image_picker fallback: block image settings are blank by default; blank hides the figure and its grid column (no demo image).
- 6c settings.* defined: block-level settings (`block.settings.image`, `block.settings.collection`) are read through the checker's pattern.
- 8 default handles: vm-url keeps generic page/collection cases; callers gate on pages[...] / collections[...].
Optional lookups of a collection named bestsellers remain in search overlay, 404 and empty cart; each falls back to collections.all.
Claims (free shipping, swap days, events, tiers, commission, student/pro percent) are blank by default and come from theme settings.

Footer payments: the HTML now shows labelled outline icons (Visa, Mastercard, Amex, PayPal, Apple Pay, Shop Pay) instead of grey rects. The Liquid footer renders the store's real payment types with `payment_type_svg_tag`; any difference in the payment list is accepted (store data replaces demo data). Parity result unchanged.

## Optional features (not installed on this store)

Listed in themes-data/velmae/optional.json. The HTML and the Liquid blocks/templates stay in the repo (1:1 map). The install and sync for a store without the app/product fit leave these files out: shade finder, shades guide, shoppable video (makeup only); pro, student, events, guarantee, planet, recycling, refill, order tracking, affiliates (no app in Blocko). Links to them in kept blocks render only when the page exists (`pages['handle'] != blank`). Locale keys stay in en/vi (unused keys, no render effect). Canvas 169655369798: 326 files before, 263 after (63 optional files removed).

## Removed 2026-12-11

Loyalty (rewards page, points, redeem, launcher) and accessibility (page and widget) are removed from Velmae by the user. They will load through an external script, so the theme keeps no Liquid, CSS or mount point for them. Alt text, focus and contrast stay part of every block.

## Run 4 (2026-12-12): redesigned HTML ported
- 30 new components ported as blocks: generic page frame (vm-page-hero, icon-row, image-band, next-links, feature, qa, page-rich, page-rail; copy comes from locale keys through the `copy` setting, images from image_picker only, blank hides), vm-form, vm-empty, vm-hub, vm-record, vm-routine, vm-soldout, vm-builder, vm-reviews-hub, vm-order-journey (real steps only), vm-address-book, and the Blocko app blocks (bundle-qty, bundle-fbt, subscribe, cart-upsell, referral, blog, chat dock, product-offers, cart-apps) through /apps/blocko only.
- Not ported on purpose: vm-preview and vm-page-states (HTML-only `?states` pickers), mock.json, demo JS, blko-vm-components-index.css. Loyalty and accessibility stay removed; the merchant enables the Joy and Avada Accessibility widgets as app embeds (bottom-right stays free).
- 24 new page templates (page.<stem>.liquid). list-collections reads real collections (the HTML demo handles are not used). Product page: native selling-plan fieldset only when the product requires a plan; optional plans come from vm-app-subscribe.
- Diverged JS: blko-vm-cart.js, blko-vm-quick-view.js (no Section Rendering API), blko-vm-c-*.js, blko-vm-reviews-feed.js, blko-vm-c-apps.js, blko-vm-c-address-book.js (proxy / Liquid data).
- Icons: sprite inlined once after <body> (snippet vm-icons-sprite), vm-ic emits `#i-name`.
- Accepted parity fails: 1 (events/affiliates demo-only markup, JS-built classes, components-index), 2a (images come from Files), 3 (mock JS and HTML-only JS not shipped), 4a (blank image hides), 6c (block-level settings), 8 (vm-url generic cases).
