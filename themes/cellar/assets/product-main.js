/* product main: gallery thumbs, variant options, quantity, add to bag (Shopify /cart/add.js). */
(function () {
  var root = document.querySelector('[data-blko-block="product-main"]');
  if (!root) return;
  var main = root.querySelector('[data-gallery-main]');
  var thumbs = root.querySelectorAll('[data-gallery-thumb]');
  function show(b) {
    if (!main) return;
    main.removeAttribute('srcset');
    main.removeAttribute('sizes');
    main.src = b.getAttribute('data-src');
    main.alt = b.getAttribute('data-alt');
    thumbs.forEach(function (o) { o.setAttribute('aria-current', o === b ? 'true' : 'false'); });
  }
  thumbs.forEach(function (b) { b.addEventListener('click', function () { show(b); }); });

  var form = document.getElementById('cellar-product-form');
  var qty = root.querySelector('.blko-qty input');
  root.querySelector('[data-qty-minus]').addEventListener('click', function () { qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) - 1); });
  root.querySelector('[data-qty-plus]').addEventListener('click', function () { qty.value = Math.min(99, (parseInt(qty.value, 10) || 1) + 1); });
  qty.addEventListener('change', function () { var v = parseInt(qty.value, 10); qty.value = isNaN(v) || v < 1 ? 1 : Math.min(99, v); });

  var status = root.querySelector('[data-buy-status]');
  var addBtn = root.querySelector('[data-add]');
  var priceEl = root.querySelector('[data-price]');
  var idInput = form.querySelector('[data-variant-id]');
  var jsonEl = root.querySelector('[data-product-json]');
  var variants = [];
  try { variants = JSON.parse(jsonEl.textContent); } catch (err) { variants = []; }
  var groups = root.querySelectorAll('fieldset[data-option-index]');
  function selected() {
    return Array.prototype.map.call(groups, function (g) { var c = g.querySelector('input:checked'); return c ? c.value : null; });
  }
  function find(opts) {
    return variants.filter(function (v) { return opts.every(function (o, i) { return v.options[i] === o; }); })[0];
  }
  function apply(v) {
    idInput.value = v.id;
    priceEl.textContent = v.price;
    if (v.compare) {
      var s = document.createElement('s');
      s.className = 'blko-meta';
      s.textContent = v.compare;
      priceEl.appendChild(document.createTextNode(' '));
      priceEl.appendChild(s);
    }
    addBtn.disabled = !v.available;
    addBtn.textContent = v.available ? addBtn.getAttribute('data-label-add') : addBtn.getAttribute('data-label-sold');
    if (window.history && history.replaceState) history.replaceState(null, '', '?variant=' + v.id);
    if (v.media) {
      thumbs.forEach(function (b) { if (b.getAttribute('data-media-id') === String(v.media)) show(b); });
    }
  }
  groups.forEach(function (g) {
    g.addEventListener('change', function () {
      var v = find(selected());
      if (v) apply(v);
      else { addBtn.disabled = true; addBtn.textContent = addBtn.getAttribute('data-label-sold'); }
    });
  });

  form.addEventListener('submit', function (e) {
    if (!window.blkoCart) return;
    e.preventDefault();
    status.textContent = '';
    addBtn.disabled = true;
    var fd = new FormData();
    fd.append('id', idInput.value);
    fd.append('quantity', parseInt(qty.value, 10) || 1);
    window.blkoCart.add(fd).then(function () {
      status.textContent = root.getAttribute('data-label-added');
      var d = document.getElementById('cart-drawer');
      if (d && typeof d.showModal === 'function' && !d.open) d.showModal();
    }).catch(function (err) {
      status.textContent = err && err.message ? err.message : '';
    }).then(function () { addBtn.disabled = false; });
  });
})();
