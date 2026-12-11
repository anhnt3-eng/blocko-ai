# Velmae audit, group: content (commit 231c20b, static, read-only)

Paths: HTML = `themes-html/velmae/html/<page>.html`; Liquid = `themes/velmae/...` at 231c20b (read through git).
Cause key: L = Liquid conversion, H = HTML source, D = store data missing (blko-beauty = skincare "Vintner's Daughter"), C = Canvas-only.
Store facts used: store-data.json lists blog `journal`, 26 pages, article metafield `custom.products`; README says the store is makeup-shaped (shade, concealer, brow) while blko-beauty is skincare.

## Page to template map (checked)
| HTML page | Template | Block(s) |
|---|---|---|
| journal | templates/blog.liquid | vm-journal-index |
| article-* (6) | templates/article.liquid | vm-article-reading |
| legal | templates/page.legal.liquid | vm-legal-reading |
| policy-* (4) | no template; layout/theme.liquid:66 renders snippet vm-policy when `request.page_type == 'policy'` | vm-policy |
| account | templates/page.account.liquid and templates/customers/account.liquid | vm-account-main |
| login / register | templates/customers/login.liquid / register.liquid | vm-login-main / vm-login-register |
| order-tracking | templates/page.order-tracking.liquid | vm-order-tracking-main |
| sitemap | templates/page.sitemap.liquid | vm-sitemap |
| (no HTML) | list-collections, password, page | vm-list-collections, vm-password, vm-page-body |

