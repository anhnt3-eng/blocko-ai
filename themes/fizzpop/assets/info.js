/* info pages: open chat / accessibility menu from page buttons; live gift card preview */
(function () {
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-chat]')) { var c = document.querySelector('.blko-chat__btn'); if (c) c.click(); }
    if (e.target.closest('[data-open-a11y]')) { var a = document.querySelector('[data-a11y-open]'); if (a) a.click(); }
  });
  var gc = document.querySelector('[data-blko-gift]'); if (!gc) return;
  var set = function (sel, v) { var el = document.querySelector(sel); if (el) el.textContent = v; };
  gc.addEventListener('change', function () { var a = gc.querySelector('input[name=amount]:checked'); if (a) set('[data-gc-amt]', '$' + a.value); });
  gc.addEventListener('input', function (e) {
    if (e.target.id === 'gname') set('[data-gc-to]', e.target.value.trim() || 'someone sweet');
    if (e.target.id === 'gmsg') set('[data-gc-note]', e.target.value.trim() || 'Pick any flavors you like. Enjoy the fizz.');
  });
})();
