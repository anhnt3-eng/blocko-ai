/* fizzpop predictive search: Shopify /search/suggest.json (routes.predictive_search_url). */
(function () {
  'use strict';
  var drawer = document.getElementById('search-drawer');
  if (!drawer) return;
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (x) {}
  var str = cfg.strings || {};
  var input = document.getElementById('blko-search-input'), out = drawer.querySelector('[data-search-results]');
  var overlay = document.querySelector('.blko-search-overlay'), all = drawer.querySelector('[data-search-all]');
  var suggestUrl = drawer.getAttribute('data-suggest-url'), searchUrl = drawer.getAttribute('data-search-url') || '/search';
  var last, timer, ctl;
  var money = function (v) { try { return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: cfg.currency || 'USD' }).format(Number(v)); } catch (x) { return v; } };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  function heading(text, level) { return el(level || 'h3', null, text); }
  function mark(node, text, q) {
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0 || !q) { node.textContent = text; return; }
    node.appendChild(document.createTextNode(text.slice(0, i)));
    node.appendChild(el('strong', null, text.slice(i, i + q.length)));
    node.appendChild(document.createTextNode(text.slice(i + q.length)));
  }
  function productRow(p, q) {
    var li = el('li', 'blko-search-result');
    var imgUrl = (p.image || (p.featured_image && p.featured_image.url) || '');
    if (imgUrl) { var img = el('img'); img.src = imgUrl; img.alt = ''; img.width = 48; img.height = 64; img.loading = 'lazy'; li.appendChild(img); }
    var a = el('a', 'blko-search-result__main'); a.href = p.url; mark(a, p.title, q);
    if (p.price) a.appendChild(el('small', null, money(p.price)));
    li.appendChild(a); return li;
  }
  function links(items, q) {
    var wrap = document.createDocumentFragment();
    items.forEach(function (x) { var a = el('a', 'blko-search-link'); a.href = x.url; mark(a, x.title, q); wrap.appendChild(a); });
    return wrap;
  }
  function render(d, q) {
    out.textContent = '';
    var r = (d && d.resources && d.resources.results) || {}, products = r.products || [], cols = r.collections || [], pages = r.pages || [], queries = r.queries || [];
    if (!products.length && !cols.length && !pages.length && !queries.length) {
      var box = el('div', 'blko-search-empty'); box.appendChild(heading((str.searchNoResults || '').replace('%QUERY%', q), 'h2')); box.appendChild(el('p', null, str.searchNoResultsHelp || '')); out.appendChild(box); return;
    }
    if (queries.length) {
      out.appendChild(heading(str.searchSuggestions || '', 'h2'));
      var ul = el('ul', 'blko-search-chips');
      queries.slice(0, 5).forEach(function (s) { var li = el('li'), b = el('button', 'blko-search-chip', s.text); b.type = 'button'; b.setAttribute('data-search-chip', s.text); li.appendChild(b); ul.appendChild(li); });
      out.appendChild(ul);
    }
    if (products.length) { out.appendChild(heading(str.searchProducts || '')); var pl = el('ul', 'blko-search-list'); products.forEach(function (p) { pl.appendChild(productRow(p, q)); }); out.appendChild(pl); }
    if (cols.length) { out.appendChild(heading(str.searchCollections || '')); out.appendChild(links(cols, q)); }
    if (pages.length) { out.appendChild(heading(str.searchPages || '')); out.appendChild(links(pages, q)); }
  }
  function query(q) {
    q = q.trim(); all.href = searchUrl + (q ? '?q=' + encodeURIComponent(q) : '');
    if (!q) { out.textContent = ''; out.appendChild(el('p', 'blko-search-hint', str.searchHint || '')); return; }
    if (ctl && ctl.abort) ctl.abort();
    ctl = window.AbortController ? new AbortController() : null;
    fetch(suggestUrl + '?q=' + encodeURIComponent(q) + '&resources[type]=product,collection,page,query&resources[limit]=6&resources[options][unavailable_products]=last', { signal: ctl ? ctl.signal : undefined, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('suggest'); return r.json(); })
      .then(function (d) { render(d, q); })
      .catch(function (e) { if (e && e.name === 'AbortError') return; out.textContent = ''; });
  }
  function close() { if (!drawer.classList.contains('is-open')) return; drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); overlay.classList.remove('is-open'); document.body.classList.remove('blko-no-scroll'); if (last) last.focus(); }
  function open(trigger) { last = trigger || document.activeElement; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); overlay.classList.add('is-open'); document.body.classList.add('blko-no-scroll'); query(input.value); input.focus(); }
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-open-search]'); if (trigger) { e.preventDefault(); open(trigger); }
    if (e.target.closest('[data-search-close]')) close();
    var chip = e.target.closest('[data-search-chip]'); if (chip) { input.value = chip.getAttribute('data-search-chip'); query(input.value); input.focus(); }
    if (e.target.closest('[data-search-clear]')) { input.value = ''; query(''); input.focus(); }
  });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { query(input.value); }, 200); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); location.href = searchUrl + '?q=' + encodeURIComponent(input.value.trim()); } });
  drawer.addEventListener('keydown', function (e) {
    var f = Array.prototype.slice.call(drawer.querySelectorAll('a[href],button:not([disabled]),input')).filter(function (x) { return x.offsetParent !== null; });
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var i = f.indexOf(document.activeElement); if (i > -1) { e.preventDefault(); f[(i + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length].focus(); } }
    if (e.key === 'Tab' && f.length) { var at = f.indexOf(document.activeElement); if (e.shiftKey && at === 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && at === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
})();
