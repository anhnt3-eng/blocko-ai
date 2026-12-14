# Changelog

## Unreleased
- Home "Our favourites": every card shows its price under the name and rating (the rule that hid non-sale prices is gone).
- Home hero and campaign band: lighter scrim, a gradient only behind the text side so the photo reads clearly. Campaign band is capped at 760px tall, uses a 1000/1600/2000 srcset with object-fit cover, and clips horizontal overflow.
- Home blocks (hero, favourites, campaign text, journal, plus hidden programs, promise, video, reviews) share the page container: page width and margin tokens from base CSS, so left edges line up with categories and footer.
- Footer: a policy already in the footer menu is not repeated in the bottom bar (Liquid skips it by URL; mock drops Refund and Shipping there).

## 0.9.0 (2026-12-11)
- Gate run (sellable + Liquid-ready): HTML validates with html-validate, one h1 per page, head has lang, description, Open Graph and icon, no canonical or noindex on indexable pages.
- Filter and sort is one drawer at every width, anchored to the viewport edge, with a backdrop. Ticking a box updates the "Show N products" count in place; the button applies.
- One thin brand scrollbar defined once in base CSS; no hidden scrollbars.
- Shoppable video no longer depends on JS for its default state.
- Last row with fewer cards than columns is centred. states.html adds compare-at price, sold out, one and five products.
- Package docs: README, LICENSES, images.json, links.json, components.html, VERSION.
