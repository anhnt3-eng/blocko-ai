/* fizzpop shop-apps.js: Blocko blocks outside the buy box. FAQ reads /apps/blocko/faq (array or {questions|faqs|items|faq}, fields question|q|title, answer|a|body).
   Rewards card reads redeem options from /apps/blocko/loyalty (same endpoint as the launcher). */
(function () {
  'use strict';
  Array.prototype.slice.call(document.querySelectorAll('[data-shop-faq]')).forEach(function (faq) {
    fetch(faq.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('faq'); return r.json(); })
      .then(function (d) {
        var rows = Array.isArray(d) ? d : (d && (d.questions || d.faqs || d.items || d.faq)) || [];
        var list = faq.querySelector('[data-faq-list]'), n = 0;
        rows.slice(0, 8).forEach(function (r, i) {
          var q = r.question || r.q || r.title || '', a = r.answer || r.a || r.body || '';
          if (!q || !a) return; n++;
          var item = document.createElement('div'), h = document.createElement('h3'), b = document.createElement('button'), p = document.createElement('div');
          item.className = 'blko-acc__item'; b.className = 'blko-acc__btn'; b.type = 'button'; b.id = 'bq' + i; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ba' + i); b.textContent = q;
          p.className = 'blko-acc__panel'; p.id = 'ba' + i; p.hidden = true; p.setAttribute('role', 'region'); p.setAttribute('aria-labelledby', b.id); p.textContent = String(a).replace(/<[^>]+>/g, '');
          b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', open ? 'false' : 'true'); p.hidden = open; });
          h.appendChild(b); item.appendChild(h); item.appendChild(p); list.appendChild(item);
        });
        if (n) faq.hidden = false;
      }).catch(function () {});
  });
})();
(function () {
  'use strict';
  Array.prototype.slice.call(document.querySelectorAll('[data-blko-app="loyalty-points"][data-endpoint]')).forEach(function (card) {
  var list = card.querySelector('[data-shop-rewards]');
  if (!list) return;
  fetch(card.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('loyalty'); return r.json(); })
    .then(function (d) {
      if (!d || d.connected === false) return;
      var rows = (d.program && d.program.redeem) || [];
      if (!rows.length) return;
      var label = card.getAttribute('data-pts-label') || '%COST%';
      rows.slice(0, 4).forEach(function (r) {
        var li = document.createElement('li'), a = document.createElement('strong'), b = document.createElement('span');
        a.textContent = label.replace('%COST%', Number(r.cost || 0).toLocaleString(document.documentElement.lang || 'en-US'));
        b.textContent = r.title || r.name || '';
        li.appendChild(a); li.appendChild(b); list.appendChild(li);
      });
      list.hidden = false;
    })
    .catch(function () {});
  });
})();
