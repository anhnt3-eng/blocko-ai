# Report: olipop product metafield data

Sources: drinkolipop.com product pages (44/44 fetched, HTTP 200, no 429) and /pages/faq. Fetched 2026-12-03.

## Counts (44 rows)
Empty cells per column: tagline 1, story 1, tastes_like 4, fiber_g 4, sugar_g 4, calories 4, can_size 4, caffeine_mg 4, ingredients 4, nutrition 4, how_to_enjoy 1, line_products 17.
The 4 empty rows are gift-card + 3 variety packs. line_products is empty for 17 handles with no sibling in another line (gift card, packs, 6g-only and 9g-only flavors).

## Failed pages
None.

## Uncertain / decisions
- Variety packs (3): page shows nutrition/ingredients for only the first flavor, so numeric fields, ingredients, nutrition, tastes_like left empty. Story/tagline/how_to_enjoy filled.
- gift-card: only Handle and Title.
- can_size is derived: pages say "355mL" / "222mL"; FAQ confirms 12 fl oz cans and 7.5 oz MINIs.
- caffeine_mg: 0 where the page has no caffeine line and ingredients have no green tea caffeine (matches FAQ: only Vintage Cola, Doctor Goodwin, Cherry Cola 50mg, Citrus Rush 60mg). orange-cream-minis page shows a "50mg caffeine" line, but ingredients have none and FAQ excludes it, so set to 0 (page copy likely a template leak; verify).
- tastes_like is my 3-note selection taken from each flavor's own description copy (page has no explicit list). Edit freely.
- how_to_enjoy is a short rewrite of the page's Storage line (refrigerated vs shelf-stable).
- Some "limited" 6g copy is holiday-themed (vintage-cola-6g-fiber, ginger-ale-6g-fiber, crisp-apple-6g-fiber taglines); kept verbatim. Pineapple Paradise story says it is being discontinued; kept verbatim, consider trimming.
- Ingredients: trailing period dropped. Values for 9g vs 6g pages are per-page, not copied between lines.
- line_products: handles in a JSON array. Shopify product_reference lists need product GIDs, so import these via another route (e.g. Admin API metafieldsSet after resolving GIDs) or strip the column from the CSV import.
- CSV nutrition column is JSON text; list columns are JSON arrays.

## Coverage table
Columns: tagline, story, tastes_like, fiber, sugar, calories, can_size, caffeine, ingredients, nutrition, how_to_enjoy, line_products (x = filled).

| handle | tag | story | tastes | fiber | sugar | cal | size | caff | ingr | nutr | how | line |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| pomegranate-sparkle | x | x | x | x | x | x | x | x | x | x | x |  |
| orange-cream-minis | x | x | x | x | x | x | x | x | x | x | x | x |
| crisp-apple-minis | x | x | x | x | x | x | x | x | x | x | x | x |
| classic-grape-minis | x | x | x | x | x | x | x | x | x | x | x | x |
| strawberry-vanilla-minis | x | x | x | x | x | x | x | x | x | x | x | x |
| vintage-cola-minis | x | x | x | x | x | x | x | x | x | x | x | x |
| ginger-ale-minis | x | x | x | x | x | x | x | x | x | x | x | x |
| vintage-cola-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| ginger-ale-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| crisp-apple-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| cream-soda-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| classic-root-beer-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| classic-grape-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| citrus-rush-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| lemon-lime-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| cherry-cola-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| raspberry-sherbet | x | x | x | x | x | x | x | x | x | x | x |  |
| blackberry-vanilla | x | x | x | x | x | x | x | x | x | x | x |  |
| strawberry-vanilla-6g-fiber | x | x | x | x | x | x | x | x | x | x | x | x |
| shirley-temple | x | x | x | x | x | x | x | x | x | x | x |  |
| spongebob-pineapple-paradise | x | x | x | x | x | x | x | x | x | x | x |  |
| fruity-fun-variety-pack | x | x |  |  |  |  |  |  |  |  | x |  |
| favorites-variety-pack | x | x |  |  |  |  |  |  |  |  | x |  |
| classic-soda-variety-pack | x | x |  |  |  |  |  |  |  |  | x |  |
| orange-cream | x | x | x | x | x | x | x | x | x | x | x | x |
| peaches-and-cream | x | x | x | x | x | x | x | x | x | x | x |  |
| citrus-rush | x | x | x | x | x | x | x | x | x | x | x | x |
| crisp-apple | x | x | x | x | x | x | x | x | x | x | x | x |
| ginger-ale | x | x | x | x | x | x | x | x | x | x | x | x |
| cherry-cola | x | x | x | x | x | x | x | x | x | x | x | x |
| watermelon-lime | x | x | x | x | x | x | x | x | x | x | x |  |
| classic-grape | x | x | x | x | x | x | x | x | x | x | x | x |
| banana-cream | x | x | x | x | x | x | x | x | x | x | x |  |
| lemon-lime | x | x | x | x | x | x | x | x | x | x | x | x |
| orange-squeeze | x | x | x | x | x | x | x | x | x | x | x |  |
| vintage-cola | x | x | x | x | x | x | x | x | x | x | x | x |
| cream-soda | x | x | x | x | x | x | x | x | x | x | x | x |
| doctor-goodwin | x | x | x | x | x | x | x | x | x | x | x |  |
| tropical-punch | x | x | x | x | x | x | x | x | x | x | x |  |
| gift-card |  |  |  |  |  |  |  |  |  |  |  |  |
| cherry-vanilla | x | x | x | x | x | x | x | x | x | x | x |  |
| classic-root-beer | x | x | x | x | x | x | x | x | x | x | x | x |
| ginger-lemon | x | x | x | x | x | x | x | x | x | x | x |  |
| strawberry-vanilla | x | x | x | x | x | x | x | x | x | x | x | x |

