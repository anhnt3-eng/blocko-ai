/* fizzpop popup.js: newsletter popup (block blko-newsletter-popup). Settings arrive as data-popup-* from theme settings.
   Success / error come from the server render (data-popup-state on the form: success | error | already). */
(function () {
  'use strict';
  var root = document.querySelector('[data-blko-popup]');
  if (!root) return;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  var d = root.dataset, dialog = $('.blko-popup__dialog');
  var cfg = { delay: +d.popupDelay >= 0 ? +d.popupDelay : 6, scroll: +d.popupScroll || 50, days: +d.popupDays || 14, code: d.popupCode || '' };
  var KEY = 'blko-popup-until', SUB = 'blko-popup-subscribed', SES = 'blko-popup-seen';
  var last = null, opened = false, armed = false;
  var get = function (s, k) { try { return s.getItem(k); } catch (x) { return null; } };
  var set = function (s, k, v) { try { s.setItem(k, v); } catch (x) {} };

  /* hide a missing image instead of a broken box */
  $$('.blko-popup__pic img').forEach(function (img) {
    var gone = function () { var f = img.closest('.blko-popup__pic'); if (f) f.hidden = true; };
    if (img.complete && !img.naturalWidth) gone(); else img.addEventListener('error', gone);
  });

  var focusables = function () { return $$('a[href],button:not([disabled]),input:not([type=hidden]),[tabindex]:not([tabindex="-1"])', dialog).filter(function (e) { return e.offsetParent !== null || e === document.activeElement; }); };
  var open = function () {
    if (opened) return; opened = true; last = document.activeElement;
    root.hidden = false; document.documentElement.style.overflow = 'hidden';
    var f = $('[data-popup-view]:not([hidden]) input:not([type=hidden])') || $('[data-popup-view]:not([hidden]) h2') || dialog; f.focus();
  };
  var close = function () {
    if (!opened) return; opened = false; root.hidden = true; document.documentElement.style.overflow = '';
    if (last && last.focus) last.focus();
  };
  var remember = function () { set(sessionStorage, SES, '1'); set(localStorage, KEY, String(Date.now() + cfg.days * 864e5)); };

  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-popup-close]')) close();
    var c = e.target.closest('[data-popup-copy]');
    if (c) {
      var say = function (t) { $('[data-popup-copied-msg]').textContent = t; };
      if (navigator.clipboard) navigator.clipboard.writeText(cfg.code).then(function () { say(d.popupCopied || ''); }, function () { say(d.popupCopyManual || ''); });
      else say(d.popupCopyManual || '');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (!opened) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(); if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === dialog)) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* client check, then the form posts to Shopify (page reloads and reopens in the success / error state) */
  var form = $('form'), input = $('#popup-email'), err = $('#popup-err'), field = input.closest('.blko-field');
  var showErr = function (on) { err.hidden = !on; if (on) err.textContent = err.getAttribute('data-popup-msg') || ''; field.classList.toggle('has-error', on); input.setAttribute('aria-invalid', String(on)); };
  input.addEventListener('input', function () { showErr(false); });
  form.addEventListener('submit', function (e) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) { e.preventDefault(); showErr(true); input.focus(); return; }
    set(localStorage, SUB, '1'); remember();
  });

  /* server state: reopen right after the post */
  var st = $('[data-popup-state]'), state = st && st.getAttribute('data-popup-state');
  if (state) {
    if (state === 'success' || state === 'already') { set(localStorage, SUB, '1'); remember(); }
    open();
    if (state === 'success' || state === 'already') { var t = $('#popup-done-title'); if (t) t.focus(); }
    return;
  }

  /* gates (Liquid already skips cart and, when set, non-home pages) */
  if (/^\/(cart|checkouts?)(\/|$)/.test(location.pathname)) return;
  if (get(sessionStorage, SES) || get(localStorage, SUB)) return;
  if ((+get(localStorage, KEY) || 0) > Date.now()) return;

  var onScroll = function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0 && scrollY / h * 100 >= cfg.scroll) fire();
  };
  var fire = function () {
    if (armed) return; armed = true;
    window.removeEventListener('scroll', onScroll);
    if (opened || document.querySelector('.blko-cart-drawer.is-open,.blko-drawer.is-open')) return;
    remember(); open();
  };
  var start = function () {
    setTimeout(fire, cfg.delay * 1000);
    window.addEventListener('scroll', onScroll, { passive: true });
  };
  /* wait for the cookie bar to be dismissed first */
  var ck = document.querySelector('.blko-cookie');
  var waiting = function () { return ck && !ck.hidden; };
  var go = function () { if (!waiting()) start(); else { var mo = new MutationObserver(function () { if (!waiting()) { mo.disconnect(); start(); } }); mo.observe(ck, { attributes: true, attributeFilter: ['hidden'] }); } };
  if (document.readyState === 'complete') setTimeout(go, 0); else window.addEventListener('load', function () { setTimeout(go, 0); });
})();
