# Velmae (Blocko) - Canvas theme

Makeup storefront theme. Canvas dialect: no `sections/`, no JSON templates; every template is `templates/*.liquid` composed from `{% block %}`; defaults are assigned inside each block (schema `default` is not applied in Canvas).

- Blocko-connected: reviews, loyalty, wishlist, store locator and the rest go through `/apps/blocko/*` (loaded by `/apps/blocko/beacon.js` in `layout/theme.liquid`). No partner app script or API call.
- Brand name is `shop.name`. Claims about the store (free shipping amount, shade swap days, reward points, sample kit credit) come from theme settings (Store rules) and are blank by default: a blank claim hides. Home reviews come from Judge.me metafields, hidden when absent.
- Folder: `assets/` (flat), `blocks/`, `config/`, `layout/`, `locales/`, `snippets/`, `templates/`, `templates/customers/`. Design notes: `CONVERSION-NOTES.md`.
- Source of store data: `themes-html/velmae/store-setup/store-data.json`. Images: `themes-data/velmae/files-manifest.json` (66 files, URLs pinned to a sha).

## Templates

Page templates are chosen by template suffix (`page.<suffix>.liquid`): about, accessibility, account, affiliates, contact, events, faq, guarantee, legal, order-tracking, planet, pro, promotions, recycling, refer, refill, rewards, shade-finder, shades, sitemap, store-locator, student, whats-in-it, wishlist; plain `page`. Others: index, collection, list-collections, password (with `layout/password.liquid`), blog, article, search, cart, cart.drawer, 404, gift_card, `product` (+ `product.set`, `product.gift-card`, `product.wish-item`), `customers/*` (account, login, register).

## Required store data and known gaps

Velmae reads makeup handles (products second-skin-tint, soft-cover-concealer, shade-sample-kit, prep-and-tint-set...; collections all, bestsellers, brow, cheek-and-lip, complexion, new, sets, skin-prep, tools; blog `journal`; pages above) and product metafields `custom.*` listed in store-data.json. Rule: the theme follows store data. A store that lacks these (for example a skincare catalog) is NOT filled by the install: blocks hide or fall back, and the gaps are recorded in the install checklist.

## Install (Canvas)

1. Open `https://admin.shopify.com/store/<store>/themes/<id>/canvas`. Not `/editor`.
2. Use the Sidekick in Canvas ("Work with Sidekick"). The theme-editor Sidekick refuses to write code; the Canvas one writes exact code and saves.
3. Run L0 (Files upload prompt) first, then paste the ONE install prompt (<= 5000 chars) and send.
4. Preview in Canvas (toolbar: template + product). Add to cart does not work in preview. `?preview_theme_id=` shows the starter, not this theme.
5. Read the Sidekick "Not finished" part and report it.
6. Unpublished theme: Canvas Sidekick saves into it. Publish would publish the whole theme: never press it without the user.
7. A new theme made by Sidekick stops after creating the canvas: open its link and reply "The canvas is open. Continue with L1 to L5. Never publish anything." Starter files (~158) are deleted by rule L3; Canvas dialect: the `.liquid` template is the real one, never delete it.

## Prompt L0. Upload images to Files

```text
In this store, Content > Files: upload every image listed in https://raw.githubusercontent.com/anhnt3-eng/blocko-ai/55bdd1b3f8ef8b789b07e3bc8779b333dc59e393/themes-data/velmae/files-manifest.json (66 entries, fields name and url). For each entry upload the file from its url with the exact filename in name. Skip a filename that already exists in Files. Do not delete or rename anything, do not change any other store data, never publish anything, never touch any theme. Report: uploaded count, skipped count, and the list of failures.

CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
FILES 1. All 66 filenames from the manifest exist in Content > Files.
SAFETY 2. No theme changed or published; no other store data changed.
```

## Prompt 1. Install the theme (create + load)

```text
Create a NEW canvas theme named "Velmae (Blocko)" (if that name exists use "Velmae (Blocko) 2"), keep it unpublished, then load the theme below into THAT canvas in this same task. Do not stop after creating it: if the canvas must be opened first, open it and continue with L1. Edit theme code directly. Adapt to real products of this store. Use only the merchant's own images; invent no reviews, ratings, stats, addresses or claims. Do not replace any content, images, reviews or claims: files must match GitHub, and do not ask me about it. Never publish anything, never touch the live theme or any other theme, never change store data. Canvas dialect: no sections/ and no JSON templates; templates/*.liquid with {% block %}; defaults assigned inside each block.

L1. File list: GET https://api.github.com/repos/anhnt3-eng/blocko-ai/git/trees/55bdd1b3f8ef8b789b07e3bc8779b333dc59e393?recursive=1
Keep blob paths that start with "themes/velmae/" and drop that prefix. Skip README*.md and CONVERSION-NOTES.md. Keep each blob sha.
L2. For every file fetch https://raw.githubusercontent.com/anhnt3-eng/blocko-ai/55bdd1b3f8ef8b789b07e3bc8779b333dc59e393/themes/velmae/<path> and create it at the same path: layout/, templates/ (incl. templates/customers/), blocks/, snippets/, assets/, config/, locales/. Write the content byte for byte: no rewriting, reformatting, renaming, translating or "improving". Binary assets (webp png svg woff2): upload as-is with the same name; if you cannot, list them under "Binary not loaded" and continue. config/settings_data.json LAST. A file fails: retry once, then list under "Failed files". Never invent content. If one message cannot hold all files, continue folder by folder until every file exists.
L3. Delete every canvas file that is not in the list and that no listed file references, except assets/styles.min.css, AGENTS.md and DESIGN.md. Do not ask: this rule is my answer.
L4. Never delete a templates/*.liquid.
L5. Report: theme id, canvas link, counts (added, deleted, failed), "Failed files", "Binary not loaded", "Not finished".
CHECKLIST (run every line, answer with a table: item | PASS/FAIL | evidence; fix every FAIL and rerun):
FILES 1. Every listed file exists and matches GitHub 55bdd1b3f8ef8b789b07e3bc8779b333dc59e393 byte for byte (blob hash compare); no extra files except the 3 kept; no Liquid parse error.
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
```

## Sync an existing canvas

Same text as Prompt 1, but the first paragraph becomes: `Sync THIS canvas theme "Velmae (Blocko)" (id <theme id>) with GitHub commit <commit>. Edit theme code directly. Never publish anything and never touch the live theme.` and L2 writes only files whose git blob sha differs from the canvas (new files too).
