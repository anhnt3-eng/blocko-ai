# Fizzpop (Blocko) - Canvas theme

Prebiotic-soda storefront theme. Canvas dialect: no `sections/`, no JSON templates, no presets; every template is `templates/*.liquid` composed from `{% block %}`; defaults are assigned inside each block (schema `default` is not applied in Canvas).

- Blocko-connected: reviews, loyalty, subscriptions, bundles, offers, FAQ, locator, wishlist, tracking, consent, referral all go through `/apps/blocko/*` (loaded by `/apps/blocko/beacon.js` in `layout/theme.liquid`). No partner app script or API call in the theme.
- SEO built in: one h1 per page, `seo-meta` (title, description, canonical, OG), JSON-LD (Organization, WebSite, Product, Article, Breadcrumb, FAQ).
- Locales: `en.default.json` and `vi.json` (Vietnamese is added unpublished in the store; publish it in Translate & Adapt when ready).
- Brand name is `shop.name`; free shipping amount and subscription percent come from theme settings. Nothing is hardcoded.
- Folder: `assets/` (flat), `blocks/`, `config/`, `layout/`, `locales/`, `snippets/`, `templates/`, `templates/customers/`. Design notes: `CONVERSION-NOTES.md`.

Source of the real store data used below: `themes-html/fizzpop/store-setup/store-data.json` (store `olipop-dxttev2o`, checked 2026-12-03).

## Template table

Page templates are chosen by template suffix: `page.<suffix>.liquid` = suffix `<suffix>`.

| Template | Store page handle |
|---|---|
| `page.about` | `our-story` |
| `page.ingredients` | `ingredients` |
| `page.education` | `fiber-education` |
| `page.quality` | `product-quality-and-safety` |
| `page.sustainability` | `sustainability` |
| `page.careers` | `careers` |
| `page.press` | `press` |
| `page.faq` | `faq` |
| `page.contact` | `contact-us` |
| `page.guarantee` | `satisfactionguarantee` |
| `page.accessibility` | `accessibility` |
| `page.rewards` | `rewards` |
| `page.subscription` | `subscription` |
| `page.referral` | `affiliate-program` |
| `page.store-locator` | `store-locator` |
| `page.track-order` | `track-your-order` |
| `page.bundle-builder` | `bundle-builder` |
| `page.why-us` | `why-olipop` |
| `page.wishlist` | `wishlist` |
| `page.subscriptions-manage` | `subscriptions-manage` (create) |
| `page.wholesale` | `wholesale` (create) |
| `page.reviews` | `reviews` (create) |
| `page.gift-offer` | `gift-offer` (create) |
| `page.landing`, `page.signup`, `page.giveaway-rules` | no store page yet; optional |
| `page` | any other page |

Other templates:

| Template | Use |
|---|---|
| `index`, `collection`, `list-collections`, `blog`, `article`, `search`, `cart`, `cart.drawer`, `404`, `password`, `gift_card` | standard types |
| `product` | all single flavors |
| `product.bundle` | variety packs and fixed bundles: `fruity-fun-variety-pack`, `favorites-variety-pack`, `classic-soda-variety-pack`, `fan-favorites-variety-pack`, `mini-sampler`, `fruity-four`, `classics-trio`, `product-fixed-bundle-1blocko-test-fixed-bundle` |
| `product.mix-match` | pick-N-cans products: `build-your-own-variety-pack`, `bundle-builder-1blocko-test-bundle-builder` |
| `customers/*` | account, login, register, order, addresses, activate_account, reset_password |

## Required store data

Product metafields (Settings > Custom data > Products, storefront access ON):

| Key | Type |
|---|---|
| `custom.tagline` | single line text |
| `custom.story` | multi-line text |
| `custom.tastes_like` | list of single line text (a single "A; B; C" string also works) |
| `custom.fiber_g` | integer |
| `custom.sugar_g` | integer |
| `custom.calories` | integer |
| `custom.can_size` | single line text |
| `custom.caffeine_mg` | integer |
| `custom.ingredients` | multi-line text |
| `custom.nutrition` | JSON `{serving, calories, total_fat_g, sodium_mg, total_carb_g, fiber_g, total_sugars_g, added_sugars_g, protein_g}` |
| `custom.how_to_enjoy` | multi-line text |
| `custom.line_products` | list of products (same flavor in the other lines) |
| `reviews.rating` | rating |
| `reviews.rating_count` | integer |

