/* product main: gallery thumbs, quantity, add to bag. */
(function () {
  var root = document.querySelector('[data-blko-block="product-main"]');
  if (!root) return;
  var main = root.querySelector('[data-gallery-main]');
  root.querySelectorAll('[data-gallery-thumb]').forEach(function (b) {
    b.addEventListener('click', function () {
      main.src = b.getAttribute('data-src');
      main.alt = b.getAttribute('data-alt');
      root.querySelectorAll('[data-gallery-thumb]').forEach(function (o) { o.setAttribute('aria-current', o === b ? 'true' : 'false'); });
    });
  });
  var qty = root.querySelector('.blko-qty input');
  root.querySelector('[data-qty-minus]').addEventListener('click', function () { qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) - 1); });
  root.querySelector('[data-qty-plus]').addEventListener('click', function () { qty.value = Math.min(99, (parseInt(qty.value, 10) || 1) + 1); });
  qty.addEventListener('change', function () { var v = parseInt(qty.value, 10); qty.value = isNaN(v) || v < 1 ? 1 : Math.min(99, v); });
  var status = root.querySelector('[data-buy-status]');
  root.querySelector('[data-add]').addEventListener('click', function (e) {
    var size = root.querySelector('input[name="size"]:checked');
    var btn = e.currentTarget;
    if (window.blkoCart) {
      window.blkoCart.add({ id: btn.getAttribute('data-id'), title: btn.getAttribute('data-title'), price: parseFloat(btn.getAttribute('data-price')), img: btn.getAttribute('data-img'), variant: size.value, qty: parseInt(qty.value, 10) || 1 });
    }
    status.textContent = 'Added to your bag.';
    var d = document.getElementById('cart-drawer');
    if (d && typeof d.showModal === 'function' && !d.open) d.showModal();
  });
})();
