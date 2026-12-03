
/* ===== commerce-programs pages: bundle builder, subscription picker, store locator, track order, copy link, signup tabs ===== */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (v) { return '$' + v.toFixed(2); };

  /* bundle builder: pick 12 cans */
  var bb = $('[data-bb]');
  if (bb) {
    var MAX = 12, PRICE = 35.99, SUB = 0.85;
    var cards = $$('[data-bb-card]', bb);
    var btn = $('[data-bb-add]', bb), count = $('[data-bb-count]', bb), bar = $('progress', bb);
    var list = $('[data-bb-list]', bb), price = $('[data-bb-price]', bb), msg = $('[data-bb-msg]', bb), sub = $('[data-bb-sub]', bb);
    var total = function () { return cards.reduce(function (a, c) { return a + (+c.getAttribute('data-qty')); }, 0); };
    var render = function () {
      var t = total(), mix = [], key = [];
      cards.forEach(function (c) {
        var q = +c.getAttribute('data-qty');
        $('output', c).textContent = q;
        c.classList.toggle('has-qty', q > 0);
        $('[data-step="1"]', c).disabled = t >= MAX;
        $('[data-step="-1"]', c).disabled = q === 0;
        if (q) { mix.push(q + ' x ' + c.getAttribute('data-title')); key.push(c.getAttribute('data-slug') + q); }
      });
      count.textContent = t + ' of ' + MAX;
      bar.value = t;
      list.innerHTML = mix.map(function (m) { return '<li>' + m + '</li>'; }).join('');
      var p = sub.checked ? PRICE * SUB : PRICE;
      price.innerHTML = money(p) + ' <small>' + (sub.checked ? 'per box, subscribed' : 'per box') + '</small>';
      var ready = t === MAX;
      btn.disabled = !ready;
      msg.textContent = ready ? 'Box is full. Ready to ship.' : (MAX - t) + ' more can' + (MAX - t === 1 ? '' : 's') + ' to fill your box.';
      btn.setAttribute('data-add', 'box-' + key.join('-') + (sub.checked ? '-sub' : ''));
      btn.setAttribute('data-title', 'Build-your-own box' + (sub.checked ? ' (subscribe)' : ''));
      btn.setAttribute('data-pack', mix.join(', '));
      btn.setAttribute('data-price', p.toFixed(2));
    };
    bb.addEventListener('click', function (e) {
      var s = e.target.closest('[data-bb-card] [data-step]');
      if (s) {
        var c = s.closest('[data-bb-card]'), q = +c.getAttribute('data-qty') + (+s.getAttribute('data-step'));
        if (q >= 0 && total() + (+s.getAttribute('data-step')) <= MAX) c.setAttribute('data-qty', q);
        render();
      }
      if (e.target.closest('[data-bb-clear]')) { cards.forEach(function (c) { c.setAttribute('data-qty', 0); }); render(); }
      if (e.target.closest('[data-bb-surprise]')) {
        while (total() < MAX) { var c = cards[Math.floor(Math.random() * cards.length)]; c.setAttribute('data-qty', +c.getAttribute('data-qty') + 1); }
        render();
      }
    });
    sub.addEventListener('change', render);
    render();
  }

  /* subscription flavor picker */
  var sp = $('[data-sub-pick]');
  if (sp) {
    var go = $('[data-sub-go]'), pr = $('[data-sub-price]');
    var upd = function () {
      var f = $('input[name=flavor]:checked', sp), q = $('input[name=freq]:checked', sp);
      go.href = 'product.html?h=' + f.value + '&sub=' + q.value;
      pr.textContent = f.getAttribute('data-sub');
    };
    sp.addEventListener('change', upd);
    upd();
  }

  /* track order: demo states from the order-number format */
  var tr = $('[data-track-form]');
  if (tr) {
    var steps = $$('[data-track-steps] li');
    tr.addEventListener('submit', function (e) {
      e.preventDefault();
      var o = $('[name=order]', tr), em = $('[name=email]', tr);
      var okO = /^#?\d{4,}$/.test(o.value.trim()), okE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim());
      o.closest('.blko-field').classList.toggle('has-error', !okO);
      $('.blko-field__err', o.closest('.blko-field')).hidden = okO;
      em.closest('.blko-field').classList.toggle('has-error', !okE);
      $('.blko-field__err', em.closest('.blko-field')).hidden = okE;
      var res = $('[data-track-result]');
      res.hidden = !(okO && okE);
      if (okO && okE) {
        steps.forEach(function (s, i) { s.classList.toggle('is-done', i < 1); if (i === 1) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
      }
    });
  }

  /* copy referral link */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = $(b.getAttribute('data-copy'));
      i.select();
      try { navigator.clipboard.writeText(i.value); } catch (x) { document.execCommand('copy'); }
      b.textContent = 'Copied';
      setTimeout(function () { b.textContent = 'Copy link'; }, 2000);
    });
  });

  /* signup: email / SMS switch + loading state */
  $$('[data-signup]').forEach(function (root) {
    var radios = $$('input[name=channel]', root), sms = $('[data-sms-only]', root), em = $('[data-email-only]', root), pts = $('[data-signup-pts]', root);
    var upd = function () {
      var isSms = $('input[name=channel]:checked', root).value === 'sms';
      sms.hidden = !isSms; em.hidden = isSms;
      $$('input', sms).forEach(function (i) { i.required = isSms; });
      $$('input', em).forEach(function (i) { i.required = !isSms; });
      if (pts) pts.textContent = isSms ? '300 reward points' : '150 reward points';
    };
    radios.forEach(function (r) { r.addEventListener('change', upd); });
    upd();
  });
})();
