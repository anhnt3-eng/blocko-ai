# Velmae audit: group "programs" (19 pages)

Audited at commit 231c20b, static. Method: each HTML `<main>` section was matched to its Liquid block by order. Block text was expanded through locales/en.default.json, then diffed against the HTML for classes and visible text. HTML = themes-html/velmae/html/<page>.html. Liquid paths are relative to themes/velmae/ at 231c20b.

## Findings that apply to every page

- **P1, D. The 15 programme pages below do not exist on blocko-beauty.**
  - The store has 12 pages: accessibility, contact, faq, store-locator, subscription-program, history, careers, our-story, living-symphony, stockists, impact, limited-edition. "about" was deleted and replaced by our-story (.blocko-beauty-import/audit.md lines 26, 29).
  - Missing: about, affiliates, events, guarantee, planet, pro, promotions, recycling, refer, refill, rewards, shade-finder, shades, student, whats-in-it.
  - The theme correctly renders nothing for them. Every `vm-url` link to them goes to `/pages/<x>` and returns 404.
  - Menus and the footer link to some of them: footer.liquid:33 links guarantee when `settings.shade_swap_days > 0`; contact-help and faq link to shade-finder.
- **P2, L. Programme claims are hardcoded in locales/en.default.json, not read from Store rules settings.**
  - The settings exist: free_shipping_threshold, shipping_fee, shade_swap_days, points_per_dollar, sample_kit_credit. Only the home, PDP, footer, offers and announcement blocks read them.
  - These pages print "$45 free shipping", "$5 shipping", "$8 kit credit", "30-day swap", "15% student", "30% pro", "10% affiliate", "$10 give/get" and a full loyalty tier table as fact. This is invented policy on a real brand's store.
  - The source of the copy is the HTML (H). The L defect is that the port did not gate it, although queue #3 says claims are gated.
- **P3, H. All copy is makeup (tint, concealer, shade, undertone, brow, cheek).** blocko-beauty sells skincare (serums, essences, sets). Even correctly gated sections read wrong.
- **P4, L. Slot images are dropped unconditionally.**
  - `snippets/blko-vm-store-img.liquid:14-44` resolves only `_lifestyle--collection-banners/<handle>`, `home`, `programs`, and `<handle>--packshot` or `--*-ml`.
  - Slots named about, textures, people, vanity, arm-swatches, on-skin, finder-depth, c1-fair always return blank.
  - These blocks have `"settings": []`, so a merchant cannot supply an `override`. The `<img>` is removed on every store.
  - Where a slot does resolve, it shows an unrelated product image with `alt=""`.
