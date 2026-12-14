/* search overlay: popular searches + featured products when empty, live matches from the catalog while typing. */
(function () {
  var root = document.querySelector('[data-blko-block="search-overlay"]');
  if (!root || !window.BLKO_CATALOG) return;
  var input = root.querySelector('input[name="q"]');
  var clear = root.querySelector('[data-search-clear]');
  var idle = root.querySelector('[data-search-idle]');
  var out = root.querySelector('[data-search-out]');
  var results = root.querySelector('[data-search-results]');
  var empty = root.querySelector('[data-search-none]');
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { return '$' + n.toFixed(2); }
  function mark(title, q) {
    var i = title.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(title);
    return esc(title.slice(0, i)) + '<mark>' + esc(title.slice(i, i + q.length)) + '</mark>' + esc(title.slice(i + q.length));
  }
  function render() {
    var q = input.value.trim();
    clear.hidden = !q;
    idle.hidden = !!q;
    out.hidden = !q;
    if (!q) return;
    var hits = window.BLKO_CATALOG.filter(function (p) { return (p.title + ' ' + p.type).toLowerCase().indexOf(q.toLowerCase()) > -1; });
    results.innerHTML = hits.slice(0, 5).map(function (p) {
      return '<li><a class="blko-search__row" href="product.html"><img src="' + p.img + '" alt="" width="64" height="64"><span><strong>' + mark(p.title, q) + '</strong><span class="blko-meta">' + esc(p.type) + '</span></span><span class="blko-price">' + money(p.price) + '</span></a></li>';
    }).join('');
    empty.hidden = hits.length > 0;
    empty.querySelector('[data-search-q]').textContent = q;
  }
  root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
  input.addEventListener('input', render);
  clear.addEventListener('click', function () { input.value = ''; render(); input.focus(); });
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
