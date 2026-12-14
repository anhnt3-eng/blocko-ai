/* search overlay: product suggestions from /search/suggest.json while typing. Products only, no results page link. */
(function () {
  var root = document.querySelector('[data-blko-block="search-overlay"]');
  if (!root) return;
  var input = root.querySelector('input[name="q"]');
  var clear = root.querySelector('[data-search-clear]');
  var idle = root.querySelector('[data-search-idle]');
  var out = root.querySelector('[data-search-out]');
  var results = root.querySelector('[data-search-results]');
  var empty = root.querySelector('[data-search-none]');
  var base = root.getAttribute('data-search-url') || '/search/suggest';
  var currency = root.getAttribute('data-currency');
  var timer = null;
  var ctrl = null;
  function money(v) {
    var n = parseFloat(v);
    if (isNaN(n)) return '';
    try { return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: currency }).format(n); } catch (err) { return n.toFixed(2); }
  }
  function mark(el, title, q) {
    var i = title.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) { el.textContent = title; return; }
    el.appendChild(document.createTextNode(title.slice(0, i)));
    var m = document.createElement('mark');
    m.textContent = title.slice(i, i + q.length);
    el.appendChild(m);
    el.appendChild(document.createTextNode(title.slice(i + q.length)));
  }
  function row(p, q) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.className = 'blko-search__row';
    a.href = p.url;
    var src = p.image || (p.featured_image && p.featured_image.url);
    if (src) {
      var img = document.createElement('img');
      img.src = src + (src.indexOf('?') > -1 ? '&' : '?') + 'width=128';
      img.alt = '';
      img.width = 64;
      img.height = 64;
      a.appendChild(img);
    }
    var wrap = document.createElement('span');
    var strong = document.createElement('strong');
    mark(strong, p.title, q);
    wrap.appendChild(strong);
    if (p.type) {
      var meta = document.createElement('span');
      meta.className = 'blko-meta';
      meta.textContent = p.type;
      wrap.appendChild(meta);
    }
    a.appendChild(wrap);
    var price = document.createElement('span');
    price.className = 'blko-price';
    price.textContent = money(p.price);
    a.appendChild(price);
    li.appendChild(a);
    return li;
  }
  function render(hits, q) {
    results.textContent = '';
    hits.forEach(function (p) { results.appendChild(row(p, q)); });
    empty.hidden = hits.length > 0;
    empty.querySelector('[data-search-q]').textContent = q;
  }
  function search() {
    var q = input.value.trim();
    clear.hidden = !q;
    idle.hidden = !!q;
    out.hidden = !q;
    if (!q) return;
    if (ctrl) ctrl.abort();
    ctrl = window.AbortController ? new AbortController() : null;
    fetch(base + '.json?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=5&resources[options][unavailable_products]=last', { signal: ctrl ? ctrl.signal : undefined, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var hits = (data && data.resources && data.resources.results && data.resources.results.products) || [];
        render(hits, q);
      })
      .catch(function () {});
  }
  root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 180); });
  clear.addEventListener('click', function () { input.value = ''; search(); input.focus(); });
  root.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var rows = Array.prototype.slice.call(root.querySelectorAll('.blko-search__row'));
    if (!rows.length) return;
    var i = rows.indexOf(document.activeElement);
    e.preventDefault();
    if (e.key === 'ArrowDown') rows[Math.min(i + 1, rows.length - 1)].focus();
    else if (i <= 0) input.focus(); else rows[i - 1].focus();
  });
})();
