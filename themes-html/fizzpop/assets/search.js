/* fizzpop predictive search: catalog.json becomes Shopify /search/suggest in Liquid. */
(function () {
  'use strict';
  var drawer = document.getElementById('search-drawer');
  if (!drawer) return;
  var input = document.getElementById('blko-search-input'), out = drawer.querySelector('[data-search-results]');
  var overlay = document.querySelector('.blko-search-overlay'), all = drawer.querySelector('[data-search-all]');
  var last, timer, catalog = [], popular = ['Cherry', 'Vanilla', 'Cola', 'Lime'];
  var pages = [{ title: 'Shipping & returns', href: 'faq.html', text: 'shipping returns help' }, { title: 'Our story', href: 'about.html', text: 'about story fizzpop' }, { title: 'Rewards', href: 'rewards.html', text: 'rewards points' }];
  var collections = [{ title: 'All flavors', href: 'collection.html', text: 'flavors soda' }, { title: 'Best sellers', href: 'collection.html?c=bestsellers', text: 'best sellers popular' }, { title: 'Variety packs', href: 'collection.html?c=variety-packs', text: 'variety packs' }];
  function esc(s) { var n = document.createElement('span'); n.textContent = s; return n.innerHTML; }
  function mark(s, q) { return esc(s).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<strong>$1</strong>'); }
  function chips() { return '<ul class="blko-search-chips">' + popular.map(function (p) { return '<li><button class="blko-search-chip" type="button" data-search-chip="' + p + '">' + p + '</button></li>'; }).join('') + '</ul>'; }
  function product(p, q) { return '<li class="blko-search-result"><img src="../assets/' + esc(p.image) + '" alt="" width="48" height="64"><a class="blko-search-result__main" href="' + (p.type === 'variety' ? 'product-bundle.html?h=' : 'product.html?h=') + encodeURIComponent(p.handle) + '">' + mark(p.title, q) + '<small>$' + Number(p.price).toFixed(2) + ' · ' + esc(p.pack || '12 pack') + '</small></a><button class="blko-btn blko-btn--sm" type="button" data-add="' + esc(p.handle) + '" data-title="' + esc(p.title) + '" data-pack="' + esc(p.pack || '12 pack') + '" data-price="' + Number(p.price) + '" data-img="../assets/' + esc(p.image) + '">Add</button></li>'; }
  function links(items, q) { return items.map(function (x) { return '<a class="blko-search-link" href="' + x.href + '">' + mark(x.title, q) + '</a>'; }).join(''); }
  function fill(found) {
    if (found.length >= 4) return '';
    var have = found.map(function (p) { return p.handle; }), more = catalog.filter(function (p) { return have.indexOf(p.handle) < 0; }).slice(0, 4 - found.length + 2);
    return '<h3>You might also like</h3><ul class="blko-search-list">' + more.map(function (p) { return product(p, ''); }).join('') + '</ul>';
  }
  function render(q) {
    q = q.trim(); all.href = 'search.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    if (!q) { out.innerHTML = '<h2>Popular searches</h2>' + chips() + '<h3>Best sellers</h3><ul class="blko-search-list">' + catalog.slice(0, 4).map(function (p) { return product(p, ''); }).join('') + '</ul>'; return; }
    var needle = q.toLowerCase(), products = catalog.filter(function (p) { return [p.title, p.blurb, p.pack, p.type].join(' ').toLowerCase().indexOf(needle) > -1; }).slice(0, 6);
    var cols = collections.filter(function (x) { return (x.title + ' ' + x.text).toLowerCase().indexOf(needle) > -1; });
    var foundPages = pages.filter(function (x) { return (x.title + ' ' + x.text).toLowerCase().indexOf(needle) > -1; });
    var suggestions = popular.filter(function (x) { return x.toLowerCase().indexOf(needle) > -1; });
    if (!products.length && !cols.length && !foundPages.length && !suggestions.length) { out.innerHTML = '<div class="blko-search-empty"><h2>No results for “' + esc(q) + '”</h2><p>Check the spelling or use a different word or phrase.</p><h3>Popular searches</h3>' + chips() + '</div>' + fill([]); return; }
    out.innerHTML = (suggestions.length ? '<h2>Suggestions</h2>' + chips() : '') + (products.length ? '<h3>Products</h3><ul class="blko-search-list">' + products.map(function (p) { return product(p, q); }).join('') + '</ul>' : '') + (cols.length ? '<h3>Collections</h3>' + links(cols, q) : '') + (foundPages.length ? '<h3>Pages</h3>' + links(foundPages, q) : '') + fill(products);
  }
  function close() { if (!drawer.classList.contains('is-open')) return; drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); overlay.classList.remove('is-open'); document.body.classList.remove('blko-no-scroll'); if (last) last.focus(); }
  function open(trigger) { last = trigger || document.activeElement; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); overlay.classList.add('is-open'); document.body.classList.add('blko-no-scroll'); render(input.value); input.focus(); }
  document.addEventListener('click', function (e) { var trigger = e.target.closest('[data-open-search]'); if (trigger) { e.preventDefault(); open(trigger); } if (e.target.closest('[data-search-close]')) close(); var chip = e.target.closest('[data-search-chip]'); if (chip) { input.value = chip.getAttribute('data-search-chip'); render(input.value); input.focus(); } if (e.target.closest('[data-search-clear]')) { input.value = ''; render(''); input.focus(); } });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { render(input.value); }, 200); });
  drawer.addEventListener('keydown', function (e) { var f = Array.prototype.slice.call(drawer.querySelectorAll('a[href],button:not([disabled]),input')).filter(function (x) { return x.offsetParent !== null; }); if (e.key === 'Escape') { close(); return; } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var i = f.indexOf(document.activeElement); if (i > -1) { e.preventDefault(); f[(i + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length].focus(); } } if (e.key === 'Tab' && f.length) { var at = f.indexOf(document.activeElement); if (e.shiftKey && at === 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && at === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  fetch('../catalog.json').then(function (r) { return r.json(); }).then(function (d) { catalog = (d.products || []).concat(d.variety_packs || []).filter(function (p) { return p.available; }); render(''); }).catch(function () { render(''); });
})();
