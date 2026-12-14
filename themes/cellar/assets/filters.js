/* collection: filters apply on the Show button (a GET form), sort and chips change the URL, Escape closes the drawer.
   Filtering, sorting and paging are Shopify storefront filtering: the page reloads with the result. */
(function () {
  var root = document.querySelector('[data-blko-block="collection-grid"]');
  if (!root) return;
  var details = root.querySelector('[data-filter]');
  var sortSel = root.querySelector('[data-sort]');
  if (sortSel) sortSel.addEventListener('change', function () {
    var url = new URL(location.href);
    url.searchParams.set('sort_by', sortSel.value);
    url.searchParams.delete('page');
    location.href = url.toString();
  });
  root.querySelectorAll('[data-chip-url]').forEach(function (b) {
    b.addEventListener('click', function () { location.href = b.getAttribute('data-chip-url'); });
  });
  root.querySelectorAll('[data-clear-all]').forEach(function (b) {
    b.addEventListener('click', function () { location.href = b.getAttribute('data-url'); });
  });
  if (!details) return;
  root.querySelectorAll('[data-filter-close]').forEach(function (b) {
    b.addEventListener('click', function () { details.open = false; details.querySelector('summary').focus(); });
  });
  details.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && details.open) { details.open = false; details.querySelector('summary').focus(); }
  });
})();