- **P5, L. Hardcoded makeup product handles** (`second-skin-tint`, `soft-cover-concealer`, `cheek-lip-balm`, `brow-set-gel`, `lip-treatment-oil`, `shade-sample-kit`, `prep-and-tint-set`, `travel-prep-kit`, `barrier-serum`, `daily-moisturiser`, `complexion-brush`, `melting-cleansing-balm`).
  - blocko-beauty has none of them (19 Vintner's Daughter products), so every product rail is empty.
  - Static links also 404: `vm-url` maps `product` to `/products/second-skin-tint` (snippets/vm-url.liquid:29) and `set` to `/products/prep-and-tint-set` (:31), plus about, affiliates-kit, recycling-guide and whats-in-it.
  - Cause is L for the hardcoding. For the 404s the cause is D.
- **P6, L. A designed page template hides the real store page body.**
  - `vm-page-body` renders only when `show` is on or the page has no template suffix (blocks/vm-page-body.liquid:4).
  - On blocko-beauty, faq, contact, accessibility and store-locator have real Vintner's Daughter content. If those pages are given the page.<name> suffix, the real content is hidden and Velmae demo copy shows. accessibility is the exception, because it prints page.content.
  - The `show` setting defaults to false.
- **P7 (info).** No HTML section is missing a block on any page. Structure is a byte-level match apart from the items listed below. All `{% form 'contact' %}` forms pass `class:` correctly (the "missing class" in the diff is a false positive).

## Table

| page | HTML section | Liquid block | status | cause | evidence | fix |
|---|---|---|---|---|---|---|
| about | about-editorial (h1 "Where a shade begins") | vm-about-editorial | DIFFERENT | H | en.default.json:832 "Velmae began at a makeup counter, mixing two bottles to find one shade" (html/about.html:844 area); vm-about-editorial.liquid:9 | Rewrite brand story neutral, or leave blank for merchant. The name is already `shop.name`. |
| about | about-editorial, 2 images | vm-about-editorial | DIFFERENT | L | vm-about-editorial.liquid:12,19; store-img only maps lifestyle collection/home/programs | Add an image setting with override, or map slot "about" to a store image. |
| about | whole page | page.about | MISSING | D | blocko-beauty has no `about` page (renamed our-story) | Do not create it. Hide the About menu link or point it at our-story. |
| about | `vm-page-body` | vm-page-body | GATED | D | vm-page-body.liquid:4 | OK, behaves as designed. |
| accessibility | a11y-statement (h1 "Accessibility") | vm-a11y-statement | OK | - | vm-a11y-statement.liquid:30-35 prints page.content, else locale fallback | none |
| accessibility | help email | vm-a11y-statement | GATED | D | vm-a11y-statement.liquid:35 `shop.email != blank`. HTML had help@velmae.example (accessibility.html), a demo address. | OK. Merchant sets the store email. |
| accessibility | link to "legal" | vm-a11y-statement | DIFFERENT | D | vm-a11y-statement.liquid:6 `vm-url 'legal'` goes to /pages/legal, which does not exist | Link to the policy pages instead, or hide. |
| affiliates | hero | vm-affiliates-hero | DIFFERENT | L | hero image slot collection-banners--skin-prep: vm-affiliates-hero.liquid | Resolves only if a collection `skin-prep` exists. blocko-beauty has none (collections gift-of-glow, impact, sets, the-holiday-shop-2026, travel), so the image is dropped (D). |
| affiliates | how | vm-affiliates-how | DIFFERENT | L | 2 images, slots textures--*: vm-affiliates-how.liquid | Dropped always (P4). Copy "10% commission, 30 days, payouts over $25" is hardcoded (P2). |
| affiliates | kit | vm-affiliates-kit | DIFFERENT | L | vm-affiliates-kit.liquid:3,8,13 link /products/shade-sample-kit, travel-prep-kit, complexion-brush (404) and show their packshots by handle (blank) | Replace the links with a collection or a handle setting. |
| affiliates | guidelines | vm-affiliates-guidelines | OK | - | - | none |
| affiliates | apply | vm-affiliates-apply | OK | - | `{% form 'contact' %}` | none (the form emails the store address) |
| affiliates | whole page | page.affiliates | MISSING | D | P1 | none |
| contact | contact-help (h1 "Talk to the counter") | vm-contact-help | DIFFERENT | H | copy "counter"; links to shade-finder, order-tracking, policy-refund-policy (vm-contact-help.liquid:9-18); order-tracking and shade-finder pages do not exist | Remove makeup links, or gate on page existence. |
| contact | contact-help image | vm-contact-help | DIFFERENT | L | slot vanity--morning-counter: vm-contact-help.liquid | Dropped (P4). |
| contact | contact-help | vm-contact-help | OK | - | the contact page exists, but P6 applies | Set `show` on vm-page-body, or leave the page without a suffix. |
| events | hero | vm-events-hero | DIFFERENT | L | image slot second-skin-tint--arm-swatches: vm-events-hero.liquid | Dropped (P4). |
| events | list (h2 "Upcoming dates") | vm-events-list | DIFFERENT | H | en.default.json:1458 fake events: "Studio counter, 14 Mercer Lane, Portland", "Alder Market, Seattle", "Hayes Street pop-up space, San Francisco", dated Dec 2026 and Jan 2027 | Remove the fabricated venues and dates (at minimum gate). |
| events | session | vm-events-session | DIFFERENT | L | image slot lip-treatment-oil--on-skin; copy "$8 shade sample kit" (events_session) | P4, P2. |
| events | faq | vm-events-faq | DIFFERENT | D | vm-events-faq.liquid:47,56,65 link shade-finder, shade-sample-kit, store-locator (the last exists) | Remove links to pages that do not exist. |
| events | whole page | page.events | MISSING | D | P1 | none |
| faq | faq-search (h1 "How can we help?") | vm-faq-search | DIFFERENT | H | en: "$5 shipping, free over $45", "$8 kit with a code", "30 days swap" (faq_search); vm-faq-search.liquid:48,52 | Replace with the store's real FAQ, or gate the claims. |
| faq | image | vm-faq-search | DIFFERENT | L | slot people--laughing-in-sun (always blank) | P4. |
| faq | whole page | page.faq | DIFFERENT | L | P6: the real FAQ in the admin page is hidden when the suffix is set | Set `show`, or leave the page without a suffix. |
| guarantee | hero | vm-guarantee-hero | DIFFERENT | L | 2 images (04 light neutral, 06 medium warm) always blank; hero stat "$0", "30 days" (guarantee_hero) | P4, P2. |
| guarantee | cover | vm-guarantee-cover | DIFFERENT | L | en.default.json:974 "30 days from delivery", "7 days" | Hardcoded warranty terms (P2). |
| guarantee | steps | vm-guarantee-steps | OK | - | - | none |
| guarantee | request (h2 "Start a swap") | vm-guarantee-request | GATED | D | vm-guarantee-request.liquid:2,37 product and shade `<select>` are built from 5 makeup handles; with none present both selects are empty and the form cannot be used | Build the options from the store's products. |
| guarantee | band | vm-guarantee-band | OK | - | links shade-finder, sample kit (404) | Link fix, D. |
| guarantee | faq | vm-guarantee-faq | DIFFERENT | L | "Free over $45, otherwise $5" (guarantee_faq); links to order-tracking | P2. |
| guarantee | whole page | page.guarantee | MISSING | D | P1 | none |
| planet | hero | vm-planet-hero | DIFFERENT | L | image slot prep-and-tint-set--packshot, blank | P5. |
| planet | ledger (h2 "What has changed and what hasn't") | vm-planet-ledger | DIFFERENT | H | en.default.json:1118 area. Fabricated sustainability claims: "Last updated November 2026", "Target: end of 2027", "Free return labels for empties", "A refill for tint" | Real-brand liability, do not ship. Gate or remove. |
| planet | progress | vm-planet-progress | DIFFERENT | H | planet_progress: "9 of 12 products recyclable", "6 of 12 glass", "2 of 12 refill"; the store has 19 products | Remove invented counts. |
| planet | refill | vm-planet-refill | GATED | D | vm-planet-refill.liquid:25 `all_products['barrier-serum']` and `['daily-moisturiser']`. The HTML always shows 2 product cards; Liquid shows none, only the copy. | Make the handles settings. |
| planet | faq | vm-planet-faq | OK | - | - | none |
| planet | whole page | page.planet | MISSING | D | P1 | none |
| pro | hero | vm-pro-hero | DIFFERENT | L | image slot people--holding-glass-bottle, blank | P4. |
| pro | range ("Every shade, side by side") | vm-pro-range | GATED | D | vm-pro-range.liquid:5 `all_products['second-skin-tint']`, 'soft-cover-concealer', 'cheek-lip-balm'. All three absent, so the whole section is empty. When a product exists its title is a fixed locale string, not product.title. | Iterate the store's products. |
| pro | benefits | vm-pro-benefits | DIFFERENT | L | pro_benefits: "30% off", "$8", "1 day reply", "30 days" (en.default.json:1188) | P2. |
| pro | apply | vm-pro-apply | OK | - | form | none |
| pro | whole page | page.pro | MISSING | D | P1 | none |
| promotions | hero | vm-promotions-hero | DIFFERENT | L | promotions_hero: "Free shipping on orders over $45", "$8 back", "30 days" (en.default.json:1650); image collection-banners--cheek-and-lip needs a collection `cheek-and-lip`, absent | P2. |
| promotions | offers (h2 "On now") | vm-promotions-offers | GATED | D | vm-promotions-offers.liquid:3,8,13 `all_products['prep-and-tint-set']`, 'travel-prep-kit', 'shade-sample-kit'. Offer cards are removed if the product is missing. The text blocks "Free shipping over $45", "$8 back", "Under $45 shipping is $5" stay. | P2, P5. |
| promotions | adds (h2 "Small adds under $30") | vm-promotions-adds | GATED | D | vm-promotions-adds.liquid:14 6 hardcoded handles; the section can render as a heading with no cards. Cards use `blko-vm-product-card`, not the HTML's hardcoded markup. | Use a collection. |
| promotions | terms | vm-promotions-terms | DIFFERENT | L | promotions_terms "$45 or more after discounts. Under $45, shipping is $5" | P2. |
| promotions | whole page | page.promotions | MISSING | D | P1 | none |
| recycling | guide (h2 "Where each part goes") | vm-recycling-guide | DIFFERENT | L | vm-recycling-guide.liquid:121-586: 12 hardcoded makeup products as `to: 'product-...'` links (404) and packshots by handle (blank); 28 makeup terms | Rebuild from the store's products. |
| recycling | steps | vm-recycling-steps | OK | - | identical, 2210 bytes | none |
| recycling | mailback | vm-recycling-mailback | DIFFERENT | L | "free label ... email within 2 working days" (recycling_mailback) is an invented promise | P2. |
| recycling | whole page | page.recycling | MISSING | D | P1 | none |
| refer | hero | vm-refer-hero | GATED | C | vm-refer-hero.liquid:19-21: `{% if customer %}` calls `/apps/blocko/referral`, so the invite stays empty in Canvas and when the app is not connected. "$10 off a first order of $40" is hardcoded (P2). | none for C; P2 as above. |
| refer | steps | vm-refer-steps | DIFFERENT | L | "$10 in credit", "first order of $40 or more" (refer_steps) | P2. |
| refer | rail (h2 "Good first orders") | vm-refer-rail | GATED | D | vm-refer-rail.liquid:18 6 hardcoded handles (second-skin-tint, shade-sample-kit, soft-cover-concealer, cheek-lip-balm, prep-and-tint-set, barrier-serum), each gated `p == blank`. Cards are simplified: HTML shows price, shade count and tagline, Liquid depends on `custom.on_skin` and `custom.tagline` metafields. | P5. |
| refer | band | vm-refer-band | GATED | D | vm-refer-band.liquid:2 `all_products['second-skin-tint']`: with no tint the ribbon of 10 shade names is empty | P5. |
| refer | faq | vm-refer-faq | DIFFERENT | L | "$10 store credit per friend", "under $40" (en.default.json refer_faq); shop.name is already applied | P2. |
| refer | whole page | page.refer | MISSING | D | P1 | none |
| refill | refill-main (h1 "Restock your skin prep") | vm-refill-main | GATED | D | vm-refill-main.liquid:16-18 `barrier-serum`, `daily-moisturiser`; items with no product are skipped. The HTML always shows 2 cards with "$42/$36" and "View"; Liquid shows none. `refill_items != blank` hides the list. Page image: prep-and-tint-set packshot, blank. | Make the handles settings. |
| refill | whole page | page.refill | MISSING | D | P1 | none |
| rewards | rewards-main (h1 "Beauty rewards") | vm-rewards-main | DIFFERENT | L | en.default.json:1879. Fully invented programme: "1 point per $1", "100 points", tiers "Under $150 / $350 / $650 a year", "Give $10, get $10", "500 points = $10"; `points_per_dollar` is not read. | P2: a loyalty programme is not in blocko-beauty (the brain lists Joy). |
| rewards | rewards-main | vm-rewards-main | GATED | C | vm-rewards-main.liquid:3 `/apps/blocko/loyalty` feed for the balance; guest vs signed-in via `customer` | Blank in Canvas. |
| rewards | rewards-main, 4 photos | vm-rewards-main | DIFFERENT | L | slots prep-and-tint-set, lip-oil on-skin, brow-gel on-skin, travel-prep-kit (rewards-main.liquid:8-20); `_lifestyle--programs--rewards.webp` falls back to products by name length | P4, P5. |
| rewards | whole page | page.rewards | MISSING | D | P1 | none |
| shade-finder | finder-quiz (h2 "Find your shade") | vm-shade-finder-quiz | DIFFERENT | L | 9 `finder-depth-N` images always blank (vm-shade-finder-quiz.liquid); line 142 `all_products['shade-sample-kit']` is gated by `kit.title != blank`; line 162 results use second-skin-tint and soft-cover-concealer | The quiz is a makeup shade-matching tool. It has no meaning for skincare. Do not ship. |
| shade-finder | finder-faq (h2 "Other ways to choose") | vm-shade-finder-faq | DIFFERENT | D | links shades and the sample kit (404) | P1. |
| shade-finder | whole page | page.shade-finder | MISSING | D | P1 | none |
| shades | shades-hero (h1 "The shade guide") | vm-shades-hero | DIFFERENT | L | arm-swatches image blank (vm-shades-hero.liquid:13) | P4. |
| shades | shades-guide (h2 "Every second skin tint shade") | vm-shades-guide | GATED | D | vm-shades-guide.liquid:2-3 `all_products['second-skin-tint']` and `['soft-cover-concealer']`. Both absent, so the shade wall, depth comparison and formula chooser are all empty. The HTML section is 72 KB. | Shade tools are makeup-only. |
| shades | whole page | page.shades | MISSING | D | P1 | none |
| store-locator | stores-locator (h1 "Find a counter") | vm-store-locator-main | DIFFERENT | L | The HTML has 2 hardcoded stores (West End Portland, Capitol Hill Seattle, Google Maps links). Liquid replaces them with a feed from `/apps/blocko/locator` (vm-store-locator-main.liquid:3). Skeleton items only until it answers. | C in Canvas. On the store, empty if the app has no stores. |
| store-locator | main image | vm-store-locator-main | DIFFERENT | L | line 13: `data-vm-demo-art` attribute left in markup; slot vanity--limestone-vanity, blank (P4) | Remove the attribute. |
| store-locator | page | page.store-locator | DIFFERENT | D | The store page "Loading store locator from Stockist" (audit.md:133) is hidden by P6 | none |
| student | hero | vm-student-hero | DIFFERENT | L | vm-student-hero.liquid:4-6 handles second-skin-tint, soft-cover-concealer, cheek-lip-balm. Price strip "$92 / $78.20 with student pricing" is computed by Liquid; stat "15%" (student_hero stat_discount) is hardcoded. Image people--getting-ready-side-by-side, blank. | P2, P4. |
| student | steps | vm-student-steps | DIFFERENT | L | "Free shipping over $45 and the free shade swap still apply" (en.default.json:1391 area) | P2. |
| student | starter (h2 "Your first three") | vm-student-starter | GATED | D | vm-student-starter.liquid:4-6 the same 3 handles. Empty on this store. | P5. |
| student | faq | vm-student-faq | OK | - | - | none |
| student | whole page | page.student | MISSING | D | P1 | none |
| whats-in-it | whats-in-it (h1 "What's in it") | vm-whats-in-it | DIFFERENT | L | vm-whats-in-it.liquid:44,66 link /products/second-skin-tint and /products/soft-cover-concealer (404); 3 images blank (tint-drop-on-glass, tint packshot, concealer c1-fair) | P4, P5. |
| whats-in-it | whole page | page.whats-in-it | MISSING | D | P1 | none |

## Summary per page

OK / MISSING / GATED / DIFFERENT count the section rows above, plus the page-level "whole page missing" row where one exists. L, H, D and C count the table rows for that page.

| page | OK | MISSING | GATED | DIFFERENT | L | H | D | C |
|---|---|---|---|---|---|---|---|---|
| about | 0 | 1 | 1 | 2 | 1 | 1 | 2 | 0 |
| accessibility | 1 | 0 | 1 | 1 | 0 | 0 | 2 | 0 |
| affiliates | 2 | 1 | 0 | 3 | 3 | 0 | 1 | 0 |
| contact | 1 | 0 | 0 | 2 | 1 | 1 | 0 | 0 |
| events | 0 | 1 | 0 | 4 | 2 | 1 | 2 | 0 |
| faq | 0 | 0 | 0 | 3 | 2 | 1 | 0 | 0 |
| guarantee | 2 | 1 | 1 | 3 | 3 | 0 | 2 | 0 |
| planet | 1 | 1 | 1 | 3 | 1 | 2 | 2 | 0 |
| pro | 1 | 1 | 1 | 2 | 2 | 0 | 2 | 0 |
| promotions | 0 | 1 | 2 | 2 | 2 | 0 | 3 | 0 |
| recycling | 1 | 1 | 0 | 2 | 2 | 0 | 1 | 0 |
| refer | 0 | 1 | 3 | 2 | 2 | 0 | 3 | 1 |
| refill | 0 | 1 | 1 | 0 | 0 | 0 | 2 | 0 |
| rewards | 0 | 1 | 1 | 2 | 2 | 0 | 1 | 1 |
| shade-finder | 0 | 1 | 0 | 2 | 1 | 0 | 2 | 0 |
| shades | 0 | 1 | 1 | 1 | 1 | 0 | 2 | 0 |
| store-locator | 0 | 0 | 0 | 3 | 2 | 0 | 1 | 0 |
| student | 1 | 1 | 1 | 2 | 2 | 0 | 2 | 0 |
| whats-in-it | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |

Totals (84 rows; 10 have no cause because they are OK): OK 10, MISSING 15, GATED 14, DIFFERENT 40. Causes: L 30, H 6, D 31, C 2.

The MISSING rows are all whole-page rows (P1). There is no HTML section without a block. The refer and rewards C rows are the app-proxy feeds. Store-locator's feed is tagged L in its row but is also C in Canvas.

## Visible demo text and images (all pages)

- Visible "velmae" in HTML main text: about (Velmae began at a makeup counter), accessibility (help@velmae.example), refer (Anyone with a Velmae account). The Liquid replaces all three with `shop.name` or `shop.email`. This is fine, the defect is in the HTML only (H).
- The demo files-manifest images are never output (`blko-vm-store-img` skips demo files). Result: images are either dropped or are an unrelated product image (P4).
- No broken `.html` links in the HTML for these pages. In Liquid, links to non-existent targets: /pages/{legal, order-tracking, shade-finder, shades, refill, recycling, refer, guarantee, planet, rewards, about}, /products/{second-skin-tint, shade-sample-kit, travel-prep-kit, complexion-brush, soft-cover-concealer, cheek-lip-balm, brow-set-gel, lip-treatment-oil, prep-and-tint-set, barrier-serum, daily-moisturiser, melting-cleansing-balm}, /collections/skin-prep.
