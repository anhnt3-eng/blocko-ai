/* fizzpop shop-apps.js: Blocko blocks outside the buy box. FAQ reads /apps/blocko/faq (array or {questions|faqs|items|faq}, fields question|q|title, answer|a|body).
   Rewards card reads redeem options from /apps/blocko/loyalty (same endpoint as the launcher). */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  /* PDP FAQ: Chatty questions from /apps/blocko/faq replace the metaobject fallback. The proxy has no product filter, so questions that name this product
     (question or category contains its title) come first, then the general ones. */
  Array.prototype.slice.call(document.querySelectorAll('[data-shop-faq]')).forEach(function (faq, n0) {
    var fallback = function () { var l = faq.querySelector('[data-faq-list]'); if (l && l.children.length) faq.hidden = false; };
    bfetch(faq.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('faq'); return r.json(); })
      .then(function (d) {
        var rows = (Array.isArray(d) ? d : (d && d.connected !== false && (d.questions || d.faqs || d.items || d.faq)) || []).map(function (r) {
          return { q: String(r.question || r.q || r.title || ''), a: String(r.answer || r.a || r.body || '').replace(/<[^>]+>/g, ''), c: String(r.category || r.cat || '') };
        }).filter(function (r) { return r.q && r.a; });
        if (!rows.length) { fallback(); return; }
        var title = String(faq.getAttribute('data-product-title') || '').toLowerCase(), max = parseInt(faq.getAttribute('data-max'), 10) || 8;
        var own = function (r) { return !!title && ((r.q + ' ' + r.c).toLowerCase().indexOf(title) >= 0); };
        rows = rows.filter(own).concat(rows.filter(function (r) { return !own(r); })).slice(0, max);
        var list = faq.querySelector('[data-faq-list]'); list.textContent = '';
        rows.forEach(function (r, i) {
          var id = 'pf' + n0 + '-' + i, item = document.createElement('div'), h = document.createElement('h3'), b = document.createElement('button'), p = document.createElement('div');
          item.className = 'blko-acc__item'; b.className = 'blko-acc__btn'; b.type = 'button'; b.id = 'bq' + id; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ba' + id); b.textContent = r.q;
          p.className = 'blko-acc__panel'; p.id = 'ba' + id; p.hidden = true; p.setAttribute('role', 'region'); p.setAttribute('aria-labelledby', b.id); p.textContent = r.a;
          b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', open ? 'false' : 'true'); p.hidden = open; });
          h.appendChild(b); item.appendChild(h); item.appendChild(p); list.appendChild(item);
        });
        var ld = faq.querySelector('script[data-faq-ld]');
        if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.setAttribute('data-faq-ld', ''); faq.appendChild(ld); }
        ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: rows.map(function (r) { return { '@type': 'Question', name: r.q, acceptedAnswer: { '@type': 'Answer', text: r.a } }; }) });
        faq.hidden = false;
      }).catch(function () { fallback(); });
  });
})();
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  Array.prototype.slice.call(document.querySelectorAll('[data-blko-app="loyalty-points"][data-endpoint]')).forEach(function (card) {
  var list = card.querySelector('[data-shop-rewards]');
  if (!list) return;
  bfetch(card.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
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
