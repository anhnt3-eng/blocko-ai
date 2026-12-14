/* footer: country and currency selector (mock of the Shopify localization form). */
(function () {
  var d = document.querySelector('.blko-locale');
  if (!d) return;
  var label = d.querySelector('[data-locale-label]');
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-locale]');
    if (!b) return;
    d.querySelectorAll('[data-locale]').forEach(function (o) { o.removeAttribute('aria-current'); });
    b.setAttribute('aria-current', 'true');
    label.textContent = b.getAttribute('data-locale');
    d.open = false;
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
  document.addEventListener('click', function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
})();
