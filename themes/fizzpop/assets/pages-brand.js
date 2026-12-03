/* FAQ search: filters accordion items by text, hides empty groups */
(function () {
  var f = document.querySelector('[data-faq-search]');
  if (!f) return;
  var q = f.querySelector('input'), st = f.querySelector('[data-faq-status]');
  var items = [].slice.call(document.querySelectorAll('.blko-faq-group .blko-acc__item'));
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  q.addEventListener('input', function () {
    var v = q.value.trim().toLowerCase(), shown = 0;
    items.forEach(function (it) {
      var hit = !v || it.textContent.toLowerCase().indexOf(v) > -1;
      it.hidden = !hit;
      if (hit) shown++;
    });
    [].forEach.call(document.querySelectorAll('.blko-faq-group'), function (g) {
      g.hidden = !g.querySelector('.blko-acc__item:not([hidden])');
    });
    st.hidden = !v || shown > 0;
  });
})();
