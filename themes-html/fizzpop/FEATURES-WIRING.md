# Feature wiring (new-feature handoff)

These feature files are deliberately not wired into existing files. Add the following small changes once the concurrent HTML/CSS work is complete. No feature depends on a new package.

## 1. `_layout.html`

In `<head>`, after `blocko-apps.css`, add:

```html
<link rel="stylesheet" href="../assets/search.css">
<link rel="stylesheet" href="../assets/a11y.css">
<link rel="stylesheet" href="../assets/wishlist.css">
```

After `{{partial:cart-drawer}}`, add:

```html
{{partial:search-drawer}}
{{partial:accessibility}}
```

After the existing `blocko-apps.js` script, add:

```html
<script src="../assets/search.js" defer></script>
<script src="../assets/a11y.js" defer></script>
<script src="../assets/wishlist.js" defer></script>
```

`src/wishlist.html` currently includes its own wishlist CSS/JS so it previews before this layout change. Remove those two page-local tags after the layout assets are added.

## 2. `html/_partials/header.html`

Replace the header search link with this button (the existing SVG can remain unchanged):

```html
<button class="blko-iconbtn" type="button" data-open-search aria-label="Open search" aria-controls="search-drawer">
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
</button>
```

Add the wishlist count inside the header actions, preferably between account and cart:

```html
<a class="blko-iconbtn" href="wishlist.html" aria-label="View wishlist">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg>
  <span class="blko-count" data-wishlist-count hidden>0</span>
</a>
```

Add `data-open-search` to the mobile-search control too, if that control is added by the other worker.

## 3. `build.py` card macro

In `card(slug, eager=False)`, append this immediately before the closing `</article>` returned for every card:

```python
f'<button class="blko-wishlist-heart" type="button" data-wishlist="{ESC(p["slug"])}" aria-pressed="false" aria-label="Save {ESC(p["title"])} to wishlist">'
f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg><span class="blko-sr">Save to wishlist</span></button>'
```

For readability and reuse, this can instead be a tiny `wishlist_heart(p)` helper. The stand-alone source snippet is [`html/_partials/wishlist-heart.html`](html/_partials/wishlist-heart.html); `{{partial:wishlist-heart}}` cannot be used directly because its `{{slug}}` / `{{title}}` placeholders are not page front-matter values.

## 4. `src/pages.html`

Add a Wishlist link to the shopping/account link group:

```html
<a href="wishlist.html">Wishlist</a>
```

## 5. `src/preview.html`

In preview group G, add a row with three state links (the page script reads `?state=`):

```html
<tr class="blko-pv__row" data-pv-row data-view="desktop">
  <td><div class="blko-pv__thumb"><iframe src="wishlist.html?state=member" title="Preview of Wishlist" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></div></td>
  <td><strong>Wishlist</strong><br><code>wishlist.html</code></td>
  <td><a class="blko-link" href="wishlist.html?state=guest">Guest</a> · <a class="blko-link" href="wishlist.html?state=member">Member</a> · <a class="blko-link" href="wishlist.html?state=empty">Empty</a></td>
  <td><a class="blko-link" href="wishlist.html?state=member" target="_blank" rel="noopener">Open</a></td>
  <td><span class="blko-pv__chip">new</span></td>
</tr>
```

## Mock/data and Liquid replacement

`assets/mock.json` currently has no wishlist fixture and was intentionally left untouched under the new-files-only constraint. Before turning this into the normal preview fixture, add a `wishlist` array of catalog slugs (for example `classic-grape`, `cream-soda`, `vintage-cola`) and have `wishlist.js` use it only for `?state=member`; all rendered mock cards already carry `data-blko-mock`.

For Liquid production, replace the catalog fetch with Shopify predictive-search data at `/search/suggest`, and local wishlist calls with `/apps/blocko/wishlist`. Keep the comments and `data-blko-app` markers in the corresponding partial/page.

## Token handoff

The current `assets/tokens.css` does not define `--color-primary`, `--color-primary-hover`, `--color-on-primary`, `--color-overlay`, or `--color-surface-alt`. The isolated styles therefore use the closest existing semantic tokens (`--color-text`, `--color-surface`, `--color-bg`, `--color-line`, and `--color-focus`). Once the role tokens are introduced, map action fills to `--color-primary`, their text to `--color-on-primary`, overlays to `--color-overlay`, and alternate panels to `--color-surface-alt`.
