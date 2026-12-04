/* Write-a-review modal (snippets/review-modal.liquid), shared by the reviews hub and the product page.
   Opens from a[href="#write"] / [data-review-open], #write or ?write=1; ?product=<handle> preselects the product.
   Submits the form as JSON to the closest [data-endpoint]. */
(function () {
  'use strict';
  if (window.__blkoReviewModal) return;
  window.__blkoReviewModal = true;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function init() {
    var dlg = $('dialog[data-blko-modal]');
    if (!dlg) return;
    var f = $('form[data-blko-submit]', dlg), ok = $('[data-blko-ok]', dlg), err = $('[data-blko-err]', dlg);
    var htmlEl = document.documentElement, lastBtn = null;
    var params = new URLSearchParams(location.search);

    function preselect() {
      var sel = $('select[name="product"]', dlg), h = params.get('product');
      if (!sel || !h) return;
      var has = $$('option', sel).some(function (o) { return o.value === h; });
      if (has) { sel.value = h; return; }
      fetch('/products/' + encodeURIComponent(h) + '.js', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (p) {
          if (!p || !p.title) return;
          var o = document.createElement('option'); o.value = h; o.textContent = p.title;
          sel.appendChild(o); sel.value = h;
        }).catch(function () {});
    }

    function openModal(from) {
      if (dlg.open) return;
      lastBtn = from || null;
      if (ok) ok.hidden = true;
      if (err) err.hidden = true;
      if (f) f.hidden = false;
      preselect();
      htmlEl.classList.add('blko-modal-open');
      dlg.showModal();
      var first = $('select, input:not([type="hidden"]), textarea', dlg); if (first) first.focus();
    }

    if (typeof dlg.showModal === 'function') {
      dlg.addEventListener('close', function () {
        htmlEl.classList.remove('blko-modal-open');
        if (lastBtn && document.contains(lastBtn)) lastBtn.focus();
      });
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-blko-modal-close]')) dlg.close(); });
      $$('a[href="#write"], [data-review-open]').forEach(function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); openModal(a); });
      });
      if (location.hash === '#write' || params.get('write') === '1') openModal(null);
    }

    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var good = true;
      $$('[required]', f).forEach(function (i) {
        var v = i.checkValidity() && String(i.value).trim() !== '', box = i.closest('.blko-field');
        if (box) { box.classList.toggle('has-error', !v); var m = $('.blko-field__err', box); if (m) m.hidden = v; }
        if (!v) good = false;
      });
      if (!good) return;
      var body = {}; new FormData(f).forEach(function (v, k) { body[k] = v; });
      var host = f.closest('[data-endpoint]');
      if (!host) return;
      ok.hidden = true; err.hidden = true;
      fetch(host.getAttribute('data-endpoint'), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { if (!r.ok) throw 0; f.reset(); ok.hidden = false; }).catch(function () { err.hidden = false; });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
