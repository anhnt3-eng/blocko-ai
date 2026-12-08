/* fizzpop wishlist (Blocko block "wishlist"). Handles live in localStorage ("blko-wishlist"); when the shopper is signed in they are
   also synced with /apps/blocko/wishlist (GET list, POST {items}). Failures are silent: localStorage stays the source of truth.
   The wishlist page (<section data-blko-wishlist-page>) renders cards from /products/<handle>.js, so it shows real products. */
(function () {
  'use strict';
  var key = 'blko-wishlist', data = [];
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (x) {}
  var str = cfg.strings || {};
  var proxy = (cfg.root || '/') + 'apps/blocko/wishlist', SYNC = false; /* Blocko has no wishlist data route: localStorage only */
  var money = function (cents) { try { return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: cfg.currency || 'USD' }).format(cents / 100); } catch (x) { return cents / 100; } };
  function load() { try { var v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  var timer;
  function push() { if (!SYNC || !cfg.loggedIn) return; clearTimeout(timer); timer = setTimeout(function () { fetch(proxy, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: data }) }).catch(function () {}); }, 600); }
  function save(v, silent) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} data = v; update(); renderPage(); if (!silent) push(); }
  function update() {
    document.querySelectorAll('[data-wishlist-count]').forEach(function (el) { el.textContent = data.length; el.hidden = !data.length; });
    document.querySelectorAll('[data-wishlist]').forEach(function (b) {
      var h = b.getAttribute('data-wishlist'), on = data.indexOf(h) > -1, t = b.getAttribute('data-title') || h;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', (on ? str.wishlistRemove : str.wishlistSave || '').replace('%TITLE%', t));
    });
  }
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  function card(p) {
    var art = el('article', 'blko-pcard'), media = el('a', 'blko-pcard__media'); media.href = p.url; media.tabIndex = -1; media.setAttribute('aria-hidden', 'true');
    var src = p.featured_image; if (src) { var img = el('img'); img.alt = p.title; img.width = 560; img.height = 736; img.loading = 'lazy'; img.src = src.indexOf('//') === 0 ? 'https:' + src : src; media.appendChild(img); }
    var body = el('div', 'blko-pcard__body'), h = el('h2', 'blko-pcard__title'), a = el('a', null, p.title); a.href = p.url; h.appendChild(a); body.appendChild(h);
    var row = el('div', 'blko-pcard__row'), price = el('p', 'blko-pcard__price', money(p.price)); row.appendChild(price);
    var v = (p.variants || []).filter(function (x) { return x.available; })[0], btn = el('button', 'blko-btn blko-btn--sm', v ? str.add : str.soldOut); btn.type = 'button';
    if (v) { btn.setAttribute('data-add', ''); btn.setAttribute('data-variant-id', v.id); if (p.variants.length > 1) btn.setAttribute('data-has-options', 'true'); } else btn.disabled = true;
    row.appendChild(btn); body.appendChild(row);
    var heart = el('button', 'blko-wishlist-heart'); heart.type = 'button'; heart.setAttribute('data-wishlist', p.handle); heart.setAttribute('data-title', p.title); heart.setAttribute('aria-pressed', 'true');
    heart.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg>';
    art.appendChild(media); art.appendChild(body); art.appendChild(heart); return art;
  }
  var rendered = '';
  function renderPage() {
    var rootEl = document.querySelector('[data-blko-wishlist-page]'); if (!rootEl) return;
    var grid = rootEl.querySelector('[data-wishlist-grid]'), emptyBox = rootEl.querySelector('[data-wishlist-empty]');
    if (emptyBox) emptyBox.hidden = data.length > 0;
    if (grid) grid.hidden = !data.length;
    var sig = data.join(',');
    if (!grid || sig === rendered) return; rendered = sig;
    Promise.all(data.map(function (h) { return fetch('/products/' + encodeURIComponent(h) + '.js').then(function (r) { return r.ok ? r.json() : (r.status === 404 ? 'gone' : null); }).catch(function () { return null; }); })).then(function (items) {
      var gone = data.filter(function (h, i) { return items[i] === 'gone'; });
      if (gone.length) { save(data.filter(function (h) { return gone.indexOf(h) < 0; })); return; }
      var ok = items.filter(function (p) { return p && p !== 'gone'; });
      grid.textContent = ''; ok.forEach(function (p) { grid.appendChild(card(p)); });
      if (!ok.length) { grid.hidden = true; if (emptyBox) emptyBox.hidden = false; }
      update();
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wishlist]'); if (!b) return; e.preventDefault();
    var h = b.getAttribute('data-wishlist'), next = load(), i = next.indexOf(h);
    if (i > -1) next.splice(i, 1); else next.push(h); save(next);
  });
  data = load(); update(); renderPage();
  if (SYNC && cfg.loggedIn) {
    fetch(proxy, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error('wishlist'); return r.json(); }).then(function (d) {
      var remote = Array.isArray(d) ? d : (d && (d.items || d.handles)) || [], merged = data.slice();
      remote.forEach(function (h) { if (typeof h === 'string' && merged.indexOf(h) < 0) merged.push(h); });
      if (merged.length !== data.length) save(merged, true);
      if (merged.length !== remote.length) push();
    }).catch(function () {});
  }
})();
