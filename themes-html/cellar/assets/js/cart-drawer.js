/* cart: drawer and cart page share the same line markup. Mock state, lives in the page. */
(function () {
  var roots = document.querySelectorAll('[data-blko-cart]');
  if (!roots.length) return;
  function money(n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sync() {
    var first = roots[0];
    var total = 0, count = 0;
    first.querySelectorAll('.blko-line').forEach(function (l) {
      var q = parseInt(l.querySelector('.blko-qty input').value, 10) || 1;
      total += parseFloat(l.getAttribute('data-price')) * q;
      count += q;
      l.querySelector('[data-line-total]').textContent = money(parseFloat(l.getAttribute('data-price')) * q);
    });
    roots.forEach(function (r) {
      if (r !== first) {
        var mine = r.querySelectorAll('.blko-line');
        mine.forEach(function (l, i) {
          var src = first.querySelectorAll('.blko-line')[i];
          if (src) l.querySelector('.blko-qty input').value = src.querySelector('.blko-qty input').value;
        });
      }
      r.querySelectorAll('[data-cart-subtotal]').forEach(function (el) { el.textContent = money(total); });
      var has = r.querySelectorAll('.blko-line').length > 0;
      r.querySelectorAll('[data-cart-filled]').forEach(function (el) { el.hidden = !has; });
      r.querySelectorAll('[data-cart-empty]').forEach(function (el) { el.hidden = has; });
    });
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = count; el.hidden = count === 0; });
    document.querySelectorAll('a[data-cart-label]').forEach(function (a) { a.setAttribute('aria-label', 'Bag, ' + count + (count === 1 ? ' item' : ' items')); });
    document.querySelectorAll('[data-cart-title-count]').forEach(function (el) { el.textContent = count; });
  }
  document.addEventListener('click', function (e) {
    var line = e.target.closest('.blko-line');
    if (!line) return;
    var rootEl = line.closest('[data-blko-cart]');
    var idx = Array.prototype.indexOf.call(rootEl.querySelectorAll('.blko-line'), line);
    var input = line.querySelector('.blko-qty input');
    if (e.target.closest('[data-qty-minus]')) { input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1); sync(); }
    else if (e.target.closest('[data-qty-plus]')) { input.value = Math.min(99, (parseInt(input.value, 10) || 1) + 1); sync(); }
    else if (e.target.closest('[data-line-remove]')) {
      roots.forEach(function (r) { var l = r.querySelectorAll('.blko-line')[idx]; if (l) l.remove(); });
      sync();
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.closest('[data-blko-cart] .blko-qty input')) {
      var v = parseInt(e.target.value, 10);
      e.target.value = isNaN(v) || v < 1 ? 1 : Math.min(99, v);
      sync();
    }
  });
  window.blkoCart = {
    add: function (item) {
      var done = false;
      roots.forEach(function (r) {
        var list = r.querySelector('.blko-lines');
        var existing = null;
        list.querySelectorAll('.blko-line').forEach(function (l) { if (l.getAttribute('data-id') === item.id) existing = l; });
        if (existing) {
          if (!done) { var i = existing.querySelector('.blko-qty input'); i.value = Math.min(99, (parseInt(i.value, 10) || 1) + item.qty); }
        } else {
          var tpl = list.querySelector('template');
          var li = tpl.content.firstElementChild.cloneNode(true);
          li.setAttribute('data-id', item.id);
          li.setAttribute('data-price', item.price);
          li.querySelector('img').src = item.img;
          li.querySelector('img').alt = item.title;
          li.querySelector('.blko-line__title').textContent = item.title;
          li.querySelector('[data-line-variant]').textContent = item.variant;
          li.querySelector('.blko-qty input').value = item.qty;
          list.appendChild(li);
        }
      });
      done = true;
      sync();
    }
  };
  sync();
})();
