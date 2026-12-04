/* Content pages that read Blocko (/apps/blocko/*): reviews hub + write form, rewards sections, referral link, order lookup,
   gift pack picker, copy buttons. No mock data: every list is rendered from the endpoint named in data-endpoint.
   Response shapes are accepted loosely (see each function). Text comes from <script type="application/json" data-strings> inside each block. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (e) {}
  var num = function (n) { return Number(n || 0).toLocaleString(document.documentElement.lang || undefined); };
  var strs = function (root) { try { return JSON.parse($('[data-strings]', root).textContent); } catch (e) { return {}; } };
  var getJSON = function (url) { return fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }); };
  var stars = function (n) { n = Math.round(Number(n) || 0); return new Array(n + 1).join('★') + new Array(6 - n).join('☆'); };
  var check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg>';

  /* reviews: { average, count, reviews: [{ rating, title, body, author|name, date, product }] } (or a plain array of reviews) */
  var rev = $('[data-blko-app="reviews"]');
  if (rev) {
    var S = strs(rev);
    getJSON(rev.getAttribute('data-endpoint')).then(function (d) {
      var list = Array.isArray(d) ? d : (d && (d.reviews || d.items)) || [];
      if (!list.length) return;
      var count = (d && (d.count || d.total)) || list.length;
      var avg = (d && (d.average || d.rating)) || list.reduce(function (a, r) { return a + Number(r.rating || 0); }, 0) / list.length;
      $('[data-reviews-avg]', rev).textContent = (Math.round(avg * 10) / 10).toFixed(1);
      $('[data-reviews-stars]', rev).textContent = stars(avg);
      $('[data-reviews-count]', rev).textContent = num(count);
      var box = $('[data-reviews-list]', rev);
      list.forEach(function (r) {
        var a = el('article', 'blko-review');
        var p = el('p', 'blko-rating', stars(r.rating)); p.setAttribute('role', 'img'); p.setAttribute('aria-label', String(S.rated || '').replace('%N%', r.rating));
        a.appendChild(p);
        if (r.title) a.appendChild(el('h3', null, r.title));
        a.appendChild(el('p', null, r.body || r.text || ''));
        var f = el('footer', null, [r.author || r.name, r.product || r.product_title].filter(Boolean).join(' · '));
        a.appendChild(f); box.appendChild(a);
      });
      $('[data-blko-state="filled"]', rev).hidden = false; $('[data-blko-state="empty"]', rev).hidden = true;
    }).catch(function () {});
  }
  /* generic JSON form: <form data-blko-submit="reviews"> posts its fields as JSON to the section's endpoint */
  $$('form[data-blko-submit]').forEach(function (f) {
    var scope = f.parentNode, ok = $('[data-blko-ok]', scope), err = $('[data-blko-err]', scope), root = f.closest('[data-endpoint]') || $('[data-blko-app="reviews"]');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var good = true;
      $$('[required]', f).forEach(function (i) {
        var v = i.checkValidity() && String(i.value).trim() !== '', box = i.closest('.blko-field');
        if (box) { box.classList.toggle('has-error', !v); var m = $('.blko-field__err', box); if (m) m.hidden = v; }
        if (!v) good = false;
      });
      if (!good) return;
      var body = {}; new FormData(f).forEach(function (v, k) { body[k] = v; });
      var url = f.closest('section[data-endpoint]') ? f.closest('section[data-endpoint]').getAttribute('data-endpoint') : $('[data-blko-app="reviews"]').getAttribute('data-endpoint');
      ok.hidden = true; err.hidden = true;
      fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { if (!r.ok) throw 0; f.reset(); ok.hidden = false; }).catch(function () { err.hidden = false; });
    });
  });

  /* write-a-review modal: <dialog data-blko-modal> holds the form; a[href="#write"] opens it (href stays as no-JS fallback),
     also opened by #write or ?write=1 in the URL; ?product=<handle> preselects the flavor */
  var dlg = $('dialog[data-blko-modal]');
  if (dlg && typeof dlg.showModal === 'function') {
    var lastBtn = null, htmlEl = document.documentElement;
    var openModal = function (from) {
      if (dlg.open) return;
      lastBtn = from || null;
      var okEl = $('[data-blko-ok]', dlg), errEl = $('[data-blko-err]', dlg);
      if (okEl) okEl.hidden = true;
      if (errEl) errEl.hidden = true;
      var sel = $('select[name="product"]', dlg), h = new URLSearchParams(location.search).get('product');
      if (sel && h) { var o = $$('option', sel).filter(function (x) { return x.value === h; })[0]; if (o) sel.value = h; }
      htmlEl.classList.add('blko-modal-open');
      dlg.showModal();
      var first = $('select, input, textarea', dlg); if (first) first.focus();
    };
    dlg.addEventListener('close', function () {
      htmlEl.classList.remove('blko-modal-open');
      if (lastBtn && document.contains(lastBtn)) lastBtn.focus();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-blko-modal-close]')) dlg.close(); });
    $$('a[href="#write"]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); openModal(a); });
    });
    if (location.hash === '#write' || new URLSearchParams(location.search).get('write') === '1') openModal(null);
  }

  /* rewards: /apps/blocko/loyalty -> { program: { earn: [{title|name, label|points, description, icon}], tiers: [{name, threshold, perks: []}], redeem: [{title|name, cost, description}] }, customer: { points, tier } } */
  var loy = $$('[data-blko-app^="loyalty-"]').filter(function (n) { return n.getAttribute('data-endpoint'); });
  if (loy.length) {
    getJSON(loy[0].getAttribute('data-endpoint')).then(function (d) {
      if (!d) return;
      var program = d.program || d, cust = d.customer || {}, points = Number(cust.points || 0);
      var S2 = strs(loy[0]);
      loy.forEach(function (sec) {
        var kind = sec.getAttribute('data-blko-app').replace('loyalty-', ''), S = strs(sec);
        if (kind === 'earn') {
          var ul = $('[data-loyalty-earn-list]', sec); if (!ul) return;
          (program.earn || []).forEach(function (r) {
            var li = el('li'), ico = el('span', 'blko-rw-ico'), box = el('div');
            li.appendChild(ico);
            box.appendChild(el('p', 'blko-rw-earn__pts', r.label || (r.points != null ? r.points + ' ' + (S.pts || '') : '')));
            box.appendChild(el('h3', null, r.title || r.name || '')); if (r.description) box.appendChild(el('p', null, r.description));
            li.appendChild(box); ul.appendChild(li);
          });
          sec.hidden = !(program.earn || []).length;
        }
        if (kind === 'tiers') {
          var tl = $('[data-loyalty-tiers-list]', sec); if (!tl) return;
          (program.tiers || []).slice().sort(function (a, b) { return a.threshold - b.threshold; }).forEach(function (t) {
            var li = el('li', 'blko-rw-tier'); li.appendChild(el('h3', null, t.name));
            li.appendChild(el('p', 'blko-rw-tier__reach', t.threshold ? num(t.threshold) + ' ' + (S.pts || '') : (S.join || '')));
            if ((t.perks || []).length) { var u = el('ul'); t.perks.forEach(function (p) { var pl = el('li'); pl.innerHTML = check; pl.appendChild(document.createTextNode(p)); u.appendChild(pl); }); li.appendChild(u); }
            tl.appendChild(li);
          });
          sec.hidden = !(program.tiers || []).length;
        }
        if (kind === 'redeem') {
          var rl = $('[data-loyalty-redeem-list]', sec); if (!rl) return;
          (program.redeem || []).forEach(function (r) {
            var li = el('li'), p = el('p', 'blko-rw-coupon__pts'), st = el('strong', null, num(r.cost));
            p.appendChild(st); p.appendChild(document.createTextNode(' ' + (S.pts || '')));
            li.appendChild(p); li.appendChild(el('p', 'blko-rw-coupon__get', r.title || r.name || '')); if (r.description) li.appendChild(el('p', 'blko-rw-coupon__note', r.description));
            rl.appendChild(li);
          });
          sec.hidden = !(program.redeem || []).length;
        }
        if (kind === 'me') {
          var me = $('[data-loyalty-me]', sec); if (!me) return;
          $('[data-loyalty-me-points]', me).textContent = num(points);
          $('[data-loyalty-me-tier]', me).textContent = cust.tier || '';
          var tiers = (program.tiers || []).slice().sort(function (a, b) { return a.threshold - b.threshold; });
          var next = tiers.filter(function (t) { return t.threshold > points; })[0], bar = $('.blko-progress', me);
          if (next) {
            $('[data-loyalty-me-next]', me).textContent = String(S.next || '').replace('%N%', num(next.threshold - points)).replace('%TIER%', next.name);
            var pct = Math.min(100, Math.round(points / next.threshold * 100)); bar.setAttribute('aria-valuenow', pct); $('span', bar).style.width = pct + '%';
          } else bar.hidden = true;
          var rw = $('[data-loyalty-me-rewards]', me);
          (program.redeem || []).forEach(function (r) {
            var b = el('div', 'blko-loyalty__reward'); b.appendChild(el('strong', null, r.title || r.name || '')); b.appendChild(el('span', null, (S.cost || '').replace('%COST%', num(r.cost)))); rw.appendChild(b);
          });
          me.hidden = false;
        }
      });
    }).catch(function () {});
  }

  /* referral: /apps/blocko/referral -> { link|url, invited, ordered, earned } */
  var ref = $('[data-blko-app="referral"]');
  if (ref && $('[data-referral-member]', ref) && ref.getAttribute('data-endpoint')) {
    var RS = strs(ref);
    getJSON(ref.getAttribute('data-endpoint')).then(function (d) {
      var link = d && (d.link || d.url); if (!link) return;
      $('[data-referral-link]', ref).value = link; $('[data-referral-member]', ref).hidden = false;
      var stats = $('[data-referral-stats]', ref), rows = [[d.invited, RS.invited], [d.ordered, RS.ordered], [d.earned, RS.earned]].filter(function (r) { return r[0] != null; });
      rows.forEach(function (r) { var li = el('li'); li.appendChild(el('strong', null, r[0])); li.appendChild(el('span', null, r[1])); stats.appendChild(li); });
      stats.hidden = !rows.length;
    }).catch(function () {});
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = $(b.getAttribute('data-copy')), orig = b.textContent; if (!i) return;
      i.select();
      try { navigator.clipboard.writeText(i.value); } catch (x) { document.execCommand('copy'); }
      b.textContent = (strs(b.closest('section')).copied || orig);
      setTimeout(function () { b.textContent = orig; }, 2000);
    });
  });

  /* order lookup: no /apps/blocko/track route exists. content-track.liquid lists the signed-in customer's orders and links guests to the account page, so no JS runs here. */

  /* gift pack picker: the CTA follows the chosen pack */
  var gift = $('[data-gift-pick]');
  if (gift) {
    var cta = $('[data-gift-cta]'), name = $('[data-gift-name]');
    var upd = function () { var r = $('input[name=pack]:checked', gift); if (!r) return; cta.href = r.getAttribute('data-url'); if (name) name.textContent = r.getAttribute('data-title'); };
    gift.addEventListener('change', upd); upd();
  }
})();