## Table
| page | HTML section | Liquid block | status | cause | evidence | fix |
|---|---|---|---|---|---|---|
| journal | mast: h1 "The counter journal" + lede | vm-journal-index | DIFFERENT | H, D | h1 is `blog.title` (store-data: "Journal"), journal-index.liquid:15; lede is locale `vm.journal_index.lede` "...caring for your makeup" (en.default.json, journal_index.lede); same text in journal.html mast | Reword lede in HTML source and locale to be category-neutral; set blog title in store |
| journal | chips nav (Prep, Shade, Routine, Tools) | vm-journal-index | GATED | D | `blog.all_tags.size > 0`, journal-index.liquid:18. HTML chips are hardcoded text | Tag the articles; none needed in theme |
| journal | lead article (image, h2, excerpt, "Read the guide") | vm-journal-index | GATED | D | needs page 1, no tag filter, `blog.articles.size > 0`, journal-index.liquid:8-11; image needs `lead.image` :32; excerpt falls back to content | Give articles a featured image and excerpt |
| journal | article card list (5 cards) | vm-journal-index | OK | - | journal-index.liquid:45-62; loop skips lead; card image gated on `article.image` :49, label on `article.tags.first` | none |
| journal | (not in HTML) pagination and empty state | vm-journal-index | OK | - | :65-73; extra and correct | none |
| journal | image alt fallback | vm-journal-index | DIFFERENT | L | `alt: lead.image.alt \| default: lead.title` :32 and :49: filters are not allowed inside a filter argument, so `default` runs on the whole `<img>` and the title fallback never applies. HTML always has an alt | Build alt first with `{%- assign alt = x.image.alt \| default: x.title -%}` then pass `alt: alt` |
| article-* (template) | breadcrumb nav (journal link + tag link) | vm-article-reading | GATED | D | tag link needs `article.tags.first`, article-reading.liquid:16; blog name is `blog.title` not "The counter journal" | Tag articles |
| article-* | h1 | vm-article-reading | OK | - | :18, one h1 | none |
| article-* | lede | vm-article-reading | GATED | D | `article.excerpt` blank hides it, :7 and :19 | Write an excerpt per article |
| article-* | meta (author, date) | vm-article-reading | OK | - | :20-23; author = `article.author \| default: shop.name` (HTML: "The counter team") | none |
| article-* | hero image | vm-article-reading | GATED | D | `{% if article.image %}` :25 | Add featured image |
| article-* | hero parallax attribute | vm-article-reading | DIFFERENT | L | `data-vm-parallax: '0.55'` is written after `\| default: article.title,` :28, so it becomes an argument of `default` and is dropped; the `<img>` loses `data-vm-parallax` that base.js reads. Same alt problem as journal | Pass alt through a variable, keep `data-vm-parallax` inside `image_tag:` |
| article-* | TOC nav + prose body | vm-article-reading | OK | - | :31-37; `blko-vm-contents` + `{{ article.content }}`. Body is store content (HTML bodies are makeup how-to copy) | none |
| article-* | product shelf (heading + 1 or 2 cards) | vm-article-reading | GATED | D | `article.metafields.custom.products.value` :9 and :38, max 4 :42. Needs article metafield (store-data: article_metafields) and products that exist; HTML products (tint, concealer, brush) are not skincare | Create metafield definition, link skincare products |
| article-* | shelf heading text "In this guide" | vm-article-reading | DIFFERENT | H | Heading repeats the TOC title in HTML (article-*.html shelf-head h2) and Liquid copies it, :40. Wrong label for a product shelf | Fix in HTML to "Featured in this guide" and re-port |
| article-* | share nav (browse + copy link) | vm-article-reading | OK | - | :50-53 | none |
| legal | mast: crumb, h1 "Legal", lede | vm-legal-reading | DIFFERENT | H | lede locale `vm.legal_reading.lede` mentions "returns and shade swaps"; h1 = `page.title` | Neutral wording in HTML + locale |
| legal | policy cards (4 policies) | vm-legal-reading | GATED | D | loop `shop.policies`, legal-reading.liquid:20; empty if the store has no policy text | Fill store policies |
| legal | accessibility card | vm-legal-reading | DIFFERENT | L | link to `vm-url accessibility` = /pages/accessibility, no `pages['accessibility']` gate (footer gates it, footer.liquid:99) | Gate with `pages['accessibility'] != blank` |
| legal | cookie card | vm-legal-reading | OK | - | links to /policies/privacy-policy, same as HTML | none |
| legal | prose body | vm-legal-reading | DIFFERENT | H | `page.content` else fallback `vm.legal_reading.body_html` = "a person on the counter team replies within one working day" (Velmae-only voice) | Neutral fallback in HTML + locale |
| legal | help band | vm-legal-reading via snippet vm-help-band | OK | - | links contact and faq via vm-url (/pages/contact, /pages/faq, ungated; pages exist in store-data) | none |
| policy-* (4, template) | crumb + h1 | snippet vm-policy | OK | - | vm-policy.liquid:19-22; crumb "Legal" goes to /pages/legal | none |
| policy-* | TOC nav | vm-policy | OK | - | :24-27 | none |
| policy-* | body | vm-policy | GATED | D | `{% if pol != blank %}` :15; `policy` object, else loop `shop.policies` by `request.path`. If the policy is empty the whole `<main>` is empty. HTML bodies are Velmae demo copy (shade swaps, Shade finder answers, 3 "Velmae" in terms) and are never shipped | Fill the 4 policies in Shopify admin |
| policy-* | title shown twice (h1 + `shopify-policy__title h2`) | vm-policy | DIFFERENT | H | HTML has h1 and an h2 with the same text; port copies it, vm-policy.liquid:30 | Drop the inner title h2 in HTML + snippet |
| policy-* | other policies cards | vm-policy | GATED | D | `others > 0` :34, from `shop.policies` | Fill other policies |
| policy-* | help band | vm-policy | OK | - | :48 | none |
| account | h1 + lede | vm-account-main | OK | - | account-main.liquid:30-31; guest sees sign-in prompt :90-95 (not in HTML) | none |
| account | Profile panel | vm-account-main | OK | - | :34-38 | none |
| account | "Last shade ordered" panel | vm-account-main | GATED | D | needs an order line whose first product option is named "shade", :10 and :33. Skincare products use Size or Title, so panel never shows; same test hides shade label in order list (vm-account-orders.liquid:15) | Accept (hide) or generalise to "last item ordered" |
| account | Quick links (Saved, Addresses, Sign out) | vm-account-main | OK | H | HTML links Manage addresses and Sign out both to account.html (broken); Liquid uses `routes.account_addresses_url` and `routes.account_logout_url`, :55-58 | none (HTML defect is already fixed in Liquid) |
| account | Order history (2 orders) | vm-account-main + snippet vm-account-orders | OK | - | :61-80; `customer.orders` | none |
| account | page wiring | page.account.liquid, customers/account.liquid | GATED | D | New customer accounts keep login on shopify.com; page.account needs a page with handle `account` (templates/page.account.liquid:1 comment). vm-url sends the header icon to /pages/account only when `customer` is set (vm-url.liquid, 'account') | Create page handle account with template page.account |
| login | h1 + lede "See the shades you ordered..." | vm-login-main | DIFFERENT | H | lede is makeup copy in HTML and locale `vm.login_main.lede` | Neutral wording |
| login | sign-in form | vm-login-main | OK | - | login-main.liquid:10-15, `customer_login` form with errors | none |
| login | recover password form | vm-login-main | OK | - | :16-23 | none |
| login | photo figure | vm-login-main | DIFFERENT | L, H | HTML uses demo photo (`data-vm-demo-art`, `_lifestyle--people--morning-mirror`). Liquid asks `blko-vm-store-img` :24, which has no case for `people` (blko-vm-store-img.liquid:36 handles only collection-banners, home, programs), so the src is blank. The `<figure>` is still printed, so the grid keeps two columns (account-programs.css:33 `:has(.blko-vm-p7-login-photo)`) with an empty right half | Print the `<figure>` only when `vm_src != blank`; decide on a store image for the slot |
| login | template reachable | customers/login.liquid | GATED | D | With new customer accounts /account/login redirects to shopify.com; this template is not shown | Accept; or switch the store to classic accounts |
| register | h1 + lede | vm-login-register | DIFFERENT | H | same makeup lede (`vm.login_register.lede`) | Neutral wording |
| register | create-account form | vm-login-register | OK | - | login-register.liquid:8-12, `create_customer` form | none |
| register | aside "Keep your shade close" | vm-login-register | DIFFERENT | H | copy about "exact shade you ordered" (`vm.login_register.aside_title`, `aside_text`) | Neutral wording |
| register | template reachable | customers/register.liquid | GATED | D | same new-accounts redirect | Accept |
| order-tracking | h1 + intro | vm-order-tracking-main | OK | - | order-tracking-main.liquid:5 | none |
| order-tracking | "Hi Maya" account header | vm-order-tracking-main | GATED | D, C | whole account view needs `customer` :6; guests get a sign-in prompt :123-130; `customer` is unset in Canvas, so the draft always shows the guest view. HTML shows only the logged-in mock | Check on storefront while signed in |
| order-tracking | latest order card (status, timeline, items, running late) | vm-order-tracking-main | GATED | D | `orders.size > 0` :14-15 | Place a test order |
| order-tracking | timeline steps | vm-order-tracking-main | DIFFERENT | L | only Ordered and Shipped can be set (:17-24); "Out for delivery" and "Delivered" never get `is-done` (HTML shows step 3 done). Known gap in CONVERSION-NOTES | Hide the last 2 steps or read carrier status via Blocko proxy |
| order-tracking | "Track parcel" button + carrier line | vm-order-tracking-main | GATED | D | `ff.tracking_url` / `ff.tracking_number` :59-62 | Fulfil an order with tracking |
| order-tracking | earlier orders list | vm-order-tracking-main | GATED | D | `orders.size > 1`, limit 5, :73 | Second test order |
| order-tracking | delivery questions band | vm-order-tracking-main | OK | - | :133-141 | none |
| sitemap | h1, lede, search form | vm-sitemap | OK | - | sitemap.liquid:13-25 (h1 = `page.title`) | none |
| sitemap | jump nav | vm-sitemap | GATED | D | Shop entry needs menu :30; journal entry needs `blogs['journal']` :32 | Create `main-menu` and blog handle journal |
| sitemap | Shop menu tree | vm-sitemap | GATED | D | `linklists['main-menu']` with links, :6 and :39. The HTML tree (Complexion > Tint, Concealer...) is invented from the mock | Fill main-menu |
| sitemap | Collections grid | vm-sitemap | OK | - | :58-72 all `collections`, no empty-collection filter | none |
| sitemap | Products list | vm-sitemap | OK | - | `collections.all.products` limit 100 | none |
| sitemap | Pages list (21 links) | vm-sitemap | DIFFERENT | L | handles hardcoded `pages_list` :8, no `pages[handle]` check; links to rewards, refer, pro, student, affiliates, events, shade-finder, shades... 404 where the page is absent. Header and footer gate the same links, sitemap does not | Gate each item with `pages[handle] != blank` |
| sitemap | Journal group (articles) | vm-sitemap | GATED | D | `blogs['journal']` hardcoded :7 | Use `blogs.first` or setting |
| sitemap | Help and policies | vm-sitemap | OK | - | policies from `shop.policies`; account/cart/search links from `routes` | none |
| sitemap | help aside (Find your shade, Contact) | vm-sitemap | DIFFERENT | L | button to /pages/shade-finder ungated, label makeup-only | Gate on `pages['shade-finder']` |
| list-collections | (no HTML source) heading + "Shop all" | vm-list-collections | OK | H | no `list-collections.html` exists, so no parity check; borrows home-categories CSS and tile snippet | Add an HTML page or note as Liquid-only |
| list-collections | collection tiles | vm-list-collections | GATED | D | skips `all`, `frontpage`, `products_count == 0`, list-collections.liquid:13 | none |
| list-collections | tile without photo | snippet blko-vm-home-category-tile | DIFFERENT | L | falls back to grey `placeholder_svg_tag` (tile.liquid:18) against the no-grey-placeholder rule | Print text-only tile |
| list-collections | pagination | vm-list-collections | DIFFERENT | L | `paginate collections by 24` is applied before the empty filter, so pages can show fewer tiles than 24 | Minor, accept |
| password | (no HTML source) lead, form, owner link | vm-password in layout/password.liquid | OK | H | no `password.html`; layout has no header or footer by design; reuses class `blko-vm-content--404-recovery` | Add HTML source if parity is wanted |
| password | layout head/body | layout/password.liquid | OK | - | noindex, canonical, base.css; no base.js (reveal not needed) | none |
| page (plain) | (no HTML source) page body | vm-page-body | GATED | D, L | renders only when `page.content != blank` (page-body.liquid:6-7); a plain page with an empty body prints an empty `<main>` with no h1 | Print the h1 even when body is blank |
| customers/* | order.liquid | (none) | MISSING | L | templates/customers has only account, login, register. "Order details" links go to `order.customer_url` (vm-account-orders.liquid:12, order-tracking-main.liquid:57) | Add template (needed only with classic accounts) |
| customers/* | addresses.liquid | (none) | MISSING | L | "Manage addresses" = `routes.account_addresses_url` (account-main.liquid:57) | Add template or hide the link |
| customers/* | reset_password.liquid | (none) | MISSING | L | the reset email link lands on a missing template | Add template |
| customers/* | activate_account.liquid | (none) | MISSING | L | same | Add template |
| page.login / page.register | page templates listed by store-data | (none) | MISSING | L | store-data.json `page_template_map` lists `page.login` and `page.register`, `pages` lists login and register; templates/ has neither, so /pages/login renders vm-page-body (blank) | Remove from store-data or add templates |
| layout | announcement | vm-announcement (theme.liquid:62) | GATED | D | index only; text needs `settings.free_shipping_threshold` or `shade_swap_days` (announcement.liquid:4-14). HTML pages show an empty container too | Fill Store rules or accept |
| layout | header brand and tools (search, account, saved, bag) | vm-header | OK | - | header.liquid:6-18; logo = `settings.logo` else text `shop.name`; HTML wordmark PNG is not used. Account link to /pages/account and saved link to /pages/wishlist are ungated | none |
| layout | header nav (7 collection links + Find your shade) | vm-header | DIFFERENT | L, D | static: complexion, cheek-and-lip, brow, skin-prep, sets, bestsellers, new, no `collections[...]` gate, header.liquid:29-41; labels are makeup (locale `vm.header.complexion`...). Only Find your shade is gated :43. A skincare store gets 404 links | Build nav from `linklists['main-menu']` or gate each by `collections[handle]` |
| layout | mega menu panels (8) | vm-mega-menu | DIFFERENT | L | same static collection links, 9x `collection-bestsellers`... ungated (mega-menu.liquid:35 and on), 8x ungated Find your shade :39 | Same fix as header nav |
| layout | mega "Favourites" product lists | vm-mega-menu | GATED | D | each `all_products['handle']` (tint, concealer, balm, serum...) | Store needs those handles |
| layout | footer newsletter signup | vm-footer | DIFFERENT | H | copy "Shade advice by email / New shades, restock notes..." is makeup text (locale `vm.footer.shade_advice_by_email`) | Neutral copy |
| layout | footer Shop column | vm-footer | DIFFERENT | L, D | complexion, cheek-and-lip, skin-prep, sets ungated, footer.liquid:49-56; gift card gated | Gate or use menu |
| layout | footer Help, About, Programs columns | vm-footer | GATED | D | each link needs `pages[handle]` or `all_products[...]` (:95-110); Returns and Shipping links are ungated policy URLs (:62-64). Labels "Find a counter", "Shade sample kit" are makeup | Create pages or accept |
| layout | footer base (copyright, policy links, payments) | vm-footer | OK | - | `shop.name`, `now \| date`; policy links go to /policies/* (ungated) | none |
| layout | footer country/language form | vm-footer | GATED | D | only when `localization.available_countries.size > 1` or languages > 1 | none |
| layout | mobile menu | none | MISSING | H | HTML has no drawer: `.blko-vm-header-start` is empty (journal.html:153) and at <= 880px account and saved icons are hidden (blko-vm-header.css:43). Liquid copies this; on mobile the nav is a scroll row | Design a mobile menu in HTML, then port |
| layout | `/apps/blocko/beacon.js` | theme.liquid | DIFFERENT | L | README.md:5 says layout loads it; `grep beacon` finds nothing in layout, snippets or blocks | Add the script or fix the README |

## Per-page summary
Counts are rows of the table for that page. Article rows are counted once for the template; policy rows once for the template.

| page | OK | GATED | DIFFERENT | MISSING | L | H | D | C |
|---|---|---|---|---|---|---|---|---|
| journal | 2 | 2 | 2 | 0 | 1 | 1 | 3 | 0 |
| article-* (template, 6 pages) | 4 | 4 | 2 | 0 | 1 | 1 | 4 | 0 |
| legal | 2 | 1 | 3 | 0 | 1 | 2 | 1 | 0 |
| policy-* (template, 4 pages) | 3 | 2 | 1 | 0 | 0 | 1 | 2 | 0 |
| account | 4 | 2 | 0 | 0 | 0 | 1 | 2 | 0 |
| login | 2 | 1 | 2 | 0 | 1 | 2 | 1 | 0 |
| register | 1 | 1 | 2 | 0 | 0 | 2 | 1 | 0 |
| order-tracking | 2 | 4 | 1 | 0 | 1 | 0 | 3 | 1 |
| sitemap | 4 | 3 | 2 | 0 | 2 | 0 | 3 | 0 |
| list-collections | 1 | 1 | 2 | 0 | 2 | 1 | 1 | 0 |
| password | 2 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| page.liquid | 0 | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| customers/* and page.login/register | 0 | 0 | 0 | 6 | 6 | 0 | 0 | 0 |
| layout/theme.liquid shared | 2 | 4 | 5 | 1 | 4 | 2 | 6 | 0 |
| **Total** | 29 | 26 | 22 | 7 | 20 | 14 | 28 | 1 |

(Account Quick links is OK; its H tag marks an HTML defect Liquid already fixed. Rows with two causes count once per cause.)

## Per-article differences (article template audited once)
| article | tag | hero in HTML | shelf products in HTML | prose sections |
|---|---|---|---|---|
| a-five-minute-base | Routine | cheek-lip-balm--clay | cheek-lip-balm, brow-set-gel | 3 h2 |
| caring-for-your-brush | Tools | none (HTML has no hero, Liquid would show one if the article has an image) | complexion-brush | 3 h2 |
| compare-shades-in-daylight | Shade | second-skin-tint--arm-swatches | shade-sample-kit | 3 h2 |
| how-to-layer-tint | Prep | second-skin-tint--packshot | second-skin-tint, barrier-serum | 4 h2 |
| where-to-apply-concealer | Shade | soft-cover-concealer--c4-medium | soft-cover-concealer | 3 h2 |
| winter-skin-and-base | Prep | daily-moisturiser--50-ml | daily-moisturiser | 3 h2 |

All six: author "The counter team", no inline images or links in the body, shelf heading "In this guide" (H), five of six makeup-specific topics. Only winter-skin and brush topics fit a skincare store; the rest need new article text (D).

## Cross-page flags
- Visible "Velmae" text in Liquid: none. Every brand string goes through `shop.name` (locale keys named `velmae_*` hold `{{ name }}`; en.default.json:228, 251, 262, 265, 308, 309). Unused demo strings remain in locale: `velmae_sets_on_a_stone` (:340), `velmae_began_at_a_makeup` (:832).
- Visible "Velmae" in the HTML sources (all 12 pages): title (line 8), header logo aria and alt (154-155), footer logo alt, "About Velmae", "Velmae Pro", "© 2026 Velmae". Mock only, not shipped (H, low).
- Demo images: only login photo (dropped, see table). Order and account images come from `item.image`. No manifest image appears on these pages.
- Links to missing targets: HTML side none (all .html targets exist). Liquid side: header/mega/footer collection links, sitemap pages list, legal accessibility card, mega "Find your shade", and "Order details" with no customers/order template.
- Makeup wording on a skincare store: journal lede, legal lede, login and register copy, footer newsletter, footer labels (Find a counter, Shade sample kit), header labels.
- HTML head: every page has `lang="en"`, canonical, no meta description; in Liquid `seo-meta` supplies them. Not a defect for these pages.