Also read by templates but NOT in the 12 definitions: `custom.flavor` (single line text token such as berry, citrus, cola; styles product cards, falls back to a guess from the product handle, then `pack`), `custom.bg_color` (optional, type color: the background behind this product's images; overrides the flavor colour; flavor colours themselves are theme settings under Flavor colors) and article metafield `custom.product` (product reference, featured product on an article). Blocks hide themselves when a value is empty.

Other data:

| Item | Detail |
|---|---|
| Blog | handle `news` |
| Menus | `main-menu` (header, drives mega menu), `footer` (footer columns / legal) |
| Collections | `drinks` (mix-match flavors), `shop-9g-fiber`, `shop-6g-fiber`, `olipop-minis`, `variety-packs`; `bestsellers` is missing |
| Metaobjects (optional) | `faq_item` (product / collection FAQ), `store_location` (fields name, address, city, lat, lng, hours, phone, type, carries). Without them FAQ and locator fall back to `/apps/blocko/faq` and `/apps/blocko/locator` |
| Pages to create | `subscriptions-manage`, `wholesale`, `reviews`, `gift-offer` |
| Settings | free shipping threshold 70; subscription percent from the Joy plan (default 15) |

## Install (Canvas)

1. Open `https://admin.shopify.com/store/<store>/themes/<id>/canvas`. Not `/editor`.
2. Use the Sidekick in Canvas ("Work with Sidekick"). The theme-editor Sidekick refuses to write code; the Canvas one writes exact code and saves.
3. Paste one prompt below (each <= 5000 characters), send, wait for the CHECKLIST table before the next.
4. Preview in Canvas (toolbar: template + product). Add to cart does not work in preview. Storefront preview: add `preview_theme_id=<id>`.
5. Read the Sidekick "Not finished" part and report it to the user. The CHECKLIST table is self-reported: spot-check the code view and the preview.
6. Unpublished theme: Canvas Sidekick saves into it. Publish would publish the whole theme: do not press it without the user.
7. LIVE theme: changes land in the Canvas draft and reach live only on Update. Never press Update or Publish unless the user said so.

Also:

- After loading, delete any `.liquid` template that shares a name with a `.json` one.
- A new theme made by Sidekick stops after creating the canvas. Open its link and reply: "The canvas is open. Continue with A2, A3 and A4, then Part B. Never publish anything." (from `shopify-sidekick-prompt`).
- Sidekick may skip the menu (shared with the live store) and needs the user OK to connect a demo page.
- Never use `shopify theme push/publish/pull`. Canvas only.

Prompt order: 1 install, 2 assign templates, 3 create pages, 4 settings, 5 verify.

## Prompt 1. Install the theme

```text
Create a NEW unpublished theme named "Fizzpop (Blocko)" in this store from the GitHub folder https://github.com/anhnt3-eng/blocko-ai/tree/main/themes/fizzpop (raw files: https://raw.githubusercontent.com/anhnt3-eng/blocko-ai/main/themes/fizzpop/<path>). Edit the theme code directly.
Canvas dialect: no sections/ and no JSON templates; templates/*.liquid with {% block %}; defaults assigned inside each block.
Copy EVERY file byte for byte, keep the folder structure: assets/, blocks/, config/, layout/, locales/, snippets/, templates/ and templates/customers/. Do not rewrite, reformat, rename, translate or "improve" anything. Do not add, skip or merge files. Do not inline shared JS: layout/theme.liquid loads {{ shop.secure_url }}/apps/blocko/beacon.js. If a single message cannot hold all files, continue folder by folder until every file exists, then list the file count per folder.
After loading, delete any .liquid template that shares a name with a .json one.
Do not edit menus or any store data. Never publish anything and never touch the live theme. Only the merchant's own images; invent no reviews, ratings, stats, addresses or claims.
When done give me the Canvas link and the storefront preview link (https://<store domain>/?preview_theme_id=<theme id>). Tell me what is not finished.

CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
FILES 1. Every file in the GitHub folder exists with identical content; same folder structure; no extra files; no .json template shares a name with a .liquid one; no Liquid parse error.
WORKS 2. Preview of home, a collection, a product, the cart and a page renders, no block blank, no console error.
BLOCKO 3. App data only from /apps/blocko/*; no partner app script or API call.
SAFETY 4. The theme "Fizzpop (Blocko)" is unpublished; live theme untouched.
```

## Prompt 2. Assign page templates to existing pages

```text
In theme "Fizzpop (Blocko)" (unpublished), set the template suffix of these EXISTING pages. Change only the template suffix; do not edit title, body, handle, visibility or SEO. Do not create pages. Never publish anything and never touch the live theme.
Page handle -> template suffix (template file page.<suffix>.liquid):
our-story -> about
ingredients -> ingredients
fiber-education -> education
product-quality-and-safety -> quality
sustainability -> sustainability
careers -> careers
press -> press
faq -> faq
contact-us -> contact
satisfactionguarantee -> guarantee
accessibility -> accessibility
rewards -> rewards
subscription -> subscription
affiliate-program -> referral
store-locator -> store-locator
track-your-order -> track-order
bundle-builder -> bundle-builder
why-olipop -> why-us
wishlist -> wishlist
If a handle does not exist, skip it and list it under "Not found". Do not guess another page.
Products: set template suffix "bundle" on fruity-fun-variety-pack, favorites-variety-pack, classic-soda-variety-pack, fan-favorites-variety-pack, mini-sampler, fruity-four, classics-trio, product-fixed-bundle-1blocko-test-fixed-bundle; set "mix-match" on build-your-own-variety-pack and bundle-builder-1blocko-test-bundle-builder. Skip any that do not exist.
Then open each page in the preview of theme "Fizzpop (Blocko)" and report the result.

CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
FILES 1. Every template suffix above has a matching file in templates/.
WORKS 2. Each assigned page renders in the preview with its own template, none blank; every link opens a real page (no 404); no console error.
DATA 3. Page titles and bodies unchanged; no placeholder text shown; handles listed under "Not found" are reported.
SAFETY 4. Nothing published; live theme untouched.
```

## Prompt 3. Create the missing pages

```text
In this store create these 4 pages. They are published but must NOT be added to any menu (do not edit menus). Never publish the theme and never touch the live theme.
1. Title "Manage subscription", handle subscriptions-manage, template suffix subscriptions-manage.
2. Title "Wholesale", handle wholesale, template suffix wholesale.
3. Title "Reviews", handle reviews, template suffix reviews.
4. Title "Gift offer", handle gift-offer, template suffix gift-offer.
Body for each: ONE short honest sentence that says what the page is for (for example "Manage, skip or cancel your subscription here."). No claims, no prices, no discounts, no stats, no invented reviews, no placeholder or "Example" text. The template renders the real content.
If a page with the same handle exists, do not create a duplicate: only set its template suffix and tell me.
Then open each new page in the preview of theme "Fizzpop (Blocko)" and report what you see. Tell me what is not finished.

CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
FILES 1. Templates page.subscriptions-manage, page.wholesale, page.reviews, page.gift-offer exist in the theme.
WORKS 2. Each of the 4 pages opens in the preview with its template, none blank, no console error; forms and buttons respond.
DATA 3. Each page has exactly one short honest sentence of body text; no duplicate page; none appears in any menu.
SEO 4. One h1 per page; title and meta description present.
SAFETY 5. Nothing published; live theme untouched.
```

## Prompt 4. Theme settings

```text
In theme "Fizzpop (Blocko)" (unpublished) open Theme settings and fill them from this store. Change settings only; do not edit theme code. Never publish anything and never touch the live theme.
- Logo and favicon: the store's own brand kit / existing store files. If none exists, leave empty and tell me.
- Colors: map the brand kit colors to color_primary, color_primary_deep, color_accent, color_accent_deep, color_highlight, color_bg, color_text, color_text_soft, color_line, color_surface. Keep text readable (contrast 4.5:1). If the brand kit has no value, keep the current one.
- Fonts: font_display and font_body from the brand kit (Google Fonts names). Unknown: keep the current ones.
- free_shipping_threshold = 70.
- subscription_percent = the percent of the Joy Subscription plan in this store. If you cannot read it, leave the default and tell me.
- Blog for the theme = the blog with handle "news".
- Header menu = main-menu (handle). Footer menus: footer_menu_1 to footer_menu_4 = columns from the menu with handle "footer"; legal_menu = the legal/policy links menu if one exists, else leave empty.
- Announcement bar: text may use [threshold] and [percent]; leave empty if unsure.
Do not create or edit menus (they are shared with the live store). Report every value you set and every one you left.

CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
WORKS 1. Home preview shows logo, announcement, header menu from main-menu, footer menus; links open real pages (no 404); no console error.
DATA 2. free_shipping_threshold is 70 and the cart bar shows it in store currency; subscription_percent matches the plan or is reported as unknown.
BRAND 3. Colors, fonts, logo and favicon come from theme settings / the brand kit; no hardcoded hex or font added.
SAFETY 4. Nothing published; live theme untouched; no menu edited.
```

## Prompt 5. Verify only (writes nothing)

```text
Verify theme "Fizzpop (Blocko)" in its preview. READ ONLY: change no theme code, no setting, no page, no product, no menu. Never publish anything and never touch the live theme. In the preview open and check:
1. Home.
2. A collection: shop-9g-fiber.
3. A 9g flavor product with metafields: orange-cream (template product).
4. A variety pack with template product.bundle: fruity-fun-variety-pack.
5. A mix-match product: build-your-own-variety-pack.
6. Cart (add one item in the STOREFRONT preview, not in Canvas; open the cart drawer; check the free shipping bar uses 70).
7. One page: faq. Then subscriptions-manage, wholesale, reviews, gift-offer.
8. Blog news and one article.
Per URL report: renders without blank block, one h1, product title/price/variants match the admin, metafield blocks show real values or are hidden, images load, links work, console errors, requests to /apps/blocko/* (status), any request to a partner domain (must be none). For each failure give the file and line you think is wrong. Do not fix anything.

CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix nothing, only report):
WORKS 1. Every URL above renders every block, none blank; variant picker, quantity, add to cart (storefront preview), cart drawer, search, menus, accordions, tabs work; every link opens a real page; no console error.
DATA 2. Text, prices, variants, collections, menus, pages and posts come from this store; no lorem, "Example", "Sample", mock text; no invented reviews, ratings, stats or addresses.
DATA 3. Every custom.* and reviews.* read has a definition; empty data hides its block.
IMAGES 4. 0 broken images; alt, width, height on every img.
SEO 5. One h1, title, meta description, canonical, valid JSON-LD per page type.
BLOCKO 6. App data only from /apps/blocko/*; no partner script or API call.
SAFETY 7. Nothing changed, nothing published.
```

## Known gaps

1. Blocko endpoint response shapes are guesses where not recorded: `/faq` (array or `questions|faqs|items|faq`), `/referral` (`link` or `url`), `/consent`, `/accessibility` (markers only). Loyalty uses the fizz-canvas shape (`program.earn/redeem/tiers`, `customer.points/tier`; `connected:false` hides the launcher). Verify against `avada-ai-section/functions/src/routes/appBlockApi.js` before relying on them. Endpoints also referenced by templates: `bundles`, `locator`, `notify`, `offers`, `recommendations`, `reviews`, `signup`, `subscriptions`, `track`, `wishlist`: unverified end to end.
2. Customer accounts: `templates/customers/*` target classic accounts. New customer accounts (hosted by Shopify) ignore these templates; login, register and order pages then come from Shopify. Sign in / join links go to Shopify account URLs. Confirm which mode the store uses.
3. Loyalty redeem is display only (no code-issuing endpoint). Birthday, activity tab and the demo sign-in forms were dropped.
4. Cart upsell uses Shopify `/recommendations/products.json`; the Blocko marker and endpoint stay in the block.
5. Search drawer has no "Popular searches" chips or "Add" buttons (suggest.json gives no variant id).
6. Four catalog-driven scripts were not shipped (`pdp.js`, `extra-system.js`, `extra-commerce.js`, `pages-shop.js`); the Canvas equivalents are the `shop-*.js` / `content-*.js` assets. Behaviour not covered by them is a gap.
7. Metafield definitions: `custom.flavor` and article `custom.product` are read but not in the 12 definitions. `custom.line_products` needs product GIDs (import via Admin API, not CSV). Theme FAQ / locations metaobjects do not exist yet.
8. Collection `bestsellers` does not exist in the store; blocks pointing at it render empty.
9. Vietnamese (`vi`) is added but unpublished in the store.
10. Page handles above are from store `olipop-dxttev2o`; another store needs its own map (prompt 2).
11. The store's real brand catalog is internal only: no public screenshots, no Capture upload, no demo video.

## Footer

- Columns: settings footer_menu_1 to footer_menu_4. When blank, the footer uses menus with handles footer-shop, footer-learn, footer-help, footer-programs. If none of those exist, the `footer` menu is split into columns of 6 links.
- Social icons: fill Theme settings > Social media (social_instagram, social_tiktok, social_youtube, social_facebook, social_pinterest) with the brand's real profile URLs. Blank settings show no icon; the whole row is hidden when all are blank.
- About text: setting footer_about; blank falls back to the locale text blko.footer.about.
