/* product cards: ratings from the Blocko reviews proxy (one request for up to 24 cards). Cards without reviews show no stars (user 2026-12-14). */
(function () {
  var slots = Array.prototype.slice.call(document.querySelectorAll('.blko-rating[data-product-id][data-pending]'));
  if (!slots.length) return;
  var ROOT = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  var ids = [];
  slots.forEach(function (s) { var id = s.getAttribute('data-product-id'); if (ids.indexOf(id) < 0) ids.push(id); });
  fetch(ROOT + 'apps/blocko/reviews/ratings?product_ids=' + ids.slice(0, 24).join(','), { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error('no ratings'); return r.json(); })
    .then(function (data) {
      var map = (data && data.ratings) || {};
      slots.forEach(function (s) {
        var r = map[s.getAttribute('data-product-id')];
        if (!r || !r.count) return;
        var stars = document.createElement('span');
        stars.className = 'blko-stars';
        stars.style.setProperty('--rating', r.average);
        stars.setAttribute('role', 'img');
        stars.setAttribute('aria-label', (s.getAttribute('data-label') || '').replace('__R__', r.average));
        stars.appendChild(document.createElement('span'));
        var label = document.createElement('span');
        label.textContent = r.average + ' (' + r.count + ')';
        s.textContent = '';
        s.appendChild(stars);
        s.appendChild(label);
        s.hidden = false;
        s.removeAttribute('data-pending');
      });
    })
    .catch(function () {});
})();
