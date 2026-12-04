/* fizzpop shop-reviews.js: Blocko reviews block. Reads /apps/blocko/reviews?product_id=ID.
   Response: { connected, summary: { average, count, histogram } } (top-level average/count also accepted), reviews: [{ author, rating, title, body, date, verified, photo_url }] }.
   data-shop-reviews="full" fills .blko-reviews (PDP), "proof" fills the home cards. Strings come from a <script data-blko-strings> inside each block root. */
(function () {
  'use strict';
  var roots = Array.prototype.slice.call(document.querySelectorAll('[data-shop-reviews]'));
  if (!roots.length) return;
  var strOf = function (root) { var n = root && root.querySelector('script[data-blko-strings]'); try { return JSON.parse(n.textContent); } catch (x) { return {}; } };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var stars = function (n) { n = Math.round(n); return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); };
  var fmt = function (d) { try { return new Date(d).toLocaleDateString(document.documentElement.lang || 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return d || ''; } };
  var tpl = function (s, o) { return String(s || '').replace(/%(\w+)%/g, function (m, k) { return o[k] != null ? o[k] : m; }); };

  roots.forEach(function (root) {
    var url = root.getAttribute('data-endpoint') + '?product_id=' + encodeURIComponent(root.getAttribute('data-product-id')) + '&per_page=' + (root.getAttribute('data-per-page') || '50');
    /* loading state: skeleton cards in the PDP list until the proxy answers (it can take seconds) */
    var isProof = root.getAttribute('data-shop-reviews') === 'proof';
    var sk = isProof ? root.querySelector('[data-rv-list]') : root.querySelector('[data-blko-state="filled"] [data-rv-list]');
    var unSkel = function () { if (!sk || !sk.hasAttribute('aria-busy')) return; sk.removeAttribute('aria-busy'); Array.prototype.slice.call(sk.querySelectorAll('.blko-rv-skel')).forEach(function (n) { n.remove(); }); if (!sk.children.length) { if (isProof) root.hidden = true; else sk.hidden = true; } };
    if (sk && !sk.children.length) { if (isProof) root.hidden = false; sk.hidden = false; sk.setAttribute('aria-busy', 'true'); for (var i = 0; i < 3; i++) sk.appendChild(el(isProof ? 'li' : 'div', isProof ? 'blko-proof__card blko-rv-skel' : 'blko-rv-skel')); }
    fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('reviews'); return r.json(); })
      .then(function (d) {
        unSkel();
        if (!d || d.connected === false) return;
        var sm = d.summary || {}; if (d.count == null) d.count = sm.count; if (d.average == null) d.average = sm.average;
        if (root.getAttribute('data-shop-reviews') === 'proof') proof(root, d); else full(root, d);
      }).catch(function () { if (!/shopifycdn\.com$/.test(location.hostname)) unSkel(); /* Canvas preview: proxy unreachable, keep skeletons so the layout reads right */ });
  });

  function proof(root, d) {
    var str = strOf(root);
    var list = root.querySelector('[data-rv-list]'), rows = (d.reviews || []).slice().sort(function (a, b) { return b.rating - a.rating || (a.date < b.date ? 1 : -1); }), max = parseInt(root.getAttribute('data-max'), 10) || 3;
    if (!d.count || !rows.length) return;
    root.querySelector('[data-rv-avg]').textContent = Number(d.average).toFixed(1);
    root.querySelector('[data-rv-stars]').textContent = stars(d.average);
    list.textContent = '';
    rows.slice(0, max).forEach(function (r) {
      var li = el('li', 'blko-proof__card'), top = el('div', 'blko-proof__top'), st = el('p', 'blko-stars', stars(r.rating));
      st.setAttribute('role', 'img'); st.setAttribute('aria-label', tpl(str.reviewStars || '%N% / 5', { N: r.rating }));
      top.appendChild(st); top.appendChild(el('span', 'blko-proof__flavor', root.getAttribute('data-flavor') || ''));
      li.appendChild(top);
      if (r.title) li.appendChild(el('h3', null, r.title));
      li.appendChild(el('p', 'blko-proof__body', r.body || ''));
      var by = el('div', 'blko-proof__by'), av = el('span', 'blko-proof__av', (r.author || '?').charAt(0).toUpperCase()), who = el('span');
      av.setAttribute('aria-hidden', 'true'); who.appendChild(el('strong', null, r.author || ''));
      if (r.verified) who.appendChild(el('small', null, root.getAttribute('data-verified') || ''));
      by.appendChild(av); by.appendChild(who); li.appendChild(by); list.appendChild(li);
    });
    root.hidden = false;
  }

  function full(root, d) {
    var str = strOf(root);
    var filled = root.querySelector('[data-blko-state="filled"]'), empty = root.querySelector('[data-blko-state="empty"]');
    if (!d.count) { filled.hidden = true; empty.hidden = false; return; }
    filled.hidden = false; empty.hidden = true;
    var all = d.reviews || [], F = { rating: 0, sort: 'recent' }, showAll = false;
    var sum = filled.querySelector('.blko-reviews__sum'), list = filled.querySelector('[data-rv-list]'), cta = sum.querySelector('.blko-btn');
    filled.querySelector('[data-rv-avg]').textContent = Number(d.average).toFixed(1);
    filled.querySelector('[data-rv-stars]').textContent = stars(d.average);
    var hist = (d.summary && d.summary.histogram) || {};
    var bars = el('ul', 'blko-rbars');
    [5, 4, 3, 2, 1].forEach(function (n) {
      var c = Number(hist[n] || 0), li = el('li'), b = el('button', 'blko-rbar'); b.type = 'button'; b.disabled = !c; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-n', n);
      b.setAttribute('aria-label', tpl(str.reviewBar || '%N% stars: %C%', { N: n, C: c }));
      b.appendChild(el('span', 'blko-rbar__n', n + ' ★'));
      var tr = el('span', 'blko-rbar__track'), fl = el('span', 'blko-rbar__fill'); fl.style.width = Math.round(c / d.count * 100) + '%'; tr.appendChild(fl); b.appendChild(tr);
      b.appendChild(el('span', 'blko-rbar__c', String(c)));
      b.addEventListener('click', function () { F.rating = F.rating === n ? 0 : n; showAll = false; draw(); });
      li.appendChild(b); bars.appendChild(li);
    });
    sum.insertBefore(bars, cta || null);
    var bar = el('div', 'blko-rfilter'), so = el('select', 'blko-select'), info = el('p', 'blko-rfilter__info'), clr = el('button', 'blko-link blko-rfilter__clear', str.reviewClear || 'Clear');
    so.setAttribute('aria-label', str.reviewSort || 'Sort'); info.setAttribute('aria-live', 'polite'); clr.type = 'button';
    [['recent', str.reviewRecent || 'Most recent'], ['high', str.reviewHigh || 'Highest'], ['low', str.reviewLow || 'Lowest']].forEach(function (o) { so.appendChild(new Option(o[1], o[0])); });
    so.addEventListener('change', function () { F.sort = so.value; draw(); });
    clr.addEventListener('click', function () { F.rating = 0; showAll = false; draw(); });
    bar.appendChild(so); bar.appendChild(info); bar.appendChild(clr);
    var wrap = el('div', 'blko-reviews__main'); list.parentNode.insertBefore(wrap, list); wrap.appendChild(bar); wrap.appendChild(list);
    function draw() {
      var rows = all.filter(function (r) { return !F.rating || Math.round(r.rating) === F.rating; });
      rows.sort(function (a, b) { var t = a.date < b.date ? 1 : -1; return F.sort === 'high' ? b.rating - a.rating || t : F.sort === 'low' ? a.rating - b.rating || t : t; });
      Array.prototype.forEach.call(bars.querySelectorAll('.blko-rbar'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-n') === F.rating)); });
      info.textContent = tpl(str.reviewShowing || '%N% reviews', { N: rows.length, T: all.length });
      clr.hidden = !F.rating; list.textContent = ''; list.hidden = false;
      rows.slice(0, showAll ? rows.length : 4).forEach(function (r) {
        var a = el('article', 'blko-review'), s = el('p', 'blko-stars', stars(r.rating));
        s.setAttribute('role', 'img'); s.setAttribute('aria-label', tpl(str.reviewStars || '%N% / 5', { N: r.rating }));
        a.appendChild(s); if (r.title) a.appendChild(el('h3', 'blko-review__title', r.title)); a.appendChild(el('p', null, r.body || ''));
        if (r.photo_url) { var im = el('img'); im.src = r.photo_url; im.alt = ''; im.loading = 'lazy'; im.width = 240; im.height = 240; a.appendChild(im); }
        a.appendChild(el('p', 'blko-review__meta', [r.author, r.verified ? (str.reviewVerified || '') : '', fmt(r.date)].filter(Boolean).join(' · ')));
        list.appendChild(a);
      });
      if (!showAll && rows.length > 4) {
        var b = el('button', 'blko-btn blko-btn--ghost', tpl(str.reviewAll || 'Show all %N%', { N: rows.length })); b.type = 'button';
        b.addEventListener('click', function () { showAll = true; draw(); }); list.appendChild(b);
      }
    }
    draw();
  }
})();
