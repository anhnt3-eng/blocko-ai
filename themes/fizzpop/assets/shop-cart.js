/* fizzpop shop-cart.js: cart page. The page is server rendered; this only changes quantities (/cart/change.js then reload),
   applies a discount code (/cart/update.js {discount}) and fills the Blocko loyalty-redeem balance from /apps/blocko/loyalty. */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = $('[data-blko-cartpage]');
  if (!page) return;
  var cfg = {}; try { cfg = JSON.parse($('#blko-config').textContent); } catch (x) {}
  var str = {}; try { str = JSON.parse($('script[data-blko-strings]', page).textContent); } catch (x) {}
  var root = cfg.root || '/';
  var post = function (url, body) {
    return fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('cart'); return r.json(); });
  };

  page.addEventListener('change', function (e) {
    var i = e.target.closest('input[data-cp-key]'); if (!i) return;
    var q = Math.max(0, parseInt(i.value, 10) || 0);
    post(cfg.cartChangeUrl || root + 'cart/change.js', { id: i.getAttribute('data-cp-key'), quantity: q }).then(function () { location.reload(); }).catch(function () { location.reload(); });
  });
  page.addEventListener('click', function (e) {
    var rm = e.target.closest('[data-cp-remove]'); if (!rm) return;
    e.preventDefault();
    post(cfg.cartChangeUrl || root + 'cart/change.js', { id: rm.getAttribute('data-cp-remove'), quantity: 0 }).then(function () { location.reload(); }).catch(function () { location.href = rm.href; });
  });
  /* Enter in a number field must not submit to checkout */
  page.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('input[data-cp-key], [data-cp-code]')) e.preventDefault(); });

  var codeIn = $('[data-cp-code]', page), codeBtn = $('[data-cp-apply]', page), codeMsg = $('[data-cp-code-msg]', page);
  if (codeIn && codeBtn) {
    var apply = function () {
      var code = codeIn.value.trim(); if (!code) return;
      codeBtn.disabled = true; codeMsg.hidden = true;
      (window.blkoApplyCodes ? window.blkoApplyCodes([code]) : post(root + 'cart/update.js', { discount: code })).then(function (cart) {
        if (!cart) throw new Error('code');
        var found = (cart.discount_codes || []).some(function (d) { return d.code.toLowerCase() === code.toLowerCase() && d.applicable; });
        if (found) { location.reload(); return; }
        codeMsg.textContent = str.codeInvalid || ''; codeMsg.hidden = false; codeBtn.disabled = false;
      }).catch(function () { codeMsg.textContent = str.codeInvalid || ''; codeMsg.hidden = false; codeBtn.disabled = false; });
    };
    codeBtn.addEventListener('click', apply);
    codeIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') apply(); });
  }

  var red = $('[data-blko-app="loyalty-redeem"]', page);
  if (red) {
    bfetch(red.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('loyalty'); return r.json(); })
      .then(function (d) {
        if (!d || d.connected === false) return;
        var pts = d.customer && d.customer.points, label = red.getAttribute('data-pts-label') || '%N%';
        var bal = $('[data-redeem-balance]', red), sub = $('[data-redeem-sub]', red);
        if (red.getAttribute('data-signed-in') === 'true' && pts != null) {
          var txt = label.replace('%N%', Number(pts).toLocaleString(document.documentElement.lang || 'en-US'));
          if (bal) bal.textContent = txt; if (sub) sub.textContent = txt;
        }
        red.hidden = false;
      }).catch(function () {});
  }
})();
