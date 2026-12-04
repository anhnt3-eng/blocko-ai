/* Gift card page: draws the QR code from gift_card.qr_identifier (content-qr.js), copies the code, prints the page.
   Gift card purchase (product.gift-card): the amount radios pick the variant, the form adds it with the recipient line item properties. */
(function () {
  'use strict';
  var canvas = document.querySelector('[data-gc-qr]');
  if (canvas && window.BlkoQR && canvas.getAttribute('data-value')) {
    var qr = window.BlkoQR(canvas.getAttribute('data-value')), ctx = canvas.getContext('2d');
    var quiet = 2, cells = qr.size + quiet * 2, px = Math.floor(canvas.width / cells), off = Math.floor((canvas.width - px * cells) / 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    for (var r = 0; r < qr.size; r++) for (var c = 0; c < qr.size; c++) if (qr.dark(r, c)) ctx.fillRect(off + (c + quiet) * px, off + (r + quiet) * px, px, px);
  }
  var copy = document.querySelector('[data-gc-copy]');
  if (copy) copy.addEventListener('click', function () {
    var input = document.querySelector('[data-gc-code]'), label = copy.textContent;
    input.select();
    try { navigator.clipboard.writeText(input.value); } catch (e) { document.execCommand('copy'); }
    copy.textContent = copy.getAttribute('data-copied') || label;
    setTimeout(function () { copy.textContent = label; }, 2000);
  });
  var print = document.querySelector('[data-gc-print]');
  if (print) print.addEventListener('click', function () { window.print(); });
  var buy = document.querySelector('[data-blko-gift]');
  var form = document.querySelector('[data-gc-form]');
  if (buy && form) {
    var vid = document.querySelector('[data-gc-variant]'), amt = document.querySelector('[data-blko-amt]'), card = document.querySelector('[data-gc-amt]');
    buy.addEventListener('change', function () {
      var a = buy.querySelector('input[name=amount]:checked'); if (!a) return;
      if (vid) vid.value = a.getAttribute('data-variant-id');
      if (amt) amt.textContent = a.getAttribute('data-money');
      if (card) card.textContent = a.getAttribute('data-money');
    });
    var add = document.querySelector('[data-gc-add]');
    form.addEventListener('submit', function (e) {
      if (!window.BlkoCart) return;
      e.preventDefault();
      var fd = new FormData(form), props = {};
      document.querySelectorAll('[form="gc-form"]').forEach(function (i) {
        var m = /^properties\[(.+)\]$/.exec(i.name || '');
        if (m && i.value) props[m[1]] = i.value;
      });
      if (add) add.disabled = true;
      Promise.resolve(window.BlkoCart.add([{ id: Number(fd.get('id')), quantity: 1, properties: props }])).then(function () { if (add) add.disabled = false; }, function () { if (add) add.disabled = false; });
    });
  }
})();
