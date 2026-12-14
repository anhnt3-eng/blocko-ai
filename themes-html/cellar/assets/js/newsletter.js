/* newsletter signup (footer, password page): one error per problem, success replaces the form. */
(function () {
  document.querySelectorAll('[data-blko-newsletter]').forEach(function (form) {
    var input = form.querySelector('input[type="email"]');
    var err = form.querySelector('[data-error]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
        err.textContent = v ? 'Enter an email address like name@domain.com.' : 'Enter your email address.';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      form.hidden = true;
      var done = form.parentNode.querySelector('[data-done]');
      done.hidden = false;
      done.focus();
    });
    input.addEventListener('input', function () { err.textContent = ''; input.removeAttribute('aria-invalid'); });
  });
})();

/* contact form: Email and Message required, one error per field, success replaces the form. */
(function () {
  document.querySelectorAll('[data-blko-contact]').forEach(function (form) {
    var email = form.querySelector('input[type="email"]');
    var body = form.querySelector('textarea');
    function fail(field, msg) {
      form.querySelector('[data-error="' + field.name.replace(/^contact\[|\]$/g, '') + '"]').textContent = msg;
      field.setAttribute('aria-invalid', 'true');
    }
    function clear(field) {
      form.querySelector('[data-error="' + field.name.replace(/^contact\[|\]$/g, '') + '"]').textContent = '';
      field.removeAttribute('aria-invalid');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      var v = email.value.trim();
      clear(email); clear(body);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
        fail(email, v ? 'Enter an email address like name@domain.com.' : 'Enter your email address.');
        first = email;
      }
      if (!body.value.trim()) { fail(body, 'Enter a message.'); first = first || body; }
      if (first) { first.focus(); return; }
      form.hidden = true;
      var done = form.parentNode.querySelector('[data-done]');
      done.hidden = false;
      done.focus();
    });
    email.addEventListener('input', function () { clear(email); });
    body.addEventListener('input', function () { clear(body); });
  });
})();
