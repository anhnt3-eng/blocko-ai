# fizzpop Canvas port: phase 1 contract

Phase 1 = layout, shared chrome, shared snippets, assets, settings, locale. Phase 2 builds `templates/*.liquid` on top of this.
Dialect rules: no `sections/`, no JSON templates, no `{% stylesheet %}`/`{% javascript %}`. Templates compose `{% block 'name', kw: v %}{% endblock %}`. Schema `default` is not applied: every block assigns its own defaults. No `{x}` inside `{{ }}` strings, no multi-line strings in `{% liquid %}`.

## Naming
- Blocks and snippets: `blko-<name>` for blocks, bare name for snippets. Child blocks `parent--child`.
- CSS classes unchanged (`blko-*`). Locale keys `blko.<area>.<key>`, used with the `t` filter. Add new keys to `locales/en.default.json` (phase 2 owns its areas).
- Brand name is always `shop.name`. Free shipping amount = `settings.free_shipping_threshold` (whole units, default 70). Subscription percent = `settings.subscription_percent`. Never hardcode either in copy.
- Product metafields read: `custom.flavor` (token such as berry, citrus, cola, pack: sets `data-flavor` on cards; when empty `snippets/flavor-token` guesses from the handle), `custom.bg_color` (optional color metafield: `snippets/product-bg` prints `--blko-pbg`, CSS uses `var(--blko-pbg, var(--flavor-<token>))`; the 14 `--flavor-*` colors are theme settings `flavor_*`, printed by `theme-styles`), `custom.tagline`, `custom.fiber_g`, `reviews.rating`, `reviews.rating_count`.

## Layout (`layout/theme.liquid`)
Renders in this order: `seo-meta`, favicon, `theme-styles`, base CSS, `content_for_header`, Organization + WebSite(SearchAction) JSON-LD on `index`; body: skip link, announcement, header, mobile menu, cart drawer, search drawer, accessibility, `<main id="main">`, footer, loyalty launcher, chat, cookie bar, `#blko-config` JSON, base JS, beacon (`{{ shop.secure_url }}/apps/blocko/beacon.js`).
- Policy pages (`request.page_type == 'policy'`): layout wraps `content_for_layout` in `.blko-pol` (side nav from `shop.policies`, TOC from policy.js). Policy CSS/JS auto-loaded. No template needed. Do not add another h1.
- Toggles: `settings.show_chat`, `show_loyalty`, `show_accessibility`, `show_cookie`.
- `layout/password.liquid`: noindex, password form, loads tokens.css + theme.css only.
- Per-page assets: at the TOP LEVEL of a template (not inside a block) write
  `{% assign page_css = 'pdp.css,extra-system.css' %}` and `{% assign page_js = 'faq.js' %}` (comma lists). The layout prints them. Same trick for SEO: `{% assign seo_title = '...' %}`, `seo_description`, `seo_image` (image object).
