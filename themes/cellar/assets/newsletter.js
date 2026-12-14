/* newsletter signup (footer, password page) and contact form: client checks, then the real Shopify form is submitted.
   After a successful post the page reloads with the done message from Liquid; the form hides. */
(function () {
  function emailOk(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }
  function t(el, key, fallback) { return el.getAttribute('data-msg-' + key) || fallback; }
  document.querySelectorAll('[data-blko-newsletter]').forEach(function (form) {
    var input = form.querySelector('input[type="email"]');
    var err = form.querySelector('[data-error]');
    var done = form.parentNode.querySelector('[data-done]');
    if (done && !done.hidden) { form.hidden = true; return; }
    form.addEventListener('submit', function (e) {
      var v = input.value.trim();
      if (!emailOk(v)) {
        e.preventDefault();
        err.textContent = v ? t(form, 'invalid', '') : t(form, 'required', '');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
      }
    });
    input.addEventListener('input', function () { err.textContent = ''; input.removeAttribute('aria-invalid'); });
  });
  document.querySelectorAll('[data-blko-contact]').forEach(function (form) {
    var email = form.querySelector('input[type="email"]');
    var body = form.querySelector('textarea');
    var done = form.parentNode.querySelector('[data-done]');
    if (done && !done.hidden) { form.hidden = true; done.focus(); return; }
    function fail(field, key, msg) {
      form.querySelector('[data-error="' + key + '"]').textContent = msg;
      field.setAttribute('aria-invalid', 'true');
    }
    function clear(field, key) {
      form.querySelector('[data-error="' + key + '"]').textContent = '';
      field.removeAttribute('aria-invalid');
    }
    form.addEventListener('submit', function (e) {
      var first = null;
      var v = email.value.trim();
      clear(email, 'email');
      clear(body, 'body');
      if (!emailOk(v)) {
        fail(email, 'email', v ? t(form, 'invalid', '') : t(form, 'required', ''));
        first = email;
      }
      if (!body.value.trim()) { fail(body, 'body', t(form, 'message', '')); first = first || body; }
      if (first) { e.preventDefault(); first.focus(); }
    });
    email.addEventListener('input', function () { clear(email, 'email'); });
    body.addEventListener('input', function () { clear(body, 'body'); });
  });
})();
