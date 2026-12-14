# Cellar: brief

Store: blocko-beauty (Vintner's Daughter). Theme id: cellar. Language: EN-US.

## Business
- Botanical skincare in small batches, plus perfume oils and one scarf. 20 products, 5 collections (store-data.json).
- Price: high ($10 sample to $740). Audience: buyers of premium skincare.
- Apps in scope: Reviews only (stars on cards, summary + review list on product, one review band on home). Product page has no bundle. Home may show one static "set" band built from real products.

## Look
- Direction: Cellar. Dark warm near-black background, cream text, brass button, oxblood accent for badges and stars.
- Fonts: Cormorant Garamond (headings), Manrope (body). Radius 2px.
- Kit: brand-kit.json (validateKit: 0 errors).
- Tone: quiet, assured, exact. Short lines. No result promises, no claim words.
- Simple: few sections, lots of space, real product photos, no generated imagery unless a slot has no own photo.

## Page set (short, user 2026-12-14)
Designed: home, product, collection, policy (CSS for .shopify-policy__*).
Minimal, reuse the same components: page, contact, accessibility, cart, 404, password, blog, article. No search page, no contact-information policy page.
Not in scope: every page.* special, customers/*, gift_card (store sells no gift card).

## Data
Real store products and collections only (store-data.json): titles, prices, sizes, images from cdn.shopify.com. Reviews are mock, marked data-blko-mock.
