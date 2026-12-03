# Product metafield definitions (owner: Product, namespace `custom`)

Enable "Storefront access" (Storefronts API) on all 12. Create under Settings > Custom data > Products.

| Name | namespace.key | Type | Description | Storefront access |
|---|---|---|---|---|
| Tagline | custom.tagline | Single line text | One-line flavor hook shown under the product title. | On |
| Story | custom.story | Multi-line text | Flavor story paragraph for the product page. | On |
| Tastes like | custom.tastes_like | List of single line text (3 items) | Three flavor notes shown as chips. | On |
| Fiber (g) | custom.fiber_g | Integer | Dietary fiber per can, grams. | On |
| Sugar (g) | custom.sugar_g | Integer | Total sugars per can, grams. | On |
| Calories | custom.calories | Integer | Calories per can. | On |
| Can size | custom.can_size | Single line text | Can size, e.g. "12 fl oz". | On |
| Caffeine (mg) | custom.caffeine_mg | Integer | Caffeine per can in mg, 0 if none. | On |
| Ingredients | custom.ingredients | Multi-line text | Full ingredient list as printed on the label. | On |
| Nutrition | custom.nutrition | JSON | Nutrition facts: serving, calories, total_fat_g, sodium_mg, total_carb_g, fiber_g, total_sugars_g, added_sugars_g, protein_g. | On |
| How to enjoy | custom.how_to_enjoy | Multi-line text | Storage and serving tip. | On |
| Line products | custom.line_products | List of products (product_reference) | Same flavor in the other lines (9g / 6g fiber / MINIs). | On |
