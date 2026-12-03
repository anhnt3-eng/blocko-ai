/* Content pages: contact, wholesale and sign up forms (Shopify forms, form.blko-cform).
   Validates required fields, posts with fetch, shows the sibling [data-blko-ok] / [data-blko-err]. Without JS the form posts normally.
   Sign up: the SMS channel posts JSON to Blocko (/apps/blocko/signup). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var valid = function (f) {
    var ok = true;
    $$('input[required],textarea[required],select[required]', f).forEach(function (i) {
      if (i.closest('[hidden]')) return;
      var good = i.checkValidity() && String(i.value).trim() !== '';
      var box = i.closest('.blko-field'); if (!box) return;
      box.classList.toggle('has-error', !good);
      var err = $('.blko-field__err', box); if (err) err.hidden = good;
      i.setAttribute('aria-invalid', good ? 'false' : 'true');
      if (!good) ok = false;
    });
    return ok;
  };
  var smsUrl = function () { try { return JSON.parse($('[data-sms-endpoint]').textContent); } catch (e) { return ''; } };
  $$('form.blko-cform').forEach(function (f) {
    var scope = f.parentNode, ok = $('[data-blko-ok]', scope), err = $('[data-blko-err]', scope);
    var serverMsgs = $$('.blko-alert', f);
    var radios = $$('input[name=channel]', f);
    if (radios.length) {
      var sms = $$('[data-sms-only]', f), em = $$('[data-email-only]', f);
      var upd = function () {
        var isSms = $('input[name=channel]:checked', f).value === 'sms';
        sms.forEach(function (n) { n.hidden = !isSms; });
        em.forEach(function (n) { n.hidden = isSms; });
        em.forEach(function (n) { $$('input', n).forEach(function (i) { i.required = !isSms; }); });
        sms.forEach(function (n) { $$('input', n).forEach(function (i) { i.required = isSms; }); });
      };
      radios.forEach(function (r) { r.addEventListener('change', upd); });
      upd();
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      serverMsgs.forEach(function (n) { n.hidden = true; });
      if (ok) ok.hidden = true;
      if (err) err.hidden = true;
      if (!valid(f)) { var bad = $('.has-error input,.has-error textarea,.has-error select', f); if (bad) bad.focus(); return; }
      var btn = $('[type=submit]', f); if (btn) btn.disabled = true;
      var isSms = radios.length && $('input[name=channel]:checked', f).value === 'sms';
      var req = isSms
        ? fetch(smsUrl(), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ channel: 'sms', phone: $('[name=phone]', f).value.trim() }) })
        : fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'X-Requested-With': 'XMLHttpRequest' }, credentials: 'same-origin' });
      req.then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (t) {
        if (!isSms && /class="[^"]*errors/.test(t)) return Promise.reject();
        f.reset();
        if (radios.length) radios[0].dispatchEvent(new Event('change', { bubbles: true }));
        if (ok) ok.hidden = false;
      }).catch(function () { if (err) err.hidden = false; }).then(function () { if (btn) btn.disabled = false; });
    });
  });
})();
