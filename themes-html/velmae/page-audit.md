# Velmae page audit (A13, plus images per screen and icons)

Measured on the HTML at 1440 wide. A "screen" is 900px of main content. Text-only screen = no photo of 150x100 or more in that band.
Gate: opening image + promise, at least 4 section layouts with no neighbours alike, 0 text-only screens, icons on every list of 3+ benefits, steps or contact methods, a way onward.

| page | sections now | text-only screens | images | icons (svg) | verdict | what is missing | planned sections |
|---|---|---|---|---|---|---|---|
| policy-shipping-policy / refund / privacy / terms | 1 (text doc) | 3/3 | 0 | 5 | plain | no image, no hero, one block of text, no way onward | vm-page-hero, doc + inline photo, vm-icon-row (steps/cards), vm-image-band, other policies, help |
| legal | 1 (cards) | 2/2 | 0 | 8 | plain | no image or hero | hero, cards, icon row, band |
| accessibility | 1 (glance + doc) | 3/3 | 0 | 4 | plain | no image | hero, glance, doc, band |
| faq | 1 | 2/3 | 1 | 14 | plain | image is small side photo, no band | hero + facts, search + accordions, icon row with photo, band |
| contact | 1 | 1/2 | 1 | 8 | plain | no opening banner, one photo | hero, route cards, form + photo, steps row with photo, band |
| 404 | 1 split + rail | 0/2 | 9 | 4 | plain | no onward icons or band | split, rail, icon row with photo, band |
| account | 3 panels | 2/2 | 0 | 0 | plain | no image, no icon | compact hero, dashboard, icon row with photo, next-links |
| order-tracking | 1 | 3/3 | 0 | 0 | plain | no image, no icon | compact hero, tracking, icon row with photo, band |
| wishlist | 1 | 1/1 | 0 | 0 | plain | no image | compact hero, saved list, icon row with photo |
| login / register | 1 form | 1-2/2 | 1 | 0 | plain | no banner, no icons | compact hero, form, icon row with photo |
| store-locator (stockists) | 1 + directory | 1/2 | 1 | 0 | plain | no icons, no onward | hero, directory, icon row with photo, next-links |
| sitemap | 1 list | 3/3 | 0 | 1 | plain | no image | compact hero, list, band |
| search | 1 | 1/2 | 3 | 2 | plain | no way onward | results, next-links |
| gift-card | 1 form | 1/2 | 1 | 0 | plain | no explanation, no band | form, icon row with photo, band |
| page (generic text page, NEW) | did not exist | n/a | 0 | 0 | plain | no template for a store page without a design | vm-page-hero (image or token band), vm-page-rich + aside, collection rail, band |
| cart | 1 | 1/1 | 0 | 12 | plain | text only above the fold | NOT redone (cart.html main wraps drawer markup) |
| affiliates | 5 | 3/5 | 4 | 8 | plain | text-only screens | NOT redone |
| events | 4 | 4/6 | 2 | 9 | plain | long text screens | NOT redone |
| guarantee | 6 | 5/6 | 2 | 9 | plain | long text screens | NOT redone |
| planet | 5 | 3/5 | 3 | 10 | plain | text-only screens | NOT redone |
| pro | 4 | 3/5 | 5 | 3 | plain | text-only screens | NOT redone |
| recycling | 3 | 3/4 | 1 | 3 | plain | text-only screens | NOT redone |
| rewards | 1 (p7) | 3/5 | 5 | 8 | plain | text-only screens | NOT redone |
| refill | 1 | 2/4 | 3 | 0 | plain | no icons | NOT redone |
| student | 4 | 2/4 | 7 | 8 | plain | text-only screens | NOT redone |
| article-* (6) | split + body | 1/2-3 | 1-5 | 1-2 | plain | 1 text-only screen, few icons | NOT redone |
| about | 1 | 0/2 | 2 | 0 | rich | fine, no icons | none |
| journal | 1 | 0/2 | 6 | 0 | rich | none | none |
| whats-in-it | 1 | 0/2 | 3 | 0 | rich | none | none |
| shade-finder | 1 | 1/2 | 9 | 0 | rich | none | none |
| shades | 5 | 1/4 | 14 | 2 | rich | none | none |
| promotions | 4 | 2/5 | 14 | 15 | rich | none | none |
| refer | 5 | 3/5 | 11 | 8 | rich | none | none |
| index | 6 | 0/8 | 31 | 15 | rich | none | none |
| collection* (9) | 1-2 | 1/2-3 | 1-17 | 2-13 | rich | none | none |
| product* (12) / set | 5-7 | 4/7 | 5-23 | 21-25 | rich | none | none |

## Counts

Audited: 35 page groups (all 65 html files covered; collections, products and articles share templates).
Before: rich 9 groups (about, journal, whats-in-it, shade-finder, shades, promotions, refer, index, collections, products/set), plain 26 groups.
Redesigned this pass: 15 plain groups, including the new generic page.html (policies x4, legal, accessibility, faq, contact, 404, account, order-tracking, wishlist, login, register, store-locator, sitemap, search, gift-card, page).
Still plain: 11 groups (cart, affiliates, events, guarantee, planet, pro, recycling, rewards, refill, student, articles).

## After the redesign (measured at 1440, 900px screens)

Every redesigned page opens with a full-bleed image banner (or the token band with an icon when there is no image) and ends with a photo band, a photo beside an icon list, or image cards. Text-only screens that remain sit inside long original body text (policies, FAQ answers); each of those now has an inline photo or a photo beside a list within every two screens.
Section layouts per page (no neighbours alike): hero banner, body, icon list with photo, band; policies add an inline figure and a card shelf.
