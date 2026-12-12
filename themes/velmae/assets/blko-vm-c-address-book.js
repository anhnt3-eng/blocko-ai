/* Velmae theme-only (classic customer accounts): address book behaviour on top of Shopify's own customer address forms.
   Country and province selects use Shopify.CountryProvinceSelector; delete asks in the page dialog, then posts _method=delete like customer_area.js. */
(function () {
  'use strict';
  var root = document.querySelector('[data-vab]');
  if (!root) return;
  var dlg = root.querySelector('dialog');
  var pending = null;
  var ready = function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };
  ready(function () {
    var S = window.Shopify;
    if (S && S.CountryProvinceSelector) {
      root.querySelectorAll('select[data-vm-country]').forEach(function (country) {
        var province = document.getElementById(country.getAttribute('data-province-target'));
        if (!province) return;
        var wrap = province.closest('[data-vm-province-wrap]');
        new S.CountryProvinceSelector(country.id, province.id, { hideElement: wrap ? wrap.id : undefined });
      });
    }
  });
  root.addEventListener('click', function (e) {
    var del = e.target.closest('[data-vab-del]');
    if (del && dlg) { pending = del.getAttribute('data-vab-del'); if (dlg.showModal) dlg.showModal(); return; }
    if (e.target.closest('[data-vab-keep]') && dlg) { pending = null; dlg.close(); return; }
    if (e.target.closest('[data-vab-confirm]') && pending) {
      var base = (root.getAttribute('data-vab-base') || '/account/addresses').replace(/\/$/, '');
      var id = pending;
      pending = null;
      if (dlg) dlg.close();
      if (window.Shopify && window.Shopify.postLink) window.Shopify.postLink(base + '/' + id, { parameters: { _method: 'delete' } });
    }
  });
})();
