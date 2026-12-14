/* cart: drawer and cart page share the same line markup. Reads and writes the Shopify cart (/cart/change.js, /cart/add.js)
   and refreshes from /cart?view=drawer (cart page: /cart); Canvas has no Section Rendering API. */
(function () {
  var ROOT = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  var queue = Promise.resolve();
  function page() { return document.querySelector('[data-blko-block="cart-page"]'); }
  function setCount(n) {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
    document.querySelectorAll('a[data-cart-label]').forEach(function (a) {
      var tpl = a.getAttribute(n === 1 ? 'data-label-one' : 'data-label-other');
      if (tpl) a.setAttribute('aria-label', tpl.replace(/\d+/, n));
    });
  }
  function refresh() {
    var p = page();
    return fetch(ROOT + 'cart' + (p ? '' : '?view=drawer'), { credentials: 'same-origin' })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var d = document.getElementById('cart-drawer');
        var nd = doc.getElementById('cart-drawer');
        if (d && nd) d.innerHTML = nd.innerHTML;
        if (p) {
          var np = doc.querySelector('[data-blko-block="cart-page"]');
          if (np) p.innerHTML = np.innerHTML;
        }
        var c = nd && nd.querySelector('[data-cart-title-count]');
        if (c) setCount(parseInt(c.textContent, 10) || 0);
      });
  }
  function change(line, quantity) {
    queue = queue.then(function () {
      return fetch(ROOT + 'cart/change.js', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: line, quantity: quantity })
      }).then(refresh);
    }).catch(function () {});
    return queue;
  }
  document.addEventListener('click', function (e) {
    var line = e.target.closest('.blko-line');
    if (!line || !line.closest('[data-blko-cart]')) return;
    var n = parseInt(line.getAttribute('data-line'), 10);
    var input = line.querySelector('.blko-qty input');
    var q = parseInt(input.value, 10) || 0;
    if (e.target.closest('[data-qty-minus]')) change(n, Math.max(0, q - 1));
    else if (e.target.closest('[data-qty-plus]')) change(n, Math.min(99, q + 1));
    else if (e.target.closest('[data-line-remove]')) change(n, 0);
  });
  document.addEventListener('change', function (e) {
    var input = e.target.closest('[data-blko-cart] .blko-qty input');
    if (!input) return;
    var line = input.closest('.blko-line');
    var v = parseInt(input.value, 10);
    change(parseInt(line.getAttribute('data-line'), 10), isNaN(v) || v < 0 ? 0 : Math.min(99, v));
  });
  window.blkoCart = {
    refresh: refresh,
    add: function (formData) {
      return fetch(ROOT + 'cart/add.js', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        body: formData
      }).then(function (r) {
        return r.json().then(function (data) {
          if (!r.ok) throw new Error(data.description || data.message || 'error');
          return refresh();
        });
      });
    }
  };
})();
