/* Box builder (Blocko block "bundle-builder"): pick N items from the product cards, add them to the cart as lines.
   The bundle discount is applied by the Blocko / AOV offer at checkout; /apps/blocko/bundles is only read to show the offer text. */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var bb = document.querySelector('[data-bb]');
  if (!bb) return;
  var $ = function (s, r) { return (r || bb).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || bb).querySelectorAll(s)); };
  var MAX = parseInt(bb.getAttribute('data-max'), 10) || 12;
  var S = {};
  try { S = JSON.parse($('[data-bb-strings]', document).textContent); } catch (e) {}
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (e) {}
  var fmt = function (tpl, n) { return String(tpl || '').replace('%N%', n); };
  var money = function (cents) { try { return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: cfg.currency || 'USD' }).format(cents / 100); } catch (e) { return String(cents / 100); } };
  var cards = $$('[data-bb-card]');
  var btn = $('[data-bb-add]'), count = $('[data-bb-count]'), bar = $('progress'), list = $('[data-bb-list]'), price = $('[data-bb-price]'), msg = $('[data-bb-msg]');
  var total = function () { return cards.reduce(function (a, c) { return a + (+c.getAttribute('data-qty')); }, 0); };
  function render() {
    var t = total(), sum = 0;
    list.textContent = '';
    cards.forEach(function (c) {
      var q = +c.getAttribute('data-qty');
      $('output', c).textContent = q;
      c.classList.toggle('has-qty', q > 0);
      $('[data-step="1"]', c).disabled = t >= MAX;
      $('[data-step="-1"]', c).disabled = q === 0;
      if (q) { var li = document.createElement('li'); li.textContent = q + ' x ' + c.getAttribute('data-title'); list.appendChild(li); sum += q * (+c.getAttribute('data-price')); }
    });
    count.textContent = (S.count || '').replace('%N%', t).replace('%MAX%', MAX);
    bar.value = t;
    price.textContent = sum ? money(sum) + ' ' + (S.per_box || '') : '';
    var left = MAX - t;
    msg.textContent = left === 0 ? S.full : (left === 1 ? S.more_one : fmt(S.more, left));
    btn.disabled = t !== MAX;
  }
  bb.addEventListener('click', function (e) {
    var s = e.target.closest('[data-bb-card] [data-step]');
    if (s) {
      var c = s.closest('[data-bb-card]'), d = +s.getAttribute('data-step'), q = +c.getAttribute('data-qty') + d;
      if (q >= 0 && total() + d <= MAX) c.setAttribute('data-qty', q);
      render();
    }
    if (e.target.closest('[data-bb-clear]')) { cards.forEach(function (c) { c.setAttribute('data-qty', 0); }); render(); }
    if (e.target.closest('[data-bb-surprise]') && cards.length) {
      while (total() < MAX) { var c2 = cards[Math.floor(Math.random() * cards.length)]; c2.setAttribute('data-qty', +c2.getAttribute('data-qty') + 1); }
      render();
    }
    if (e.target.closest('[data-bb-add]') && total() === MAX) {
      var lines = cards.filter(function (c) { return +c.getAttribute('data-qty') > 0; }).map(function (c) {
        return { id: +c.getAttribute('data-variant'), quantity: +c.getAttribute('data-qty'), properties: { _bundle: 'builder-' + MAX } };
      });
      if (window.BlkoCart && window.BlkoCart.add) {
        window.BlkoCart.add(lines);
        cards.forEach(function (c) { c.setAttribute('data-qty', 0); });
        render();
        msg.textContent = S.added;
      }
    }
  });
  render();
  var offer = $('[data-bb-offer]');
  bfetch(bb.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var list = d && (d.offers || d.bundles || (Array.isArray(d) ? d : [])) || [];
      var tiersOf = function (x) { return (x && (x.tiers || x.discountOptions)) || []; };
      var o = d && (d.offer || list.filter(function (x) { return x && x.type === 'bundle-builder' && tiersOf(x).length; })[0] || list.filter(function (x) { return x && x.type === 'bundle-builder'; })[0] || null);
      var text = o && (o.description || o.title || o.name);
      if (offer && text) { offer.textContent = text; offer.hidden = false; }
      /* data coverage: tell the Blocko beacon which tiers this box shows (only values from the proxy) */
      var tiers = o && (o.id || o.offerId) && tiersOf(o).length ? tiersOf(o).slice().sort(function (x, y) { return x.quantity - y.quantity; }) : [];
      if (tiers.length) {
        var v = tiers.map(function (t) { return t.quantity + ':' + t.discountValue + ((t.discountType || o.discountType) !== 'fixed' ? '%' : ''); }).join(',');
        Array.prototype.forEach.call(document.querySelectorAll('i[data-blko-block="build-a-box"]'), function (m) { m.setAttribute('data-blko-data', JSON.stringify([{ k: 'aov-offer:' + (o.id || o.offerId), v: v }])); });
      }
    }).catch(function () {});
})();
