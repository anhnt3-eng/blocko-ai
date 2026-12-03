/* fizzpop pages-shop.js: gift pack picker, search results filters/sort/tabs. Vanilla, HTML design review only. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* gift offer: picking a pack points the CTA at that pack */
  var gift = $('[data-gift-pick]');
  if (gift) {
    var cta = $('[data-gift-cta]'), name = $('[data-gift-name]');
    var upd = function () {
      var r = $('input[name=pack]:checked', gift);
      if (!r) return;
      cta.setAttribute('href', 'product.html?h=' + r.value);
      if (name) name.textContent = r.getAttribute('data-title');
    };
    gift.addEventListener('change', upd); upd();
  }

  /* search results: line/availability filters, sort, live count, tabs */
  var grid = $('[data-blko-search-grid]'), box = $('[data-ps-search]');
  if (grid && box) {
    var cards = $$('.blko-pcard', grid), checks = $$('input[data-f]', box);
    var base = cards.slice(), count = $('[data-ps-count]', box), none = $('[data-ps-none]', box), sort = $('[data-ps-sort]', box);
    var priceOf = function (x) { return parseFloat($('[data-price]', x).getAttribute('data-price')); };
    var titleOf = function (x) { return $('.blko-pcard__title', x).textContent; };
    var tok = function (x, k) { return (x.getAttribute(k === 'line' ? 'data-lines' : 'data-avail') || '').split(' '); };
    var render = function () {
      var sel = { line: [], avail: [] };
      checks.forEach(function (i) { if (i.checked) sel[i.getAttribute('data-f')].push(i.value); });
      var n = 0;
      cards.forEach(function (x) {
        var ok = Object.keys(sel).every(function (k) { return !sel[k].length || sel[k].some(function (v) { return tok(x, k).indexOf(v) > -1; }); });
        x.classList.toggle('is-filtered', !ok);
        if (ok && !x.hidden) n++;
      });
      count.textContent = n + (n === 1 ? ' result' : ' results');
      if (none) none.hidden = n > 0;
      var tabN = $('[data-ps-tabn]', box); if (tabN) tabN.textContent = n;
    };
    checks.forEach(function (i) { i.addEventListener('change', render); });
    sort.addEventListener('change', function () {
      var v = sort.value, list = base.slice();
      if (v === 'az') list.sort(function (a, b) { return titleOf(a).localeCompare(titleOf(b)); });
      if (v === 'za') list.sort(function (a, b) { return titleOf(b).localeCompare(titleOf(a)); });
      if (v === 'low') list.sort(function (a, b) { return priceOf(a) - priceOf(b); });
      list.forEach(function (x) { grid.appendChild(x); });
    });
    render();

    var tabs = $$('[role=tab]', box);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (o) {
          var on = o === t;
          o.setAttribute('aria-selected', on ? 'true' : 'false'); o.tabIndex = on ? 0 : -1;
          $('#' + o.getAttribute('aria-controls')).hidden = !on;
        });
      });
      t.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(t), nx = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (nx < 0) return;
        e.preventDefault(); tabs[(nx + tabs.length) % tabs.length].focus(); tabs[(nx + tabs.length) % tabs.length].click();
      });
    });
  }
})();
