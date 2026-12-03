/* Address book: toggles the real Shopify customer_address forms, inline delete confirm (Shopify.postLink), province select per country. */
(function () {
  'use strict';
  var wrap = document.querySelector('.blko-ads-wrap'); if (!wrap) return;
  var forms = Array.prototype.slice.call(wrap.querySelectorAll('[data-ad-form]'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var closeAll = function () { forms.forEach(function (f) { f.hidden = true; }); };
  var open = function (id) {
    var f = wrap.querySelector('[data-ad-form="' + id + '"]'); if (!f) return;
    closeAll(); f.hidden = false;
    f.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    var first = f.querySelector('input:not([type=hidden])'); if (first) first.focus({ preventScroll: true });
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var card = t.closest('[data-ad]');
    if (t.hasAttribute('data-ad-new')) open('new');
    else if (t.hasAttribute('data-ad-edit')) open(t.getAttribute('data-ad-edit'));
    else if (t.hasAttribute('data-ad-cancel')) closeAll();
    else if (t.hasAttribute('data-ad-del') && card) card.querySelector('[data-ad-confirm]').hidden = false;
    else if (t.hasAttribute('data-ad-del-no') && card) card.querySelector('[data-ad-confirm]').hidden = true;
    else if (t.hasAttribute('data-ad-del-yes')) {
      var url = t.getAttribute('data-url');
      if (window.Shopify && Shopify.postLink) Shopify.postLink(url, { parameters: { _method: 'delete' } });
    }
  });
  /* keep a form open after a failed save */
  var bad = wrap.querySelector('[data-ad-form] .blko-alert--err');
  if (bad) bad.closest('[data-ad-form]').hidden = false;
  /* country -> province options (shopify_common.js) */
  var init = function () {
    if (!window.Shopify || !Shopify.CountryProvinceSelector) return false;
    Array.prototype.slice.call(wrap.querySelectorAll('[data-acct-country]')).forEach(function (c) {
      var p = document.getElementById(c.getAttribute('data-province-id')), def = c.getAttribute('data-default'), pdef = p && p.getAttribute('data-default');
      if (def) { for (var i = 0; i < c.options.length; i++) { if (c.options[i].value === def || c.options[i].text === def) { c.selectedIndex = i; break; } } }
      new Shopify.CountryProvinceSelector(c.id, p.id, { hideElement: c.getAttribute('data-province-wrap') });
      if (pdef) { for (var j = 0; j < p.options.length; j++) { if (p.options[j].value === pdef) { p.selectedIndex = j; break; } } }
    });
    return true;
  };
  if (!init()) window.addEventListener('load', init);
})();
