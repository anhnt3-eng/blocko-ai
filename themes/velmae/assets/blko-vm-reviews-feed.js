/* Velmae product reviews feed. Reads /apps/blocko/reviews?product_id=ID
   Response: { connected, reviews: [{ author, rating, title, body, date, verified, photo_url, shade, skin_type }] }.
   Builds the <blko-vm-reviews> markup from the block's template; blko-vm-product-reviews.js upgrades it.
   No answer or no reviews: the block stays hidden. */
(function () {
  'use strict';
  var root = document.querySelector('[data-vm-reviews-feed]');
  if (!root) return;
  var loading = root.querySelector('[data-vm-reviews-loading]');
  var tpl = root.querySelector('template[data-vm-reviews-tpl]');
  var str = {};
  try { str = JSON.parse(root.querySelector('[data-vm-reviews-strings]').textContent); } catch (e) {}
  var done = function () { if (loading) loading.remove(); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var fmt = function (v, o) { return String(v || '').replace(/\{\{\s*(\w+)\s*\}\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
  var fmtDate = function (d) { try { return new Date(d).toLocaleDateString(document.documentElement.lang || 'en', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return d || ''; } };
  var chips = function (group, label, values) {
    if (!values.length) return null;
    var wrap = el('div', 'blko-vm-reviews-chips');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', label);
    var lab = el('span', 'blko-vm-reviews-chips-label', label);
    lab.setAttribute('aria-hidden', 'true');
    wrap.appendChild(lab);
    values.forEach(function (v) {
      var b = el('button', 'blko-vm-reviews-chip', v);
      b.type = 'button';
      b.setAttribute('data-review-filter', group);
      b.setAttribute('data-value', v);
      b.setAttribute('aria-pressed', 'false');
      wrap.appendChild(b);
    });
    return wrap;
  };
  var thumb = 'M6.5 9 9.6 3.4a1.6 1.6 0 0 1 2.9 1.1L12 8h3.6a1.7 1.7 0 0 1 1.7 2l-1 5.2a2 2 0 0 1-2 1.6H6.5zM6.5 9H3.5v7.8h3';
  var url = root.getAttribute('data-endpoint') + '?product_id=' + encodeURIComponent(root.getAttribute('data-product-id')) + '&per_page=50';
  fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('reviews'); return r.json(); })
    .then(function (d) {
      var rows = (d && d.connected !== false && d.reviews) || [];
      if (!rows.length || !tpl) { done(); root.hidden = true; return; }
      var host = tpl.content.cloneNode(true);
      var list = host.querySelector('.blko-vm-pdp-review-list');
      var shades = [], skins = [];
      rows.forEach(function (r, i) {
        var n = i + 1, rating = Math.max(0, Math.min(5, Number(r.rating) || 0));
        var shade = r.shade || '', skin = r.skin_type || r.skin || '';
        if (shade && shades.indexOf(shade) < 0) shades.push(shade);
        if (skin && skins.indexOf(skin) < 0) skins.push(skin);
        var date = String(r.date || '').slice(0, 10);
        var li = el('li', 'blko-vm-pdp-review');
        li.setAttribute('data-review', n);
        li.setAttribute('data-rating', rating);
        li.setAttribute('data-date', date);
        li.setAttribute('data-shade', shade);
        li.setAttribute('data-skin', skin);
        var who = el('div', 'blko-vm-pdp-review-who');
        who.appendChild(el('p', 'blko-vm-pdp-review-name', r.author || ''));
        if (shade || skin) {
          var worn = el('div', 'blko-vm-reviews-worn'), dl = el('dl');
          if (root.dataset.thumb) {
            var th = el('img', 'blko-vm-reviews-thumb');
            th.src = root.dataset.thumb; th.alt = ''; th.width = 48; th.height = 60; th.loading = 'lazy';
            worn.appendChild(th);
          }
          [[str.reviewing, root.dataset.productTitle], [str.shade, shade], [str.skin, skin]].forEach(function (p) {
            if (!p[1]) return;
            var row = el('div'); row.appendChild(el('dt', null, p[0])); row.appendChild(el('dd', null, p[1])); dl.appendChild(row);
          });
          worn.appendChild(dl); who.appendChild(worn);
        }
        var body = el('div', 'blko-vm-pdp-review-body');
        var meta = el('p', 'blko-vm-pdp-review-meta');
        var stars = el('span', 'blko-vm-stars'); stars.style.setProperty('--vm-stars', (rating * 20) + '%'); stars.setAttribute('aria-hidden', 'true');
        meta.appendChild(stars);
        meta.appendChild(el('span', 'blko-vm-visually-hidden', fmt(str.rated, { stars: rating, max: 5 })));
        if (date) { var t = el('time', null, fmtDate(date)); t.setAttribute('datetime', date); meta.appendChild(t); }
        body.appendChild(meta);
        if (r.title) body.appendChild(el('h3', null, r.title));
        body.appendChild(el('p', 'blko-vm-reviews-text', r.body || ''));
        if (r.photo_url) {
          var ph = el('p', 'blko-vm-reviews-photos'), btn = el('button', 'blko-vm-reviews-photo'), img = el('img');
          btn.type = 'button'; btn.setAttribute('data-review-open', 'r' + n);
          btn.setAttribute('aria-label', fmt(str.openPhoto, { index: 1, name: r.author || '' }));
          img.src = r.photo_url; img.alt = ''; img.width = 120; img.height = 150; img.loading = 'lazy'; img.setAttribute('data-review-photo', 'r' + n);
          btn.appendChild(img); ph.appendChild(btn); body.appendChild(ph);
        }
        var help = el('p', 'blko-vm-reviews-helpful'), hb = el('button'), ns = 'http://www.w3.org/2000/svg';
        hb.type = 'button'; hb.setAttribute('data-review-helpful', ''); hb.setAttribute('data-count', '0'); hb.setAttribute('aria-pressed', 'false');
        var svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
        ['viewBox:0 0 20 20', 'width:16', 'height:16', 'fill:none', 'stroke:currentColor', 'stroke-width:1.4', 'aria-hidden:true', 'focusable:false'].forEach(function (a) { var kv = a.split(':'); svg.setAttribute(kv[0], kv[1]); });
        path.setAttribute('d', thumb); svg.appendChild(path);
        hb.appendChild(svg); hb.appendChild(document.createTextNode(root.getAttribute('data-helpful') || 'Helpful'));
        hb.appendChild(el('span')).setAttribute('data-helpful-count', '');
        help.appendChild(hb); body.appendChild(help);
        li.appendChild(who); li.appendChild(body); list.appendChild(li);
      });
      var f = host.querySelector('[data-vm-filters]');
      var cs = chips('shade', str.shade, shades), ck = chips('skin', str.skin, skins);
      if (cs) f.appendChild(cs);
      if (ck) f.appendChild(ck);
      if (!cs && !ck) f.remove();
      done();
      root.appendChild(host);
    })
    .catch(function () { done(); root.hidden = true; });
})();