- Base CSS always loaded: tokens, theme, blocko-apps, loyalty, cart, search, a11y, wishlist. Base JS: theme, blocko-apps, loyalty, search, a11y, wishlist.
- noindex is automatic for search, cart, password, gift_card, customers/*.

## Assets each page type should add (page_css / page_js)
| Page | css | js |
|---|---|---|
| index | pages-shop.css, extra-commerce.css | (none yet, see gaps) |
| collection, list-collections, product, cart, blog, article, search | extra-system.css, pdp.css (product), cart.css is base, article.css (article), search.css base | article.js (article) |
| product | pdp.css, extra-commerce.css | pdp.js must be REWRITTEN (gap) |
| cart | cart.css (base), extra-system.css | |
| account pages (customers/*) | extra-account.css, order.css | addresses.js (addresses) |
| about, why-us, ingredients, education, quality, sustainability, press, careers, guarantee, accessibility, reviews, wholesale | extra-brand.css, pages-brand.css, info.css | pages-brand.js, info.js |
| faq | faq.css, info.css | faq.js |
| contact | extra-brand.css | |
| subscription | subscription.css, subs-manage.css | subscription.js, subs-manage.js |
| rewards, referral | loyalty.css (base), pages-shop.css | |
| store-locator | locator.css, leaflet.css | leaflet.js, locator.js |
| wishlist page | wishlist.css (base) | wishlist.js (base) |
| bundle-builder, gift-offer, track-order, landing, signup, giveaway-rules | pages-shop.css, extra-commerce.css | |
Source of truth for which css a page used: `themes-html/fizzpop/src/<page>.html` (`<link>`/`<script>` lines at the top).

## Blocks (call from layout or templates)
All read global `settings`/`linklists`/`cart`; they take no required params.
- `blko-announcement` : `{% block 'blko-announcement' %}{% endblock %}`. Settings `announce_1..3_text/link_label/link_url`. Tokens `[threshold]` and `[percent]` in the text are replaced by the free shipping amount (money) and subscription percent. Renders nothing when empty.
- `blko-header` : param `menu_handle` (default `main-menu`). Level-1 item with children becomes a mega menu: child collection links = tiles (image, `products_count`), other children = text list, plus promo tile from `settings.mega_promo_*`. Cart icon is `<a href="{{ routes.cart_url }}" data-blko-open="cart-drawer">` (JS opens the drawer; without JS it goes to the cart page).
- `blko-mobile-menu` : param `menu_handle`. Same menu, drill panel per item with children.
- `blko-search-drawer` : predictive search via `routes.predictive_search_url`; opens from any `[data-open-search]`.
- `blko-cart-drawer` : server rendered from `cart`; free shipping bar from `settings.free_shipping_threshold`; Blocko `free-gift` (`/apps/blocko/offers`) and `cart-upsell` markers. Upsell cards come from Shopify `/recommendations/products.json` (see gaps). Notes + gift message accordions post to `/cart/update.js`; checkout = `<button name="checkout" form="blko-cart-form">`. Template `templates/cart.drawer.liquid` (`{% layout none %}`) renders the same block; theme.js refreshes the drawer by fetching `/cart?view=drawer` and swapping `#cart-drawer`.
- `blko-footer` : renders snippet `newsletter`, brand blurb, social (settings), up to 4 link-list columns (`footer_menu_1..4`), localization selector (only if 2+ countries), payment icons (`payment_type_svg_tag`), legal links (`legal_menu` or `shop.policies`).
- `blko-cookie-bar` (Blocko `cookie`, `/apps/blocko/consent`), `blko-chat` (Blocko `chat`, `/apps/blocko/faq`), `blko-accessibility` (Blocko `accessibility`), `blko-loyalty-launcher` (Blocko `loyalty-launcher`, `/apps/blocko/loyalty`, referral `/apps/blocko/referral`). Each emits `<i hidden data-blko-block="...">` + `data-blko-app` + `data-endpoint`. Beacon is loaded once by the layout; do not add it again.

## Snippets (call with `{% render %}`)
- `icon` : `{% render 'icon', name: 'heart', class: 'x' %}`. Names: menu search user heart bag close caret back next lock star calendar shield send bot person chat gift trash instagram tiktok youtube facebook pinterest.
- `image` : `{% render 'image', image: p.featured_image, alt: p.title, width: 1200, widths: '320, 640, 960, 1200', sizes: '(min-width: 900px) 50vw, 100vw', class: 'x', priority: true %}`. Lazy unless `priority: true` (eager + fetchpriority high: use for the ONE LCP image per page).
- `price` : `{% render 'price', price: variant.price, compare_at: variant.compare_at_price, class: '' %}`. Compare-at only when higher.
- `product-card` : `{% render 'product-card', product: p, heading: 'h3', priority: false, unit: '12-pack', show_blurb: true %}`. Same markup as `.blko-pcard`; rating only with real metafields; Add button = `data-add data-variant-id` (theme.js posts `/cart/add.js`); multi-variant products send the shopper to the product page. Includes wishlist heart.
- `wishlist-heart` : `{% render 'wishlist-heart', product: product %}` (place inside a `position:relative` wrapper). Hook: `data-wishlist="<handle>"`.
- `breadcrumb` : `{% render 'breadcrumb', trail_1_title: collection.title, trail_1_url: collection.url, trail_2_title: '', trail_2_url: '', current: product.title %}`. Prints visible nav + BreadcrumbList JSON-LD. Home is automatic.
- `page-head-banner` : `{% render 'page-head-banner', banner: 'banner-about', title: page.title, lead: '...', alt: '...', trail_1_title: '', trail_1_url: '' %}`. Owns the page h1 (`#ph-title`). Uses `assets/<banner>-d.webp` / `-m.webp` (eager, fetchpriority high). Do not add another h1.
- `json-ld-product` : `{% render 'json-ld-product', product: product %}` (Offer per variant; AggregateRating only when rating and count > 0). `json-ld-article` : `{% render 'json-ld-article', article: article %}`.
- `seo-meta` (layout only), `theme-styles` (layout only: settings to CSS variables + Google Fonts), `logo`, `mega-tiles`, `newsletter` (used by footer).

## JS API for phase 2
- `window.BlkoCart.add([{id, quantity, properties}])` (adds, refreshes and opens the drawer), `.refresh()`, `.open()`, `.change(lineKey, qty)`.
- Any `[data-add][data-variant-id]` button adds to cart. `[data-qty]` sets quantity.
- `#blko-config` JSON exposes `root, cartUrl, cartAddUrl, cartChangeUrl, searchUrl, currency, loggedIn, strings`. Add JS strings to the `strings` object in `layout/theme.liquid` with locale keys.
- Forms: `form#blko-newsletter`, `form#blko-chat-contact` or `form[data-blko-form]` get validation + fetch submit + sibling `[data-blko-ok]` / `[data-blko-err]`. `{% form %}` attributes with dashes are not accepted by the tag: give the form an `id` and use `form#id` selectors (extend the selector list in theme.js).
- `body[data-blko-signed-in="true|false"]` replaces the old `?state=` switch.
- Wishlist page: `<section data-blko-app="wishlist" data-blko-wishlist-page>` with `[data-wishlist-grid]` and optional `[data-wishlist-empty]`; wishlist.js fetches `/products/<handle>.js` for real cards.

## Settings (`config/settings_schema.json`)
Colors map to the base tokens in tokens.css (`--color-grape` = color_primary, `--color-bubble-deep` = color_accent_deep, `--color-cream` = color_bg, `--color-ink` = color_text, ...); role tokens follow via `var()`. Fonts: `font_display`, `font_body` (Google Fonts names). Also logo/favicon/og_image, announcement x3, free_shipping_threshold, subscription_percent, mega promo, newsletter copy, footer menus, social URLs, floating tool toggles. `settings_data.json` is minimal; every read has `| default:`.

## Not shipped on purpose
`mock.json`, `blocko-mock.js`, `pdp.js`, `extra-system.js`, `extra-commerce.js`, `pages-shop.js` (the four catalog/`product.html?h=` driven scripts must be rewritten against real DOM; originals stay in `themes-html/fizzpop/assets/` as behaviour reference), `assets/vendor` (leaflet copied flat as `leaflet.css` / `leaflet.js`), all `can-*`, `pdp-*`, `group-*` etc. photos (phase 2 copies what its templates use, or uses real product images).

## Open gaps and guesses
1. `assets/` is a sub-folder. Real Shopify themes require a FLAT `assets/` and the CLI rejects sub-folders. Brief said keep `assets/img`; `asset_url` calls use `img/<name>.webp`. If Canvas rejects it, flatten with a prefix (`img-banner-about-d.webp`) in `page-head-banner`, `seo-meta`, and any template.
2. Blocko endpoint response shapes are GUESSED where not recorded: `/faq` (accepts array or `questions|faqs|items|faq` with `question|q|title`, `answer|a|body`, `category|cat`), `/referral` (`link` or `url`), `/consent` and `/accessibility` (markers only, no data read). Loyalty uses the fizz-canvas shape (`program.earn/redeem/tiers`, `customer.points/tier`, `connected:false` hides the launcher). Verify against `avada-ai-section/functions/src/routes/appBlockApi.js`.
3. Cart upsell uses Shopify's `/recommendations/products.json` (standard Shopify data), not `/apps/blocko/recommendations` (shape unknown). The block keeps the Blocko marker and endpoint.
4. Loyalty redeem is display only (no code issuing endpoint known). Sign in / join are links to Shopify customer accounts. Birthday, activity tab and the demo sign-in forms were dropped.
5. Search drawer: no "Popular searches" chips or "Add" buttons (suggest.json has no variant id). Chips = Shopify query suggestions.
6. Chat "Talk to our team" posts Shopify's contact form (`contact[tags]=chat`), replies by email. FAQ answers for the AI view are matched client-side from the loaded FAQ.
7. Cart drawer promise lines ("Skip or cancel anytime", "45-day taste guarantee") are locale copy, not data. Review before launch. The mock rating line was removed.
8. Pagination `rel=prev/next`, hreflang: not in `seo-meta` (the `paginate` object is not visible in the layout). Phase 2 collection/blog/search templates should print `<link rel>` themselves.
9. `subscription.js` still has the demo "skip" date logic and `subs-manage.js`, `locator.js`, `faq.js`, `info.js`, `article.js`, `addresses.js`, `pages-brand.js` were copied unchanged (no mock/`?state=` references remain, but they expect specific markup). Re-check when their templates exist.
10. Header wishlist link and mobile menu point to `/pages/wishlist`; accessibility statement to `/pages/accessibility`; policy help to `/pages/contact`. The merchant needs pages with those handles.
11. `config/styles.css` is the Tailwind stub copied from fizz-canvas (Canvas requirement); all styling still lives in the plain CSS assets.
12. README.md and Sidekick prompts (5000-char gate) are NOT done in phase 1.
13. Policy layout drops the HTML "pol-head" band (Shopify prints its own h1). TOC needs 3+ h2.

## Verification
`shopify theme check --path themes/fizzpop`: 0 errors, 17 warnings (OrphanedSnippet until templates exist, UndefinedObject for template-scope vars `page_css/page_js/seo_*`, RemoteAsset for Google Fonts).

## JS mapping
HTML JS that is not copied: the behavior is covered by split theme-only files (real Shopify data instead of mock data). `parity_check.py` checks 2a and 3 read this table. Hooks = attribute substrings (comma separated) looked up in the HTML page: the HTML file only matters on pages that contain a hook, and there the template must load one of the theme files.

| HTML file | Theme file(s) | Hooks |
|---|---|---|
| bundle-pdp.js | shop-bundle.js | data-bp-, data-mm |
| extra-commerce.js | content-bundle.js, content-subscription.js, content-pages.js, content-forms.js | data-bb-card, data-sub-pick, data-track-form, data-copy, data-signup |
| extra-system.js | shop-collection.js, shop-cart.js, shop-pdp.js, content-giftcard.js | data-blko-collection, data-blko-search-grid, data-blko-cartpage, data-blko-gift, data-blko-buy |
| pages-shop.js | content-pages.js, shop-collection.js | data-gift-pick, data-ps-search |
| pdp.js | shop-pdp.js | data-blko-buy, data-pdp |
| addresses.js | acct-addresses.js | |
| subs-manage.js | acct-subs-manage.js | |

Which theme file covers what: bundle builder = content-bundle.js; subscription picker = content-subscription.js; track order, copy link, gift pack picker = content-pages.js; signup email/SMS tabs = content-forms.js; collection and search filters, sort, density = shop-collection.js (server side filtering); cart page = shop-cart.js; product options, sticky bar = shop-pdp.js; fixed bundle and mix and match = shop-bundle.js; gift card amount = content-giftcard.js.

## JS diverged (allowed by M2)
Data-layer JS: the HTML copy runs on mock data, the theme copy reads Shopify or `/apps/blocko/*`. Never copy the HTML file over these.

| File | Reason |
|---|---|
| blocko-apps.js | Chat FAQ list comes from /apps/blocko/faq and strings from #blko-config, not from demo markup. |
| content-pages.js | Order lookup: the HTML form called a mock lookup; the app has no /apps/blocko/track route, so that handler is removed. The block lists a signed-in customer's orders (Liquid) and sends guests to the account login (Shopify order flow). |
| faq.js | Comment only plus none of the demo ?state= logic. |
| loyalty.js | Points, tier, rewards, earn ways and tiers from /apps/blocko/loyalty. Sign in and join are Shopify customer account links. |
| search.js | Shopify predictive search (/search/suggest.json) instead of a static catalog. |
| subscription.js | body[data-blko-signed-in] replaces the ?state= switch (page itself runs on content-subscription.js). |
| theme.js | Cart is the Shopify AJAX API with a server rendered drawer (/cart?view=drawer) and /recommendations upsell, not a localStorage demo cart. |
| wishlist.js | Handles synced with /apps/blocko/wishlist and real cards from /products/<handle>.js, not a mock catalog. |

## Unused HTML images
In the HTML pages but not theme assets: the theme reads them from store data (collection, article and product images, `og:image` from settings). Not shipped, not in files-manifest.json (in `themes-data/<id>/`, never inside the theme folder).

- img/armful-2.webp: og:image of list-collections.
- img/armful-3.webp: article image (blog, coming-soon card) from the store article.
- img/armful-5.webp: home blog card, article image from the store article.
- img/blog-minis.webp: article image from the store article.
- img/group-2.webp: article image from the store article.
- img/group-4.webp: article image from the store article.
- img/hero-cans-armful.webp: og:image, theme uses settings.og_image.
- img/mood-tropical.webp: og:image / collection image from the store.
- img/pdp-raspberry-sherbet-intro.webp: product story picture = product image 2 from the store.
- img/pdp-strawberry-vanilla-intro.webp: product story picture = product image 2 from the store.
- img/tile-6g.webp: collection tile picture = collection image from the store.
- img/tile-9g.webp: collection tile picture = collection image from the store.

## Classes not in Liquid
HTML classes with no markup in the theme Liquid (and none built by theme JS). Read by `parity_check.py` check 1. Classes a theme JS builds are found by the script itself (blko-tier, blko-fbt__item, blko-rw-earn__pts, blko-sub-freqcard, ...).

- blko-callout: merchant article body. The class is written by the author inside the article HTML, the theme only styles it.
- blko-mock-note: mock-only "Sample data" note (data-blko-mock-note), never shipped.
- blko-opts--pack: mock-only pack option row of the product demo.
- blko-loyalty__consent: demo join form inside the rewards widget. Join and sign in are Shopify customer accounts (links), see gap 4.
- blko-loyalty__divider: demo sign in view of the rewards widget, replaced by customer account links (gap 4).
- blko-loyalty__text-button: demo sign out / forgot password buttons of the rewards widget, handled by Shopify customer accounts (gap 4).
- blko-loyalty__detail-list: demo "More ways to earn" view; the member Earn tab lists the same data from /apps/blocko/loyalty.
- blko-soldout: sold-out product top (product-sold-out.html). Sold out is a state of the buy box (blocks/shop-product-main.liquid, class blko-soldout__note), owned by the buy box work. OPEN.
- blko-soldout__info: same as blko-soldout (buy box). OPEN.
- blko-soldout__main: same as blko-soldout (buy box). OPEN.
- blko-soldout__pic: same as blko-soldout (buy box). OPEN.
- blko-soldout__price: same as blko-soldout (buy box). OPEN.
- blko-sub-tag: "Popular" badge on the 4 week option. Selling plans carry no popularity flag, so the theme does not guess one.
- blko-switch: "Subscribe and save" toggle of the bundle builder. The builder adds one custom box line and has no selling plan to attach, so the toggle is not shipped. OPEN (needs a product decision).
- blko-switch__track: part of blko-switch.

## Added in the static gate pass (2026-12-04)
- `templates/product.gift-card.liquid` + `blocks/content-gift-buy.liquid`: the gift card purchase page (gift-card.html). Needs in the store: a gift card product with 4 variants ($25, $50, $75, $100) and template suffix `gift-card`. Not in store-data.json yet (OPEN, D1). `templates/gift_card.liquid` stays the page a recipient sees.
- `templates/page.privacy-request.liquid` + `blocks/content-privacy-request.liquid`: the privacy request form (Shopify contact form tagged privacy-request). Needs a page with handle `privacy-request` (listed in store-data.json pages_missing_for_theme).
- `assets/bundle-pdp.css` replaces `shop-bundle.css` (the `--blko-pbg` edit was moved into the HTML `bundle-pdp.css` first, files are cmp-identical). Holds `blko-bp__save`, loaded by product.bundle and product.mix-match.
- `assets/addresses.js`, `assets/subs-manage.js` are identical copies of the HTML files that no template loads (the theme uses `acct-addresses.js`, `acct-subs-manage.js`). Dead, not deleted.
- Mega menu promo tile: image falls back to `group-stack.webp` (Shopify Files via files-manifest.json (in `themes-data/<id>/`, never inside the theme folder)), title and CTA fall back to locale keys (Canvas ignores schema defaults).
