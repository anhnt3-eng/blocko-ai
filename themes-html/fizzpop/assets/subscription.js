/* fizzpop subscription page: flavor/frequency picker, live summary, sticky bar, member/guest, FAQ, favorites. HTML design review only. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var form = $('[data-subscription-form]');
  if (!form) return;
  var PRICE = 35.99, RATE = 0.15, SUB = Math.round(PRICE * (1 - RATE) * 100) / 100;
  var money = function (n) { return '$' + n.toFixed(2); };
  var base = function (p) { return p.replace(/^img\//, ''); };

  function nextDate(weeks, from) {
    var d = new Date(from || Date.now()); d.setDate(d.getDate() + weeks * 7);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }
  function setImg(img, src, w, h) { if (!img) return; img.src = src; img.width = w; img.height = h; }

  function update() {
    var f = $('input[name=flavor]:checked', form), q = $('input[name=frequency]:checked');
    if (!f || !q) return;
    var title = f.getAttribute('data-title'), img = f.getAttribute('data-img'), w = f.getAttribute('data-w'), h = f.getAttribute('data-h');
    var weeks = parseInt(q.value, 10), src = '../assets/' + img, pack = '12 cans, every ' + weeks + ' weeks';
    setImg($('[data-sub-hero-img]'), src, w, h); $('[data-sub-hero-img]').alt = title + ' can';
    setImg($('[data-sub-summary-img]'), src, w, h); setImg($('[data-sub-sticky-img]'), src, w, h);
    $('[data-sub-summary-name]').textContent = title;
    $('[data-sub-summary-frequency]').textContent = pack;
    $('[data-sub-next-date]').textContent = nextDate(5);
    $('[data-sub-sticky-name]').textContent = title;
    $('[data-sub-sticky-frequency]').textContent = 'Delivered every ' + weeks + ' weeks';
    $('[data-sub-price]').textContent = money(SUB);
    $('[data-sub-sticky-price]').textContent = money(SUB);
    [$('[data-sub-add]'), $('[data-sub-sticky-add]')].forEach(function (b) {
      b.setAttribute('data-add', f.value + '-sub-' + weeks + 'w');
      b.setAttribute('data-title', title + ' (subscription)');
      b.setAttribute('data-pack', pack);
      b.setAttribute('data-price', SUB.toFixed(2));
      b.setAttribute('data-img', src);
    });
  }
  form.addEventListener('change', update);
  $('.blko-sub-summary').addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  update();

  /* quick filter tabs: show only the flavors of one line (9g, 6g, MINIs, variety packs) */
  $$('[data-sub-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-sub-filter');
      $$('[data-sub-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('.blko-sub-flavor', form).forEach(function (l) {
        l.hidden = k !== 'all' && (' ' + l.getAttribute('data-line') + ' ').indexOf(' ' + k + ' ') < 0;
      });
    });
  });

  /* sticky add bar: visible once the picker is scrolled past (or not yet reached) */
  var bar = $('[data-sub-sticky]'), picker = $('#subscribe');
  function sticky() {
    var r = picker.getBoundingClientRect();
    bar.hidden = !(r.bottom < 0);
  }
  window.addEventListener('scroll', sticky, { passive: true }); window.addEventListener('resize', sticky); sticky();

  /* favorites: preselect the flavor and scroll to the picker */
  $$('[data-sub-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = $('input[name=flavor][value="' + b.getAttribute('data-sub-pick') + '"]', form);
      if (!r) return;
      r.checked = true; update();
      picker.scrollIntoView({ behavior: 'smooth', block: 'start' });
      r.focus({ preventScroll: true });
    });
  });

  /* member / guest: ?state=guest|none|not-subscribed shows the guest block */
  var st = new URLSearchParams(location.search).get('state') || '';
  var guest = st === 'guest' || st === 'none' || st === 'not-subscribed';
  $$('[data-blko-state]', $('#member-box')).forEach(function (el) {
    el.hidden = el.getAttribute('data-blko-state') !== (guest ? 'guest' : 'member');
  });
  var skip = $('[data-sub-skip]');
  if (skip) skip.addEventListener('click', function () {
    var el = $('[data-sub-member-date]'); el.textContent = nextDate(4, new Date('2026-12-18T12:00:00'));
    $('[data-sub-member-msg]').textContent = 'Skipped. Your next box now arrives ' + el.textContent + '.';
    skip.disabled = true;
  });

  /* FAQ accordion (page-local, independent of theme.js) */
  $$('[data-sub-faq] .blko-acc__btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true', p = document.getElementById(b.getAttribute('aria-controls'));
      b.setAttribute('aria-expanded', String(!open)); p.hidden = open;
    });
  });
})();
