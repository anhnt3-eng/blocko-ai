/* Addresses demo: open/prefill the form, set default, delete with inline confirm (Liquid: customer_address forms) */
(function () {
  var wrap = document.querySelector('.blko-ads-wrap'); if (!wrap) return;
  var form = wrap.querySelector('[data-ad-form]'), title = wrap.querySelector('[data-ad-form-title]');
  var set = function (id, v) { var el = document.getElementById('ad-' + id); if (el) el.value = v || ''; };
  var open = function (card) {
    form.hidden = false; title.textContent = card ? 'Edit ' + card.getAttribute('data-label') : 'Add a new address';
    ['label', 'first', 'last', 'line1', 'line2', 'city', 'state', 'zip', 'phone'].forEach(function (k) { set(k, card ? card.getAttribute('data-' + k) : ''); });
    document.getElementById('ad-default').checked = !!(card && card.classList.contains('is-default'));
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    document.getElementById('ad-label').focus({ preventScroll: true });
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var card = t.closest('[data-ad]');
    if (t.hasAttribute('data-ad-new')) open(null);
    else if (t.hasAttribute('data-ad-edit')) open(card);
    else if (t.hasAttribute('data-ad-cancel')) { form.hidden = true; }
    else if (t.hasAttribute('data-ad-default')) {
      wrap.querySelectorAll('[data-ad]').forEach(function (c) {
        var me = c === card; c.classList.toggle('is-default', me);
        c.querySelector('[data-ad-badge]').hidden = !me; c.querySelector('[data-ad-default]').hidden = me; c.querySelector('[data-ad-del]').hidden = me;
      });
    }
    else if (t.hasAttribute('data-ad-del')) { card.querySelector('[data-ad-confirm]').hidden = false; }
    else if (t.hasAttribute('data-ad-del-no')) { card.querySelector('[data-ad-confirm]').hidden = true; }
    else if (t.hasAttribute('data-ad-del-yes')) { card.remove(); }
  });
})();
