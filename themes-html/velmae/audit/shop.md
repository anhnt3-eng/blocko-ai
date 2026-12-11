# Velmae audit: group "shop"

Audit commit 231c20b, static read only (no storefront run). Store blko-beauty = Vintner's Daughter skincare (19 products; collections gift-of-glow, impact, sets, the-holiday-shop-2026, travel; plus 7 empty sample collections per `blocko-brain/../.blocko-beauty-import/audit.md:52`, not re-verified).

Assumption to verify on the live store: blko-beauty has none of the `custom.*` product metafields listed in `store-data.json`, and no Page with handle shade-finder, rewards or wishlist. Every GATED/D row below rests on this.

Cause rule: **H** = demo copy, handle, image slot or markup copied from the HTML. **L** = the port dropped, broke or added logic. **D** = block hides correctly because the store lacks data. **C** = works only on a storefront or proxy.

Paths: Liquid = `themes/velmae/...`, HTML = `themes-html/velmae/html/...`. Line numbers refer to commit 231c20b. No section is fully MISSING: every HTML section has a block; the damage is in gating, hardcoded demo handles and dropped data hooks.

## Table

### Layout, shared by every page (audited once)

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| layout (all) | aside.blko-vm-announcement "Free shipping over $45 and a free shade swap..." (index.html:156, home only) | vm-announcement (layout/theme.liquid:62, home only) | GATED | D | Renders only when settings.free_shipping_threshold or shade_swap_days is set; config/settings_data.json is {} (vm-announcement.liquid:4-16) | Fill Store rules in theme settings, or accept no announcement (home is 44px shorter, queue #4). |
| layout (all) | header.blko-vm-header (index.html:169) | vm-header (layout/theme.liquid:63) | DIFFERENT | L | 8 nav links hardcoded to demo collections complexion, cheek-and-lip, brow, skin-prep, new, bestsellers (vm-header.liquid:27-41); only `sets` exists on blko-beauty. Wishlist icon goes to /pages/wishlist (vm-header.liquid:16), page absent. "Saved shades, # items" and "Bag, # items" are English-only attrs (vm-header.liquid:16,18). Snippet blko-vm-store-collections.liquid was written for this fallback and no file calls it. | Build nav from linklists.main-menu (store has Shop all, Gift of Glow, Impact, Sets, Holiday Shop, Travel, Our Story, FAQ, Contact) or call blko-vm-store-collections. |
| layout (all) | div#shopify-section-header-group__mega-menu (cart.html:238) | vm-mega-menu (layout/theme.liquid:64) | DIFFERENT | L | Collection links not gated: vm-mega-menu.liquid:29-37, 67-77, 105-115, 143-153. Find-your-shade link not gated: lines 39, 79, 117, 155 (header gates it). Product lists gated on 8 demo handles (lines 18-22, 57-61, 97-99, 135-137), so each "Favourites" panel prints its heading over an empty list. | Gate links on collections[...]/pages[...]; fill panels from the store menu or collections. |
| layout (all) | footer.blko-vm-footer (index.html:3310) | vm-footer (layout/theme.liquid:68) | DIFFERENT | L | Ungated links: collection-complexion, -cheek-and-lip, -skin-prep (vm-footer.liquid:52-56) and Journal -> /blogs/journal (vm-footer.liquid:89); blko-beauty blog is "News". Policy links resolve. | Gate on collections[...], read footer linklist, point Journal at the real blog. |
| layout (all) | footer sign-up, search sheet and popup copy | vm-footer, vm-search-overlay, vm-popup | DIFFERENT | H | Makeup copy copied from HTML: "Shade advice by email", "New shades, restock notes and one daylight tip a fortnight" (en.default.json:223-224), "Search products and shades" (en.default.json:619), "Looking for a match? Find your shade" | Reword locale for the store category or make copy settings. |
| layout (all) | dialog.blko-vm-search-sheet live suggestions (index.html:3681) | vm-search-overlay (layout/theme.liquid:72) | DIFFERENT | L | Overlay JS fetches predictive search with section_id and needs template[data-search-fragment] (assets/blko-vm-search-overlay.js:164-172). No theme file emits it and Canvas has no Section Rendering API (CONVERSION-NOTES "Deviations"). Typing always ends in "Suggestions did not load". Popular searches loop skips all/frontpage but still counts them toward the 7 cap (vm-search-overlay.liquid:28). | Render suggestions client-side from routes.predictive_search_url JSON, or drop live suggest. |
| layout (all) | Bestsellers picks in the search sheet | vm-search-overlay.liquid:34-37 | DIFFERENT | D | Heading says "Bestsellers" but the list falls back to collections.all when collections["bestsellers"] is empty (it is on blko-beauty) | Label by source, or hide heading on fallback. |
| layout (all) | dialog.blko-vm-quick (index.html:3812) | vm-quick-view (layout/theme.liquid:73) | DIFFERENT | L | Quick view JS fetches the product URL with section_id and expects template[data-quick-fragment] (assets/blko-vm-quick-view.js:54-66). Nothing in the theme emits it; every "Quick view" link on collection and search ends in "Quick view is unavailable". Default link is /products/second-skin-tint (vm-quick-view.liquid:12). | Return a fragment from a product view template (e.g. product.quick.liquid with ?view=quick) and fetch that; or remove the quick links. |
| layout (all) | dialog cart drawer + aside.blko-vm-bag-summary (index.html:3830, 4048) | vm-cart-drawer (layout/theme.liquid:74) + templates/cart.drawer.liquid | OK | - | Same dialog, head, lines, promo, rows, summary. Refresh fetches /cart?view=drawer (templates/cart.drawer.liquid) | - |
| layout (all) | aside.blko-vm-cookie, dialog.blko-vm-popup, blko-vm-notify | vm-cookie, vm-popup, vm-notify (layout/theme.liquid:70,71,75) | OK | - | Cookie and notify match. Popup text changed from "$8 back on your first order" to "Join our list" on purpose (en.default.json popup) | - |
| layout (all) | Current offers panel (announcement button target) | vm-offers (layout/theme.liquid:69) | GATED | D | Renders only when free_shipping_threshold or shade_swap_days is set (vm-offers.liquid:8) | Same settings as announcement. |

### index (home)

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| index | section.blko-vm-home-hero "Prep and tint, together" (index.html:859) | vm-home-hero | DIFFERENT | L | Mobile <picture><source media="(max-width: 749px)"> dropped (index.html:866 vs vm-home-hero.liquid:6-8). Image comes from blko-vm-store-img: no `sets` collection image, so first product of collections.all (blko-vm-store-img.liquid:23-30). | Port the mobile source (store image at a narrower width). |
| index | hero copy and CTA | vm-home-hero.liquid:10-13 | DIFFERENT | H | Makeup copy "Prep and tint, together / Serum, moisturiser and your tint shade in one set" (en.default.json:341-342). CTA "Shop the set" goes to /products/prep-and-tint-set via vm-url (vm-url.liquid:31): 404 on blko-beauty. | Make title, text and CTA settings; default CTA to the sets collection. |
| index | section.blko-vm-home-bestsellers "Our favourites" with 3 tabs (index.html:880) | vm-home-bestsellers | DIFFERENT | D | Tabs read collections bestsellers, complexion, cheek-and-lip (vm-home-bestsellers.liquid:2). None has products on blko-beauty, so the block falls back to one "Shop all" tab with collections.all, 8 items (lines 14-20). | Expected on a new catalog; make handles a setting. |
| index | "See on skin" toggle on home cards | blko-vm-product-card.liquid:35 | DIFFERENT | L | Any third product photo is treated as an on-skin photo (item.media[2]); on skincare it shows a random image under a "See on skin" button (card.liquid:93-95) | Use the toggle only when custom.on_skin exists. |
| index | section.blko-vm-home-categories "Tint, colour and skin prep" 5 tiles (index.html:2404) | vm-home-categories | GATED | D | Renders when any of complexion, cheek-and-lip, brow, skin-prep, sets exists (vm-home-categories.liquid:2-11). `sets` exists; the empty sample collections from the 2026-12-10 import (audit.md:52) also count (a collection with 0 products is not blank), so tiles link to empty collections with no image (line 27). | Gate on products_count > 0; read real collections. |
| index | categories heading | en.default.json:337 | DIFFERENT | H | "Tint, colour and skin prep" is makeup copy on a skincare store | Reword or make a setting. |
| index | section "See it on skin" with 4 clips (index.html:2440) | vm-home-shoppable-video | DIFFERENT | L | Cards are gated per product (vm-home-shoppable-video.liquid:28) but the section head (lines 9-17) and empty track are not: heading and intro print over zero cards, because second-skin-tint, soft-cover-concealer, cheek-lip-balm and brow-set-gel are absent (queue #7). | Wrap the whole section in a "has at least one clip" gate. |
| index | clip <video> | vm-home-shoppable-video.liquid:31 | DIFFERENT | H | HTML video has poster only, no src or <source> (index.html:2470; same on all 4 clips); port copies this, so no clip plays even with products present | Add real video files or hide the block. |
| index | section.blko-vm-home-campaign "The one that disappears" (index.html:3101) | vm-home-campaign | DIFFERENT | H | CTA "Shop the tint" -> /products/second-skin-tint (vm-home-campaign.liquid:11, vm-url.liquid:29): 404. Copy "Sheer tint with a soft satin finish" (en.default.json home_campaign). Image = collections.all.products[1] product shot, alt dropped (vm-home-campaign.liquid:4; store-img.liquid:31-34) | Link to a collection, set copy from settings. |
| index | section.blko-vm-home-programs: Find your shade, Sample kit, Rewards (index.html:3116) | vm-home-programs | GATED | D | Needs (page shade-finder AND product second-skin-tint) or product shade-sample-kit or (page rewards AND settings.points_per_dollar > 0) (vm-home-programs.liquid:2-17). None true, block hidden. Images use blko-vm-store-img slots that return an arbitrary product photo (store-img.liquid:36-38). | Expected hide; shade-finder gate keyed to a demo product handle. |
| index | section.blko-vm-home-promise "Shades are chosen on skin" (index.html:3142) | vm-home-promise | GATED | D | Whole block requires all_products["second-skin-tint"] (vm-home-promise.liquid:8). Absent, so hidden. The gate depends on a demo handle although the content is brand-wide. | Gate on settings only; reword makeup copy. |
| index | section.blko-vm-home-reviews "Worn in daylight" (index.html:3205) | vm-home-reviews | GATED | D | Needs Judge.me shop.metafields.judgeme.reviews_grid or product review_widget_data (vm-home-reviews.liquid:5-35); blko-beauty has Judge.me with 5-20 imported reviews, expected to render if the metafields are written. | Verify metafields on the live store. |
| index | reviews photo figure | vm-home-reviews.liquid:51 | DIFFERENT | L | store-img has no case for the "about" slot, returns nothing, and an empty <figure class="blko-vm-home-reviews-photo"> is still printed | Print the figure only when the image exists. |
| index | review item: "Wears shade 05 Medium cool" + skin note (index.html:3205+) | snippets/vm-home-review-item.liquid | DIFFERENT | L | Shade and skin lines replaced by "Verified buyer" and reviewer name (vm-home-review-item.liquid:10-14). Intentional per queue #3. | - |
| index | div[data-fixture-section=press] (index.html:3293) | - | OK | - | Empty in HTML, nothing to render | - |
| index | <head>: title "Home \| Velmae", lang="", no meta description, no canonical (index.html:7) | layout/theme.liquid + snippets/seo-meta.liquid | OK | - | HTML defects (H) cured by seo-meta and request.locale; lighthouse note in velmae-queue.md | - |

### collection template: shared audit, then per-page rows

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| collection (shared) | div#shopify-section-collection-grid > bar: crumbs, count, Filter and sort (collection.html:836) | vm-collection-grid:54-132 | OK | - | Same nav, count, facet form. Active filters use storefront filtering (shelf.filters). Sort list from shelf.sort_options. | - |
| collection (shared) | header.blko-vm-collection-intro h1 (collection.html:1161) | vm-collection-grid:134-139 | DIFFERENT | L | Adds a description line when the collection has one (HTML has none). H1 text is the store title, not the HTML title. | OK, no action. |
| collection (shared) | banner frame (blko-vm-collection-banner-frame) | vm-collection-grid:18-31,140-150 | DIFFERENT | D | Shows when shelf.image exists or handle is in banner_handles; blko-beauty collections have no image (collections.json image null), so brow/complexion/... would show the first product packshot as a "banner" (line 146 override). | Set collection images, or show banner only for a real image. |
| collection (shared) | ul.blko-vm-collection-grid with product cards (collection.html:1171) | vm-collection-grid:167-180 + blko-vm-product-card | OK | - | Same li > card > quick link structure. Card has dead `{% if false %}` vendor line (blko-vm-product-card.liquid:103) and placeholder_svg_tag grey box when no image (line 71, breaks "no grey placeholders"). | Remove dead code; hide card image block instead of grey SVG. |
| collection (shared) | a.blko-vm-collection-quick "Quick view" | vm-collection-grid:176 | DIFFERENT | L | Link works but quick view fails (see layout row) | See layout. |
| collection (shared) | badge span.blko-vm-collection-badge | vm-collection-grid:173-175 | GATED | D | custom.browse_badge metafield; HTML has 0 badges, so no change | - |
| collection (shared) | empty state and pagination (not in HTML) | vm-collection-grid:151-165,183-189 | DIFFERENT | L | Extra blocks not in the HTML. Empty state shows "No products found" for collections with 0 products | OK, desirable. |
| collection (shared) | <head> title "<name> \| Velmae", no meta description (collection.html:8) | seo-meta.liquid | OK | - | HTML defect (H) cured: meta from collection.description or vm.seo.collection_description | - |
| collection (Shop all) | Shop all, 12 products | /collections/all via vm-url "collection" | OK | - | routes.all_products_collection_url; store has 19 products | - |
| collection-bestsellers | Bestsellers, 8 products, no banner | collections/bestsellers | GATED | D | Handle `bestsellers` not on blko-beauty (sample collection is "Best sellers", 0 products). Page 404 or "No products found". | Create the collection or relink. |
| collection-brow | Brow, 1 product, banner (collection-brow.html) | collections/brow | GATED | D | Handle absent or empty (audit.md:52). Banner slug "brow" listed in banner_handles (vm-collection-grid.liquid:9) | Create products or remove. |
| collection-cheek-and-lip | Cheek and lip, 2 products, banner | collections/cheek-and-lip | GATED | D | Same as brow | - |
| collection-complexion | Complexion, 3 products, banner | collections/complexion | GATED | D | Same as brow | - |
| collection-new | New, 3 products, no banner | collections/new | GATED | D | Same; "New" sample collection has 0 products | - |
| collection-skin-prep | Skin prep, 3 products, banner | collections/skin-prep | GATED | D | Same; skincare store would fit this page but the handle is empty | - |
| collection-tools | Tools, 1 product, no banner | collections/tools | GATED | D | Handle not on blko-beauty; also not in header or footer | - |
| collection-sets | section.blko-vm-sets builder: h1 "Sets and gifts" + "Build your prep and tint" + one set card (collection-sets.html:836) | vm-sets-builder via collection.liquid:2 (handle `sets`) | DIFFERENT | L | Heading levels swapped: HTML h1 in builder (collection-sets.html:841) and h2 "Shop the sets" on the grid (collection-sets.html:1029); Liquid builder h2 (vm-sets-builder.liquid:12) and grid h1 with store title "Sets" (vm-collection-grid.liquid:135). Builder product defaults to all_products["prep-and-tint-set"], else collection.products.first (vm-sets-builder.liquid:3-6), so it works on blko-beauty. | Align heading text and levels with HTML. |
| collection-sets (copy) | "Build your prep and tint" | en.default.json sets_builder | DIFFERENT | H | Makeup copy on a skincare store | Reword. |

### product template (and set): shared audit, then per-page rows

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| product (shared) | blko-vm-product buy box: gallery, title, price, rating, shade picker, add, notify, details (product.html:853) | vm-product-main | DIFFERENT | D | Renders for any product. Shade picker needs option "Shade" (vm-product-main.liquid:172); blko-beauty uses "Size"/"Title", so a native select or hidden id shows. Gallery slots on-skin, shade range, texture read custom.on_skin, arm_swatches, texture (lines 33-35), not present. | Expected; data follows the store. |
| product (shared) | Bundle offer "Prep and tint set" (product.html:1163) | vm-product-main:30,75,227-234 | GATED | D | bundle_product = settings bundle or all_products["prep-and-tint-set"], absent -> hidden. Copy "Cleanser, serum and tint in your shade" (en.default.json:565) is demo text. | Pick a set via block setting. |
| product (shared) | "Packed in one working day." under In stock | vm-product-main:264 | DIFFERENT | H | Hardcoded claim shown on every product (en.default.json:568), not tied to any setting | Move to a setting; blank hides. |
| product (shared) | Trust list: free shipping, shade swap; Earn points | vm-product-main:251-256,265-269 | GATED | D | Needs settings free_shipping_threshold, shade_swap_days, points_per_dollar; all blank | Fill Store rules. |
| product (shared) | Pairs with row | vm-product-main:271-285 | GATED | D | Needs custom.pairs_with on the product | - |
| product (shared) | details panels: Description, Ingredients, How to use, Product details | vm-product-main:286-321 | DIFFERENT | D | Description falls back to product.description; Ingredients and How to use need custom.ingredients / custom.how_to_use; Product details shows when type or SKU exists (blko-beauty has Type) | - |
| product (shared) | "Shipping and returns" panel (not in HTML) | vm-product-main:322-329 | DIFFERENT | L | Extra panel printing the first 32 words of shop policies, absent from product.html | Keep or remove deliberately. |
| product (shared) | set detection | vm-product-main:16 and blko-vm-product-card.liquid:115 | DIFFERENT | L | Buy box tests product.type == "Set" (exact); card tests type contains "set". blko-beauty type is "Skincare Set", so sets lose the Contents panel and bundle suppression. | Use the same `contains` test in both. |
| product (shared) | section.blko-vm-pdp-claims (product.html:1572) | vm-product-claims | GATED | D | custom.claims (list) or custom.results (json) required (vm-product-claims.liquid:26) | Create metafields or accept hide. |
| product (shared) | section.blko-vm-pdp-compare "Swatched and blended" (soft-cover-concealer only) | vm-product-compare | GATED | D | custom.on_skin AND custom.arm_swatches (vm-product-compare.liquid:15). HTML shows it only on product-soft-cover-concealer, same in Liquid. | - |
| product (shared) | section.blko-vm-pdp-ingredients "What’s in it" (product.html:1671) | vm-product-ingredients | GATED | D | custom.ingredients or custom.key_ingredients (vm-product-ingredients.liquid:19-23) | - |
| product (shared) | section.blko-vm-pdp-use "How to use" (product.html:1708) | vm-product-use | GATED | D | custom.application_steps or custom.how_to_use (vm-product-use.liquid:23) | - |
| product (shared) | section.blko-vm-pdp-recycle "When it’s empty" (product.html:1774) | vm-product-recycle | GATED | D | custom.recycle_steps (vm-product-recycle.liquid:9); skincare store sells no refill | - |
| product (shared) | section.blko-vm-pdp-faq "Questions" (product.html:1804) | vm-product-faq | GATED | D | custom.faq json (vm-product-faq.liquid:14) | - |
| product (shared) | section#VmProductReviews with 5 static demo reviews (product.html:1844-2038) | vm-product-reviews | DIFFERENT | C | HTML prints 5 demo reviews by name and date; Liquid builds the list in JS from /apps/blocko/reviews (vm-product-reviews.liquid:44; blko-vm-reviews-feed.js). Canvas shows "Loading reviews" (queue #6). Without rating metafields it shows the empty state with makeup copy "Tried it? Tell us how it wore and which shade you chose" (en.default.json:599). | Verify on storefront; reword empty copy. |
| product (shared) | blko-vm-product-recent "Recently viewed" (product.html:2295) | vm-product-shelf | OK | - | Same element, hidden until JS finds history (vm-product-shelf.liquid:16) | - |
| product (shared) | dialog.blko-vm-product-zoom and sticky bar (product.html:1551) | inside vm-product-main:368-388 | OK | - | Present | - |
| product (shared) | HTML <head>: title "<name> \| Velmae", robots noindex,nofollow, lang="", no canonical (product.html:7) | seo-meta.liquid | OK | - | HTML defects (H) cured by seo-meta (noindex only on search, cart, gift_card, password) | - |
| product (shared) | template product.set vs product | templates/product.set.liquid | DIFFERENT | L | Byte-identical to templates/product.liquid (diff shows no difference), so the `set` suffix adds nothing | Delete or give the set its own blocks. |
| product (shared) | store products vs HTML products | /products/<demo handle> | DIFFERENT | D | blko-beauty has 19 Vintner’s Daughter skincare products (active-botanical-serum, the-signature-set, ...). None of the 12 demo handles exists, so each product-* HTML page has no live counterpart; the template renders whatever product is open. | Nothing to fix in theme. |
| product | HTML sections: second-skin-tint: claims, ingredients, use + video, recycle, faq, reviews, shelf; pairs-with (barrier serum), bundle (set), points, shade picker (10 shades, 1 sold out + notify), trust lines | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-barrier-serum | HTML sections: claims, ingredients, use, recycle, faq, reviews, shelf; bundle, points, subscription purchase fieldset (selling plans), notify, shipping trust without swap | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-brow-set-gel | HTML sections: claims, ingredients, use + video, recycle, faq, reviews, shelf; bundle, points, 3 text/colour shades, notify, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-cheek-lip-balm | HTML sections: claims, ingredients, use + video, recycle, faq, reviews, shelf; bundle, points, 4 shades, notify, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-complexion-brush | HTML sections: no claims; ingredients, use, recycle, faq, reviews, shelf; bundle, points, trust, no shades | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-daily-moisturiser | HTML sections: no claims; ingredients, use, recycle, faq, reviews, shelf; bundle, points, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-lip-treatment-oil | HTML sections: no claims; ingredients, use, recycle, faq, reviews, shelf; bundle, points, 4 shades, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-melting-cleansing-balm | HTML sections: no claims; ingredients with texture panel, use, recycle, faq, reviews, shelf; bundle, points, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| product-shade-sample-kit | HTML sections: no claims, no bundle; shade-range fieldset (option "Shades"), points, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. Shade-range fieldset only when option name is "shades" (vm-product-main.liquid:186); kit credit line uses settings.sample_kit_credit (blank). | Create products and metafields, or accept the short page (queue #5). |
| product-soft-cover-concealer | HTML sections: claims, COMPARE slider, ingredients, use + video, recycle, faq, reviews, shelf; bundle, points, 8 shades, notify, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. Compare slider block exists (vm-product-compare) and is gated on custom.on_skin + arm_swatches. | Create products and metafields, or accept the short page (queue #5). |
| product-travel-prep-kit | HTML sections: no claims, no bundle; ingredients, use, recycle, faq, reviews, shelf; points, trust | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. | Create products and metafields, or accept the short page (queue #5). |
| set | HTML sections: prep-and-tint-set: claims, ingredients, use, recycle, faq, reviews, shelf; 12 shades, "What’s in the set" contents panel, points, trust; no bundle, no pairs | templates/product.liquid blocks vm-product-* (same as shared) | GATED | D | All gated rows above apply. blko-beauty has no matching product handle and no custom.* metafields (store-data.json:product_metafields), so the page shows buy box, reviews and shelf only. Contents panel from custom.contents or description when type is "Set" (vm-product-main.liquid:287-291); template product.set is identical to product. | Create products and metafields, or accept the short page (queue #5). |

### cart (+ drawer)

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| cart | HTML structure: <main> opens before announcement, header, mega menu (cart.html:144-159) and closes after drawer and notify (cart.html:1328) | layout/theme.liquid:62-67 | OK | - | HTML defect (H): header and drawers sit inside main, "Skip to content" lands on a block holding the header. Liquid layout places header before <main>, so the port is correct. | - |
| cart | h1 "Your bag" + item count + "Go to checkout summary" (cart.html:845) | vm-cart-page:8-19 | OK | - | Same | - |
| cart | offers bar and gift panel (not in HTML page) | vm-cart-offers (vm-cart-page.liquid:20) | GATED | D | Needs free_shipping_threshold or gift_threshold+gift_product; blank so hidden. HTML cart page has none (CONVERSION-NOTES). | - |
| cart | ul.blko-vm-bag-lines with 2 demo lines (tint, balm) (cart.html:871) | vm-cart-line snippet | DIFFERENT | D | HTML lines are mock items. "Change shade" panel and "View shades" link only when the first option is "shade" (vm-cart-line.liquid:24), so skincare lines (Size) show the plain variant title. Hardcoded 10-shade hex list in logic (vm-cart-line.liquid:16; same in blko-vm-shade-colour.liquid:10) while its doc says a "Shade colours" setting exists, and settings_schema has none. | Delete hardcoded hex list. |
| cart | aside Order summary: code, subtotal, checkout (cart.html:1027) | vm-cart-page:32-55 | OK | - | Same; adds cart-level discount rows and applied-code list | - |
| cart | empty bag state (not in HTML) | snippets/vm-cart-empty | DIFFERENT | H | Copy "Find your shade", "Browse bestsellers" (en.default.json cart_empty); button hidden when page shade-finder is absent; bestsellers rail falls back to all products | Reword. |
| cart | dialog drawer (cart.html:1062) and notify (cart.html:1300) | layout blocks | OK | - | Rendered by layout | - |
| cart | <title>Velmae</title> (cart.html:7) | seo-meta.liquid | OK | - | HTML defect (H): title is only the brand name, no page title; cured by seo-meta; noindex kept | - |

### search (+ overlay)

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| search | section.blko-vm-results h1 "Results for tint", form, count, type tabs, filter, grid (search.html:841) | vm-search-results | OK | - | Same structure; HTML is a frozen result for "tint", Liquid is live (search.performed). Adds paginate by 12 and article/page entries. | - |
| search | Popular searches list on the landing/no-result view | vm-search-results:14-17,33-46 | DIFFERENT | H | Default list "tint,concealer,brow gel,lip balm" (en.default.json:632) on a skincare store; heading "Popular right now" over collections.all. | Make a setting, default from collection titles. |
| search | no-results block: "Find your shade" button | vm-search-results:156 | GATED | D | Needs page shade-finder; absent | - |
| search | Quick view link on result cards | vm-search-results:131 | DIFFERENT | L | See layout quick-view row | - |
| search | filter and sort details (not in HTML) | vm-search-results:86-120 | DIFFERENT | L | Shown only when search.filters/sort_options exist; extra vs HTML | - |
| search | <head> title "Search \| Velmae", no robots, no canonical (search.html:7) | seo-meta.liquid | OK | - | HTML defect (H); Liquid adds noindex for search | - |

### 404

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| 404 | section.blko-vm-content--404-recovery: label, h1 "This page has moved on", lede, search form (404.html:836) | vm-404-recovery:14-27 | OK | - | Same | - |
| 404 | quick chips: Second skin tint, Soft cover concealer, Find your shade, Shop everything, Home | vm-404-recovery:30-34 | DIFFERENT | H | Chips 1-2 bound to demo handles second-skin-tint and soft-cover-concealer (vm-404-recovery.liquid:4-5); hidden on blko-beauty, leaving 2 chips (everything, home). Find-your-shade gated on the page. | Use collections or best products. |
| 404 | portrait image (404.html:853-854) | vm-404-recovery:37-39 | DIFFERENT | L | Slot "_lifestyle--vanity--oak-vanity" has no case in blko-vm-store-img, returns nothing; the `.blko-vm-content__media--portrait` box prints empty | Drop the wrapper when no image. |
| 404 | shelf "Popular right now - What people are matching this week." | vm-404-recovery:41-56 | DIFFERENT | H | Copy from makeup mock (en.default.json 404_recovery.what_people_are_matching); products from bestsellers or all (ok) | Reword. |
| 404 | <head> title "404 \| Velmae" | seo-meta.liquid | OK | - | HTML title carries brand (H), cured | - |

### gift-card

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| gift-card | section.blko-vm-p7--gift-product: card photo, h1 "Digital gift card", intro, amounts, recipient fields (gift-card.html:839) | vm-gift-product via templates/product.gift-card.liquid | GATED | D | Only used by a product assigned template suffix `gift-card`. blko-beauty has no gift-card product (products.csv has 19 skincare handles), so the theme prints h1 "Gift card" plus "The gift card is not available right now" (vm-gift-product.liquid:63-66). | Create the gift card product and assign the template. |
| gift-card | card photo | vm-gift-product:19-23 | DIFFERENT | L | Falls back to store-img slot "programs--gift-card", which returns collections.all.products[name.size mod 4] i.e. an unrelated product photo (blko-vm-store-img.liquid:36-38) | Fall back to nothing. |
| gift-card | Recipient page (gift_card.liquid, not in HTML) | templates/gift_card.liquid | DIFFERENT | L | No HTML counterpart; no QR (CONVERSION-NOTES). Own <html> via layout none, no header or footer. | OK. |
| gift-card | <head> title "Gift card product \| Velmae", lang="" (gift-card.html:7) | seo-meta.liquid | OK | - | HTML defects (H) cured | - |

### wishlist

| page | HTML section | Liquid block | status | cause | evidence (file:line) | fix |
|---|---|---|---|---|---|---|
| wishlist | div#shopify-section-wishlist-main: h1 "Saved shades", grid, empty state, "Still between shades?" (wishlist.html:836) | vm-wishlist-main via templates/page.wishlist.liquid | GATED | D | Template applies only to a Page with template suffix `wishlist`; blko-beauty pages are about, accessibility, faq, subscription-program, contact, history, careers... none named wishlist, so /pages/wishlist is 404 and the header heart (vm-header.liquid:16) points to it. | Create a page "Wishlist" with the wishlist template (needs approval: data creation). |
| wishlist | saved items fetch | vm-wishlist-item via templates/product.wish-item.liquid | OK | - | blko-vm-c-wishlist.js fetches /products/<handle>?view=wish-item; localStorage handles | - |
| wishlist | "Open the shade finder" link in care band | vm-wishlist-main.liquid:21 | DIFFERENT | L | Link is not gated on pages["shade-finder"] (other blocks gate it); broken on blko-beauty. Copy "Saved shades", "Still between shades?" is makeup wording (en.default.json:312, 1811). | Gate the band. |

## Summary per page

Counts include the shared rows of the page's template. Layout rows are counted once under "layout" and not added to each page.

| page | OK | MISSING | GATED | DIFFERENT | L | H | D | C |
|---|---|---|---|---|---|---|---|---|
| layout (all pages) | 2 | 0 | 2 | 7 | 5 | 1 | 3 | 0 |
| index | 2 | 0 | 4 | 10 | 5 | 4 | 5 | 0 |
| collection | 7 | 0 | 2 | 8 | 6 | 0 | 4 | 0 |
| collection-bestsellers | 3 | 0 | 2 | 4 | 3 | 0 | 3 | 0 |
| collection-brow | 3 | 0 | 2 | 4 | 3 | 0 | 3 | 0 |
| collection-cheek-and-lip | 3 | 0 | 2 | 4 | 3 | 0 | 3 | 0 |
| collection-complexion | 3 | 0 | 2 | 4 | 3 | 0 | 3 | 0 |
| collection-new | 3 | 0 | 2 | 4 | 3 | 0 | 3 | 0 |
| collection-sets | 3 | 0 | 1 | 6 | 4 | 1 | 2 | 0 |
| collection-skin-prep | 3 | 0 | 2 | 4 | 3 | 0 | 3 | 0 |
| collection-tools | 3 | 0 | 2 | 4 | 3 | 0 | 3 | 0 |
| product | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-barrier-serum | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-brow-set-gel | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-cheek-lip-balm | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-complexion-brush | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-daily-moisturiser | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-lip-treatment-oil | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-melting-cleansing-balm | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-shade-sample-kit | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-soft-cover-concealer | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| product-travel-prep-kit | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| set | 3 | 0 | 10 | 8 | 3 | 1 | 13 | 1 |
| cart | 5 | 0 | 1 | 2 | 0 | 1 | 2 | 0 |
| search | 2 | 0 | 1 | 3 | 2 | 1 | 1 | 0 |
| 404 | 2 | 0 | 0 | 3 | 1 | 2 | 0 | 0 |
| gift-card | 1 | 0 | 1 | 2 | 2 | 0 | 1 | 0 |
| wishlist | 1 | 0 | 1 | 1 | 1 | 0 | 1 | 0 |
| **all unique rows in this file** | 22 | 0 | 39 | 42 | 23 | 11 | 46 | 1 |
