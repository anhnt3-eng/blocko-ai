# Cellar conversion notes

Source: `themes-html/cellar/html` (16 shipped pages; pages.html and preview.html are design-review only). Dialect: Canvas (no sections/, no JSON templates).

## Page to template map
| HTML page | Template | Blocks |
|---|---|---|
| index | index | hero, product-row, story, collection-tiles, set-feature, reviews-band |
| collection | collection | collection-head, collection-grid (filter drawer inside) |
| product | product | product-main (accordion inside), reviews, related-products, review-dialog |
| cart | cart (+ cart.drawer for the drawer refresh) | page-head, cart-page, cart-recommendations |
| page, accessibility | page | page-head, page |
| contact | page.contact | page-head, contact-form (contact details inside) |
| blog | blog | blog-head, post-list |
| article | article | article-head, article, related-posts |
| 404 | 404 | not-found |
| password | password (+ layout/password.liquid) | password |
| policy, policy-* (5) | `/policies/*` through layout (`request.page_type == 'policy'`) | policy |

Global blocks from layout/theme.liquid: announcement-bar, header, footer, cart-drawer, search-overlay, mobile-menu.

## Data rule
Nothing from the demo store is stored in the theme: no product names, prices, addresses, phone numbers, emails or photos. Everything is read from Liquid objects (shop, collections, products, pages, blogs, shop.policies, linklists, cart). Where Liquid has no data the block hides, or a blank-by-default block setting takes over. No image from themes-html is copied: product, collection and article images come from the store.

## Tokens
`tokens.css` is a byte copy of the HTML file (static `--blko-*` values). Brand changes go through the Blocko app brand kit, not through the theme.

## JS mapping
| HTML | Liquid theme |
|---|---|
| catalog.js | search-overlay.js |
| preview.js | search-overlay.js |
| all other CSS/JS | byte-identical flat copy in assets/ (except below) |

## JS diverged (allowed by M2)
| File | Change |
|---|---|
| cart-drawer.js | reads and writes the Shopify cart (/cart/change.js, /cart/add.js), refreshes from /cart?view=drawer (cart page: /cart); mock cart removed |
| search-overlay.js | product suggestions from /search/suggest.json (products only, no results page link); mock catalog removed |
| product-main.js | variant options from the product JSON, add to bag through /cart/add.js |
| reviews.js | reads and writes /apps/blocko/reviews; sections stay hidden until the proxy answers; mock list removed |
| newsletter.js | client checks, then the real Shopify customer and contact forms submit; done state comes from Liquid |
| filters.js | storefront filtering (GET form, sort_by, chips are links); mock client filtering removed |
| card-ratings.js | new file: card ratings from /apps/blocko/reviews/ratings |

## Unused HTML images
- img/favicon.svg: the demo favicon; the theme reads settings.favicon

## Deviations
- Filter drawer button says "Show products" (the HTML updated the count live); the count is in the toolbar after the page reloads.
- Product page has no short summary line above the sizes: the description sits in the accordion only.
- Contact details (email, phone, address) come from shop.email, shop.phone and shop.address, and hide when the store has none.
- Footer Help column: the Help menu setting, then the `footer` menu, then the shop policies plus the contact and accessibility pages when they exist.
- Header and mobile menu follow the `main-menu` list (or the Main menu setting).
- Announcement bar, story and product feature have no data source: blank settings hide them.
- Social links come from Social links theme settings; blank hides the icon.
- Reviews and card ratings show only when the Blocko proxy (or the reviews metafields) answers.


## Known gaps
- Pages hub and preview board (pages.html, preview.html) are design-review only and not shipped.
- Nested components (filter-drawer, product-accordion, product-card, post-card, contact-details) live inside their parent block or a snippet, not in their own blocks/ file.
- vi locale was written by an agent: needs a human review.
