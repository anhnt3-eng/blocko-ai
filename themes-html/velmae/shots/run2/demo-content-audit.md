# Velmae demo-content audit (run2)

Before the fix: 92 render sites of a files-manifest demo image across 35 files, all as hard defaults (blocks have no image settings). User-reported: home hero (home--campaign-sets, bottles printed velmae) and home campaign 'The one that disappears / Shop the tint' (_lifestyle--home--hero, woman with velmae bottle).

## Image sites (file: count) and the fix
- blocks/vm-404-recovery.liquid: 1
- blocks/vm-about-editorial.liquid: 2
- blocks/vm-affiliates-hero.liquid: 1
- blocks/vm-affiliates-how.liquid: 2
- blocks/vm-affiliates-kit.liquid: 3
- blocks/vm-collection-grid.liquid: 1
- blocks/vm-contact-help.liquid: 1
- blocks/vm-events-hero.liquid: 1
- blocks/vm-events-session.liquid: 1
- blocks/vm-faq-search.liquid: 1
- blocks/vm-gift-product.liquid: 1
- blocks/vm-guarantee-hero.liquid: 2
- blocks/vm-home-campaign.liquid: 1
- blocks/vm-home-categories.liquid: 1
- blocks/vm-home-hero.liquid: 2
- blocks/vm-home-programs.liquid: 4
- blocks/vm-home-promise.liquid: 3
- blocks/vm-home-reviews.liquid: 1
- blocks/vm-home-shoppable-video.liquid: 1
- blocks/vm-login-main.liquid: 1
- blocks/vm-mega-menu.liquid: 5
- blocks/vm-planet-hero.liquid: 1
- blocks/vm-pro-hero.liquid: 1
- blocks/vm-promotions-hero.liquid: 1
- blocks/vm-promotions-offers.liquid: 3
- blocks/vm-recycling-guide.liquid: 24
- blocks/vm-refer-hero.liquid: 2
- blocks/vm-refill-main.liquid: 1
- blocks/vm-rewards-main.liquid: 5
- blocks/vm-shade-finder-quiz.liquid: 11
- blocks/vm-shades-hero.liquid: 1
- blocks/vm-store-locator-main.liquid: 1
- blocks/vm-student-hero.liquid: 1
- blocks/vm-whats-in-it.liquid: 3
- snippets/seo-meta.liquid: 1

## Rule now (snippet blko-vm-store-img)
- collection-banners--X (mega menu, collection banner): collection X image, else its first product image, else no image
- home campaign-sets (hero) : collection 'sets' image, else first product of collections.all; home--hero (campaign): 2nd product image
- programs--*: product image from collections.all by slot
- <product-handle>--packshot / --NN-ml: that product's featured_image if the handle exists in the store, else hidden
- people, vanity, textures, about, finder-depth, jaw-test, swatches, on-skin: no store equivalent -> image dropped (hidden, no grey box)
- home categories: collection image, else its first product image, else dropped
- shoppable video poster: video product featured_image
- og:image fallback: shop.brand.logo, else first product image, else none
- alt text of swapped images is empty (the old alt described the demo shot)

## Hardcoded 'velmae' on the storefront
- locales en/vi: footer.velmae, about_velmae, 2026_velmae, header.velmae_home, header.velmae -> {{ name }} (shop.name); about_editorial lede and refer_faq answer now `t: name: shop.name`; home_hero alt removed
- Remaining 'velmae' text: schema_name (config/settings_schema.json), CSS/JS comments and class names (not rendered)

## Left (no store-data equivalent)
- Marketing copy that is makeup-specific (tint, concealer, shade-swap) still reads like the demo brand; it is content, not a brand name.
- Merchant image pickers were not added: parity check 4a/6c forbids pickers without a bundled fallback.
