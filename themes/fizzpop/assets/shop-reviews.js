/* fizzpop shop-reviews.js: Blocko reviews block. Reads /apps/blocko/reviews?product_id=ID.
   Response: { connected, summary: { average, count, histogram } } (top-level average/count also accepted), reviews: [{ author, rating, title, body, date, verified, photo_url }] }.
   data-shop-reviews="full" fills .blko-reviews (PDP), "proof" fills the home cards. Strings come from a <script data-blko-strings> inside each block root. */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var roots = Array.prototype.slice.call(document.querySelectorAll('[data-shop-reviews]'));
  if (!roots.length) return;
  var strOf = function (root) { var n = root && root.querySelector('script[data-blko-strings]'); try { return JSON.parse(n.textContent); } catch (x) { return {}; } };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var stars = function (n) { n = Math.round(n); return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); };
  var fmt = function (d) { try { return new Date(d).toLocaleDateString(document.documentElement.lang || 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return d || ''; } };
  var tpl = function (s, o) { return String(s || '').replace(/%(\w+)%/g, function (m, k) { return o[k] != null ? o[k] : m; }); };

  roots.forEach(function (root) {
    /* data-ssr: the block already holds server-rendered reviews (Judge.me metafields). No skeleton; full() calls the proxy once to update the header and keep the list for sort, rating filter, show all. */
    var isProof = root.getAttribute('data-shop-reviews') === 'proof';
    if (root.hasAttribute('data-ssr') && !isProof) { full(root, null); return; }
    /* proof: the band shows the whole shop's rating and count, so it asks without product_id; cards stay the server-rendered ones when present */
    var url = root.getAttribute('data-endpoint') + '?' + (isProof ? '' : 'product_id=' + encodeURIComponent(root.getAttribute('data-product-id')) + '&') + 'per_page=' + (root.getAttribute('data-per-page') || '50');
    /* loading state: skeleton cards in the PDP list until the proxy answers (it can take seconds) */
    var sk = isProof ? root.querySelector('[data-rv-list]') : root.querySelector('[data-blko-state="filled"] [data-rv-list]');
    var unSkel = function () { if (!sk || !sk.hasAttribute('aria-busy')) return; sk.removeAttribute('aria-busy'); Array.prototype.slice.call(sk.querySelectorAll('.blko-rv-skel')).forEach(function (n) { n.remove(); }); if (!sk.children.length) { if (isProof) root.hidden = true; else sk.hidden = true; } };
    if (sk && !sk.children.length && !root.hasAttribute('data-ssr')) { if (isProof) root.hidden = false; sk.hidden = false; sk.setAttribute('aria-busy', 'true'); for (var i = 0; i < 3; i++) sk.appendChild(el(isProof ? 'li' : 'div', isProof ? 'blko-proof__card blko-rv-skel' : 'blko-rv-skel')); }
    bfetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('reviews'); return r.json(); })
      .then(function (d) {
        unSkel();
        if (!d || d.connected === false) return;
        var sm = d.summary || {}; if (d.count == null) d.count = sm.count; if (d.average == null) d.average = sm.average;
        /* data coverage: tell the Blocko beacon which rating this block shows */
        var mk = root.querySelector('i[data-blko-block]'), avgN = Number(d.average), cntN = Number(d.count);
        if (mk && avgN > 0 && cntN > 0) mk.setAttribute('data-blko-data', JSON.stringify([{ k: 'reviews:' + (isProof ? 'shop' : root.getAttribute('data-product-id')), v: (Math.round(avgN * 10) / 10) + '/' + cntN }]));
        if (root.getAttribute('data-shop-reviews') === 'proof') proof(root, d); else full(root, d);
      }).catch(function () { if (!/shopifycdn\.com$/.test(location.hostname)) unSkel(); /* Canvas preview: proxy unreachable, keep skeletons so the layout reads right */ });
  });

  function proof(root, d) {
    var str = strOf(root);
    var list = root.querySelector('[data-rv-list]'), rows = (d.reviews || []).slice().sort(function (a, b) { return b.rating - a.rating || (a.date < b.date ? 1 : -1); }), max = parseInt(root.getAttribute('data-max'), 10) || 3;
    if (!d.count || !(Number(d.average) > 0)) return;
    root.querySelector('[data-rv-avg]').textContent = Number(d.average).toFixed(1);
    root.querySelector('[data-rv-stars]').textContent = stars(d.average);
    root.querySelector('[data-rv-count]').textContent = tpl(str.reviewCount, { N: d.count });
    root.querySelector('[data-rv-score]').hidden = false;
    if (root.hasAttribute('data-ssr') || !rows.length) { root.hidden = false; return; }
    list.textContent = '';
    rows.slice(0, max).forEach(function (r) {
      var li = el('li', 'blko-proof__card'), top = el('div', 'blko-proof__top'), st = el('p', 'blko-stars', stars(r.rating));
      st.setAttribute('role', 'img'); st.setAttribute('aria-label', tpl(str.reviewStars || '%N% / 5', { N: r.rating }));
      top.appendChild(st); top.appendChild(el('span', 'blko-proof__flavor', r.product_title || root.getAttribute('data-flavor') || ''));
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
    var ssr = !d, loaded = !ssr;
    if (!ssr) {
    if (!d.count) { filled.hidden = true; empty.hidden = false; return; }
    filled.hidden = false; empty.hidden = true;
    }
    var all = ssr ? [] : d.reviews || [], F = { rating: 0, sort: 'recent' }, showAll = false;
    var sum = filled.querySelector('.blko-reviews__sum'), list = filled.querySelector('[data-rv-list]'), cta = sum.querySelector('.blko-btn');
    var bars, so, info, clr, total = 0;
    /* buy box rating line (blocks/shop-product-main): the proxy aggregate replaces the Judge.me metafield first paint */
    var setBuyBox = function (avg, cnt) {
      var p = document.querySelector('[data-pdp-rating]'); if (!p || !(avg > 0) || !(cnt > 0)) return;
      var a = p.querySelector('a'), st = p.querySelector('.blko-stars');
      if (a) a.textContent = String(p.getAttribute('data-tpl') || '').replace('%R%', (Math.round(avg * 10) / 10).toFixed(1)).replace('%C%', cnt);
      if (st) st.textContent = stars(avg);
      p.hidden = false;
    };
    if (ssr) {
      bars = sum.querySelector('.blko-rbars'); so = filled.querySelector('.blko-rfilter select'); info = filled.querySelector('.blko-rfilter__info'); clr = filled.querySelector('.blko-rfilter__clear');
    } else {
    total = Number(d.count) || 0; setBuyBox(Number(d.average), total);
    filled.querySelector('[data-rv-avg]').textContent = Number(d.average).toFixed(1);
    filled.querySelector('[data-rv-stars]').textContent = stars(d.average);
    var hist = (d.summary && d.summary.histogram) || {};
    bars = el('ul', 'blko-rbars');
    [5, 4, 3, 2, 1].forEach(function (n) {
      var c = Number(hist[n] || 0), li = el('li'), b = el('button', 'blko-rbar'); b.type = 'button'; b.disabled = !c; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-n', n);
      b.setAttribute('aria-label', tpl(str.reviewBar || '%N% stars: %C%', { N: n, C: c }));
      b.appendChild(el('span', 'blko-rbar__n', n + ' ★'));
      var tr = el('span', 'blko-rbar__track'), fl = el('span', 'blko-rbar__fill'); fl.style.width = Math.round(c / d.count * 100) + '%'; tr.appendChild(fl); b.appendChild(tr);
      b.appendChild(el('span', 'blko-rbar__c', String(c)));
      li.appendChild(b); bars.appendChild(li);
    });
    sum.insertBefore(bars, cta || null);
    var bar = el('div', 'blko-rfilter'); so = el('select', 'blko-select'); info = el('p', 'blko-rfilter__info'); clr = el('button', 'blko-link blko-rfilter__clear', str.reviewClear || 'Clear');
    so.id = so.name = 'rv-sort'; so.setAttribute('aria-label', str.reviewSort || 'Sort'); info.setAttribute('aria-live', 'polite'); clr.type = 'button';
    [['recent', str.reviewRecent || 'Most recent'], ['high', str.reviewHigh || 'Highest'], ['low', str.reviewLow || 'Lowest']].forEach(function (o) { so.appendChild(new Option(o[1], o[0])); });
    bar.appendChild(so); bar.appendChild(info); bar.appendChild(clr);
    var wrap = el('div', 'blko-reviews__main'); list.parentNode.insertBefore(wrap, list); wrap.appendChild(bar); wrap.appendChild(list);
    }
    /* SSR: the full list is fetched from the proxy on the first interaction, then the list is replaced as in the client-only flow */
    var proxyP = null;
    /* data coverage: the proxy value is reported as soon as it answers, even when the list is empty (the beacon waits for this attribute, 8 s) */
    var report = function (x) {
      var sm = x.summary || {}, a = Number(x.average != null ? x.average : sm.average), c = Number(x.count != null ? x.count : sm.count), mk = root.querySelector('i[data-blko-block]');
      if (mk && a > 0 && c > 0) mk.setAttribute('data-blko-data', JSON.stringify([{ k: 'reviews:' + root.getAttribute('data-product-id'), v: (Math.round(a * 10) / 10) + '/' + c }]));
    };
    var fetchProxy = function () {
      if (!proxyP) proxyP = bfetch(root.getAttribute('data-endpoint') + '?product_id=' + encodeURIComponent(root.getAttribute('data-product-id')) + '&per_page=' + (root.getAttribute('data-per-page') || '50'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('reviews'); return r.json(); })
        .then(function (x) { if (x && x.connected !== false) report(x); if (!x || x.connected === false || !((x.reviews || []).length)) throw new Error('reviews'); return x; });
      return proxyP;
    };
    /* the server-rendered header (Judge.me metafield) is only the first paint: the proxy aggregate (own + Judge.me) replaces it */
    var applyHeader = function (x) {
      var sm = x.summary || {}, avg = Number(x.average != null ? x.average : sm.average), cnt = Number(x.count != null ? x.count : sm.count);
      if (!(avg > 0) || !(cnt > 0)) return;
      total = cnt; setBuyBox(avg, cnt);
      var shown = list.querySelectorAll('.blko-review').length;
      if (info && shown && !F.rating) info.textContent = tpl(str.reviewShowing || '%N% reviews', { N: shown, T: cnt });
      var a = sum.querySelector('[data-rv-avg]'), st = sum.querySelector('[data-rv-stars]'), ct = sum.querySelector('[data-rv-count]');
      if (a) a.textContent = avg.toFixed(1);
      if (st) st.textContent = stars(avg);
      if (ct && str.reviewCount) ct.textContent = tpl(str.reviewCount, { N: cnt });
      var h = sm.histogram || {};
      Array.prototype.forEach.call(bars ? bars.querySelectorAll('.blko-rbar') : [], function (b) {
        var n = +b.getAttribute('data-n'), c = Number(h[n] || 0), fl = b.querySelector('.blko-rbar__fill'), cc = b.querySelector('.blko-rbar__c');
        if (fl) fl.style.width = Math.round(c / cnt * 100) + '%';
        if (cc) cc.textContent = String(c);
        b.disabled = !c;
        b.setAttribute('aria-label', tpl(str.reviewBar || '%N% stars: %C%', { N: n, C: c }));
      });
      var mk = root.querySelector('i[data-blko-block]');
      if (mk) mk.setAttribute('data-blko-data', JSON.stringify([{ k: 'reviews:' + (isProof ? 'shop' : root.getAttribute('data-product-id')), v: (Math.round(avg * 10) / 10) + '/' + cnt }]));
    };
    if (ssr) fetchProxy().then(function (x) { applyHeader(x); all = x.reviews; loaded = true; }).catch(function () {});
    /* SSR: until the proxy answers, the first interaction waits for it, then the list is replaced as in the client-only flow */
    var go = function (fn, undo) {
      if (loaded) return fn();
      list.setAttribute('aria-busy', 'true');
      fetchProxy().then(function (x) { all = x.reviews; applyHeader(x); loaded = true; list.removeAttribute('aria-busy'); fn(); })
        .catch(function () { list.removeAttribute('aria-busy'); if (undo) undo(); });
    };
    Array.prototype.forEach.call(bars.querySelectorAll('.blko-rbar'), function (b) {
      var n = +b.getAttribute('data-n');
      b.addEventListener('click', function () { go(function () { F.rating = F.rating === n ? 0 : n; showAll = false; draw(); }); });
    });
    so.addEventListener('change', function () { go(function () { F.sort = so.value; draw(); }, function () { so.value = F.sort; }); });
    clr.addEventListener('click', function () { go(function () { F.rating = 0; showAll = false; draw(); }); });
    if (ssr) list.addEventListener('click', function (e) { var t = e.target.closest ? e.target.closest('[data-rv-all]') : null; if (t) go(function () { showAll = true; draw(); }); });
    function draw() {
      var rows = all.filter(function (r) { return !F.rating || Math.round(r.rating) === F.rating; });
      rows.sort(function (a, b) { var t = a.date < b.date ? 1 : -1; return F.sort === 'high' ? b.rating - a.rating || t : F.sort === 'low' ? a.rating - b.rating || t : t; });
      Array.prototype.forEach.call(bars.querySelectorAll('.blko-rbar'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-n') === F.rating)); });
      info.textContent = tpl(str.reviewShowing || '%N% reviews', { N: rows.length, T: Math.max(total, all.length) });
      clr.hidden = !F.rating; list.textContent = ''; list.hidden = false;
      rows.slice(0, showAll ? rows.length : 4).forEach(function (r) {
        var a = el('article', 'blko-review'), s = el('p', 'blko-stars', stars(r.rating));
        s.setAttribute('role', 'img'); s.setAttribute('aria-label', tpl(str.reviewStars || '%N% / 5', { N: r.rating }));
        a.appendChild(s); if (r.title) a.appendChild(el('h3', 'blko-review__title', r.title)); a.appendChild(el('p', null, r.body || ''));
        if (r.photo_url) { var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = r.photo_url; im.width = 240; im.height = 240; a.appendChild(im); }
        a.appendChild(el('p', 'blko-review__meta', [r.author, r.verified ? (str.reviewVerified || '') : '', fmt(r.date)].filter(Boolean).join(', ')));
        list.appendChild(a);
      });
      if (!showAll && rows.length > 4) {
        var b = el('button', 'blko-btn blko-btn--ghost', tpl(str.reviewAll || 'Show all %N%', { N: rows.length })); b.type = 'button';
        b.addEventListener('click', function () { showAll = true; draw(); }); list.appendChild(b);
      }
    }
    if (!ssr) draw();
  }
})();
