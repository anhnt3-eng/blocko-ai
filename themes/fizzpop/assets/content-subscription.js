/* Subscription page: product + delivery plan picker built from real selling plans, line filter, favorites and sticky bar.
   Data: <script type="application/json" data-sub-data> printed by the block (handle, title, image, variant id, price, plans with computed price, in cents).
   Adds the variant with its selling_plan through BlkoCart. The discount comes from the selling plan, nothing is hardcoded. */
(function () {
  'use strict';
  var root = document.querySelector('[data-sub-picker]');
  if (!root) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var data = [];
  try { data = JSON.parse($('[data-sub-data]', root).textContent); } catch (e) {}
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (e) {}
  var money = function (cents) { try { return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: cfg.currency || 'USD' }).format(cents / 100); } catch (e) { return String(cents / 100); } };
  var form = $('[data-subscription-form]', root), plansBox = $('[data-sub-plans]', root), addBtn = $('[data-sub-add]', root);
  var current = null, planId = null;
  function setImg(img, p) { if (!img || !p.image || p.image.indexOf('http') !== 0) return; img.src = p.image; img.width = p.w; img.height = p.h; img.alt = p.title; img.hidden = false; }
  function plansFor(p) {
    plansBox.textContent = '';
    p.plans.forEach(function (pl, i) {
      var label = document.createElement('label'), input = document.createElement('input'), b = document.createElement('b');
      label.className = 'blko-sub-freqcard';
      input.type = 'radio'; input.name = 'frequency'; input.value = pl.id; input.checked = i === 0;
      /* "Deliver every 2 weeks, 15% off" -> "2 weeks" (HTML card label); full name stays in the summary */
      var m = /(\d+)\s*(day|week|month|year)s?/i.exec(pl.name || ''); b.textContent = m ? m[1] + ' ' + m[2].toLowerCase() + (m[1] === '1' ? '' : 's') : pl.name;
      if (m) label.title = pl.name;
      label.appendChild(input); label.appendChild(b); plansBox.appendChild(label);
    });
    planId = p.plans.length ? p.plans[0].id : null;
  }
  function update() {
    if (!current) return;
    var pl = current.plans.filter(function (x) { return String(x.id) === String(planId); })[0] || current.plans[0];
    setImg($('[data-sub-hero-img]'), current); setImg($('[data-sub-summary-img]', root), current); setImg($('[data-sub-sticky-img]'), current);
    $('[data-sub-summary-name]', root).textContent = current.title;
    $('[data-sub-summary-frequency]', root).textContent = pl ? pl.name : '';
    $('[data-sub-price]', root).textContent = pl ? money(pl.price) : money(current.price);
    var cmp = $('[data-sub-compare]', root), save = $('[data-sub-save]', root);
    if (pl && pl.price < current.price) {
      cmp.textContent = money(current.price); cmp.hidden = false;
      save.textContent = Math.round((1 - pl.price / current.price) * 100) + '%'; save.hidden = false;
    } else { cmp.hidden = true; save.hidden = true; }
    addBtn.disabled = !pl;
    var sn = $('[data-sub-sticky-name]'); if (sn) {
      sn.textContent = current.title;
      $('[data-sub-sticky-frequency]').textContent = pl ? pl.name : '';
      $('[data-sub-sticky-price]').textContent = pl ? money(pl.price) : money(current.price);
      $('[data-sub-sticky-add]').disabled = !pl;
    }
  }
  function pick(handle) {
    current = data.filter(function (p) { return p.handle === handle; })[0] || data[0];
    if (!current) return;
    plansFor(current); update();
  }
  if (form) form.addEventListener('change', function (e) { if (e.target.name === 'flavor') pick(e.target.value); });
  plansBox.addEventListener('change', function (e) { if (e.target.name === 'frequency') { planId = e.target.value; update(); } });
  var add = function () {
    if (!current || !planId || !window.BlkoCart) return;
    window.BlkoCart.add([{ id: current.variant, quantity: 1, selling_plan: planId }]);
  };
  addBtn.addEventListener('click', add);
  var stickyAdd = $('[data-sub-sticky-add]'); if (stickyAdd) stickyAdd.addEventListener('click', add);

  /* quick filter tabs: show only the flavors of one line (9g, 6g, MINIs, variety packs) */
  $$('[data-sub-filter]', root).forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-sub-filter');
      $$('[data-sub-filter]', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('.blko-sub-flavor', form).forEach(function (l) {
        l.hidden = k !== 'all' && (' ' + l.getAttribute('data-line') + ' ').indexOf(' ' + k + ' ') < 0;
      });
    });
  });

  /* sticky add bar: visible once the picker is scrolled past */
  var bar = $('[data-sub-sticky]');
  if (bar) {
    var sticky = function () { bar.hidden = !(root.getBoundingClientRect().bottom < 0); };
    window.addEventListener('scroll', sticky, { passive: true }); window.addEventListener('resize', sticky); sticky();
  }

  /* favorites: preselect the flavor and scroll to the picker */
  $$('[data-sub-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = $('input[name=flavor][value="' + b.getAttribute('data-sub-pick') + '"]', form);
      if (!r) return;
      r.checked = true; pick(r.value);
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      r.focus({ preventScroll: true });
    });
  });
  var first = $('input[name=flavor]:checked', root) || $('input[name=flavor]', root);
  if (first) { first.checked = true; pick(first.value); }
})();
