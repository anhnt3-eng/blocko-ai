/* reviews: sort, write-a-review dialog with field errors and a success state. */
(function () {
  var root = document.querySelector('[data-blko-app="reviews"][data-blko-block="reviews"]');
  if (!root) return;
  var list = root.querySelector('[data-review-list]');
  var sort = root.querySelector('[data-review-sort]');
  if (sort) sort.addEventListener('change', function () {
    var items = Array.prototype.slice.call(list.children);
    var key = sort.value;
    items.sort(function (a, b) {
      if (key === 'highest') return b.getAttribute('data-rating') - a.getAttribute('data-rating');
      if (key === 'lowest') return a.getAttribute('data-rating') - b.getAttribute('data-rating');
      return new Date(b.getAttribute('data-date')) - new Date(a.getAttribute('data-date'));
    });
    items.forEach(function (i) { list.appendChild(i); });
  });
  var dlg = document.getElementById('review-dialog');
  if (!dlg) return;
  var form = dlg.querySelector('form');
  var done = dlg.querySelector('[data-review-done]');
  function setErr(field, msg) {
    var el = form.querySelector('[data-err="' + field + '"]');
    if (el) el.textContent = msg || '';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    var rating = form.querySelector('input[name="rating"]:checked');
    setErr('rating', rating ? '' : 'Choose a rating.');
    if (!rating) bad = form.querySelector('input[name="rating"]');
    ['name', 'email', 'body'].forEach(function (n) {
      var f = form.elements[n];
      var v = f.value.trim();
      var msg = '';
      if (!v) msg = n === 'email' ? 'Enter your email address.' : n === 'name' ? 'Enter your name.' : 'Write a few words.';
      else if (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'Enter an email address like name@domain.com.';
      setErr(n, msg);
      f.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !bad) bad = f;
    });
    if (bad) { bad.focus(); return; }
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });
  dlg.addEventListener('close', function () {
    form.reset();
    form.hidden = false;
    done.hidden = true;
    form.querySelectorAll('[data-err]').forEach(function (el) { el.textContent = ''; });
  });
})();
