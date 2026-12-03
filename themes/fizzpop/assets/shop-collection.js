/* fizzpop shop-collection.js: collection and search pages. Filtering, sorting and pagination are server side (storefront filters);
   this only auto-submits the filter form, syncs the two sort selects and toggles grid density. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var form = $('[data-shop-filter-form]');
  if (form) {
    var timer, go = function () {
      clearTimeout(timer);
      timer = setTimeout(function () { if (form.requestSubmit) form.requestSubmit(); else form.submit(); }, 250);
    };
    form.addEventListener('change', function (e) {
      if (e.target.matches('input[type=checkbox], input[type=number]')) go();
    });
    var main = $('[data-shop-sort]'), mob = $('[data-shop-sort-m]');
    if (main) main.addEventListener('change', go);
    if (mob) mob.addEventListener('change', function () { if (main) main.value = mob.value; go(); });
    /* an empty price field must not add a param */
    form.addEventListener('submit', function () {
      $$('input[type=number]', form).forEach(function (i) { if (i.value === '') i.disabled = true; });
    });
  }
  var grid = $('[data-shop-grid]');
  $$('[data-cols]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (grid) grid.setAttribute('data-cols', b.getAttribute('data-cols'));
      $$('[data-cols]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  });
})();
