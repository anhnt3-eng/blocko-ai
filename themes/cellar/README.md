# Cellar (Blocko) - Canvas theme

Dark, quiet storefront theme for a small catalog. Canvas dialect: no `sections/`, no JSON templates; every template is `templates/*.liquid` composed from `{% block %}`; defaults are assigned inside each block (schema `default` is not applied in Canvas).

- Static look: `assets/tokens.css` keeps Cellar's own `--blko-*` values (same file as the approved HTML). Brand changes are done by the Blocko app brand kit, not by this theme.
- Header logo is the shop name as a wordmark. Prices, products, collections, menus, pages, blog and policies all come from the store. Nothing from a demo store is stored in the theme.
- Blocko-connected: reviews (product page, home band, card stars) go through `/apps/blocko/reviews`. They stay hidden until the proxy answers. No partner app script or API call.
- Folder: `assets/` (flat), `blocks/`, `config/`, `layout/`, `locales/` (en, vi), `snippets/`, `templates/`. Design notes: `CONVERSION-NOTES.md`.

## Templates

index, collection, product, cart (+ `cart.drawer`), page, `page.contact` (Shopify contact form), blog, article, 404, password (+ `layout/password.liquid`). Policies (`/policies/*`) render through `layout/theme.liquid` with the `.shopify-policy__*` styles. No search page, no `customers/*`. The Accessibility page is a normal page: create it in Pages and it uses `page`.

Global blocks: announcement-bar, header, footer, cart-drawer, search-overlay (predictive search, products only), mobile-menu.

## Store data it follows (nothing is created by the install)

- Menus: `main-menu` (header and mobile menu), `footer` (Help column; blank falls back to the shop policies plus the Contact and Accessibility pages when they exist). Theme settings can pick other menus.
- Blog handle `news` for the journal (Blog handle setting).
- Optional product metafields: `custom.how_to_use`, `custom.ingredients` (accordion rows, hidden when empty); `reviews.rating`, `reviews.rating_count` (card and product stars, hidden when empty).
- Contact details on the contact page come from the store email, phone and address; blank hides them.
- Announcement bar, story and product feature sections are blank by default and hide until the merchant fills them in the block settings.

## Install (Canvas)

1. Open `https://admin.shopify.com/store/<store>/themes/<id>/canvas`. Not `/editor`.
2. Use the Sidekick in Canvas ("Work with Sidekick"). The theme-editor Sidekick refuses to write code; the Canvas one writes exact code and saves.
3. Paste the ONE install prompt below (<= 5000 chars) and send. No images to upload: the theme ships no images.
4. Preview in Canvas (toolbar: template + product). Add to cart does not work in preview. `?preview_theme_id=` shows the starter, not this theme.
5. Read the Sidekick "Not finished" part and report it.
6. Unpublished theme: Canvas Sidekick saves into it. Publish would publish the whole theme: never press it without the user.
7. A new theme made by Sidekick stops after creating the canvas: open its link and reply "The canvas is open. Continue with L1 to L5. Never publish anything." Starter files (~158) are deleted by rule L3; Canvas dialect: the `.liquid` template is the real one, never delete it. LIVE theme: changes land in the Canvas draft and reach live only on Update; ask the user first.

## Prompt 1. Install the theme (create + load)

Replace `<commit>` with the pushed commit sha before sending.

```text
Create a NEW canvas theme named "Cellar (Blocko)" (if that name exists use "Cellar (Blocko) 2"), keep it unpublished, then load the theme below into THAT canvas in this same task. Do not stop after creating it: if the canvas must be opened first, open it and continue with L1. Edit theme code directly. Adapt to real products of this store. Use only the merchant's own images; invent no reviews, ratings, stats, addresses or claims. Do not replace any content, images, reviews or claims: files must match GitHub, and do not ask me about it. Never publish anything, never touch the live theme or any other theme, never change store data. Canvas dialect: no sections/ and no JSON templates; templates/*.liquid with {% block %}; defaults assigned inside each block.

L1. File list: GET https://api.github.com/repos/anhnt3-eng/blocko-ai/git/trees/<commit>?recursive=1
Keep blob paths that start with "themes/cellar/" and drop that prefix. Skip README*.md and CONVERSION-NOTES.md. Keep each blob sha.
L2. For every file fetch https://raw.githubusercontent.com/anhnt3-eng/blocko-ai/<commit>/themes/cellar/<path> and create it at the same path: layout/, templates/, blocks/, snippets/, assets/, config/, locales/. Write the content byte for byte: no rewriting, reformatting, renaming, translating or "improving". Binary assets: upload as-is with the same name; if you cannot, list them under "Binary not loaded" and continue. config/settings_data.json LAST. A file fails: retry once, then list under "Failed files". Never invent content. If one message cannot hold all files, continue folder by folder until every file exists.
L3. Delete every canvas file that is not in the list and that no listed file references, except assets/styles.min.css, AGENTS.md and DESIGN.md. Do not ask: this rule is my answer.
L4. Never delete a templates/*.liquid.
L5. Report: theme id, canvas link, counts (added, deleted, failed), "Failed files", "Binary not loaded", "Not finished".
CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
FILES 1. Every listed file exists and matches GitHub <commit> byte for byte (blob hash compare); no extra files except the 3 kept; no Liquid parse error.
WORKS 2. In the Canvas viewport: home, a product, a collection, the cart and a page render; no block blank; no "Translation missing"; no console error.
IMAGES 3. 0 broken images on those pages.
BLOCKO 4. App data only from /apps/blocko/*; no partner script or API.
SAFETY 5. The new theme is unpublished; live theme untouched; no store data changed.
PROOF 6. Canvas viewport evidence: Shopify.theme.name, schema_name, count of .blko- elements, screenshot. ?preview_theme_id= may show the starter: do not cite it.
```

## Prompt 1b. Load into an existing blank canvas (id <ID>)

Use when Themes > New already made a blank canvas (check the Themes list first, also for a same-name draft). Same text as Prompt 1, only the first paragraph changes to:

```text
Load the theme below into THIS canvas theme (id <ID>), which already exists and is unpublished. Do not create another theme; open /themes/<ID>/canvas and continue with L1. Edit theme code directly. Adapt to real products of this store. Use only the merchant's own images; invent no reviews, ratings, stats, addresses or claims. Do not replace any content, images, reviews or claims: files must match GitHub, and do not ask me about it. Never publish anything, never touch the live theme or any other theme, never change store data. Canvas dialect: no sections/ and no JSON templates; templates/*.liquid with {% block %}; defaults assigned inside each block.

CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
SAFETY 1. The canvas is unpublished; live theme untouched; no store data changed.
```

## Sync an existing canvas

Same text as Prompt 1, but the first paragraph becomes: `Sync THIS canvas theme "Cellar (Blocko)" (id <theme id>) with GitHub commit <commit>. Edit theme code directly. Never publish anything and never touch the live theme.` and L2 writes only files whose git blob sha differs from the canvas (new files too). Ask the user before syncing a file the merchant changed in Canvas: a sync overwrites it.
