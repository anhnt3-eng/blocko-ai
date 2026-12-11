# blocko-beauty real data (read-only, 2026-12-11)

Source: storefront JSON/sitemap and admin lists in an own 9022 tab. Store brand "Vintner's Daughter", skincare, 19 products, password-protected storefront.

## Pages (handles, from sitemap_pages)
contact, data-sharing-opt-out, accessibility, faq, subscription-program, history, careers, our-story, living-symphony, stockists, store-locator, impact, limited-edition, joy-subscription, avada-faqs.
Absent: about, shade-finder, shades, rewards, wishlist, planet, pro, student, promotions, events, refer, refill, recycling, guarantee, whats-in-it, affiliates, sitemap, order-tracking, legal.

## Menus (handle: items)
- main-menu: Shop all (/collections/all), Gift of Glow, Impact, Sets, The Holiday Shop 2026, Travel, Our Story (/pages/our-story), FAQ, Contact.
- footer: Refund policy, Privacy policy, Terms of service, Shipping policy, Contact information, Accessibility, Subscription program, Contact, Stockists, Careers, Search, Your Privacy Choices.
- customer-account-main-menu: Orders, Profile.

## Collections (storefront collections.json)
gift-of-glow (5), impact (8), sets (2), the-holiday-shop-2026 (4), travel (1). None has an image. Plus `all`. Seven empty sample collections exist in admin (0 products, not in collections.json).

## Blog
news (3 articles: beauty-bytes-karen-elson, streamline-your-skincare-with-this-luxe-double-act, super-naturals-...).

## Products (19, handles)
active-botanical-serum, active-botanical-serum-5ml, active-botanical-serum-5ml-travel-size, 100ml-active-botanical-serum, 2025-collectors-edition-active-botanical-serum, active-treatment-essence, active-treatment-essence-10ml-travel-size, active-renewal-cleanser, active-renewal-cleanser-26ml, active-refining-mask, understory, understory-vol-3-perfume-oil, understory-vol-4-perfume-oil, modern-heirloom-scarf, the-signature-set, the-ultimate-set, the-radiance-amplified-set, the-discovery-set, signature-set-sample-pack, product-fixed-bundle (AOV bundle, no type).
Types: Serum, Essence, Cleanser, Mask, Skincare Set, Perfume Oil, Accessory. Options: Size or Title. No option named Shade.

## Product metafield definitions (admin settings/custom_data/product)
| Name | Type | Used in |
|---|---|---|
| FAQs (custom.faqs) | list of metaobject product_faq (field Question + answer) | 7 |
| Key ingredients (custom.key_ingredients) | list of metaobject ingredient_group | 7 |
| Volume (custom.volume) | single line | 17 |
| Ingredients (custom.ingredients) | multi-line | 8 |
| Finish (custom.finish), Tagline (custom.tagline) | single line | 0 |
| Product rating / rating count (reviews.*) | rating / integer | 8 |
| AOV / Joy JSON (subscription, bundle, add-on) | json | few |
Keys custom.* taken from the import notes (.blocko-beauty-import/audit.md "Metafields"); definition keys of the two metaobjects are not shown in the admin text, so the theme iterates their fields generically.
No custom.claims, how_to_use, on_skin, arm_swatches, pairs_with, recycle_steps, faq (json), browse_badge. Shop metafields 57 (apps).

## Policies (storefront 200)
refund-policy, privacy-policy, terms-of-service, shipping-policy, contact-information. legal-notice 404.

## Consequences
- The shop audit assumption "no custom.* metafields" is wrong: FAQs, Key ingredients, Volume, Ingredients exist; claims, how-to-use, compare, recycle do not.
- Header/footer: read menus main-menu and footer, not hardcoded handles.
- No makeup program page exists, so all program blocks (planet, pro, student, promotions, events, refer, refill, rewards, shades, shade-finder, whats-in-it, guarantee, recycling, affiliates) hide unless a real page with that handle exists. Real pages that exist: impact (can feed planet-style content), limited-edition, joy-subscription, subscription-program.
