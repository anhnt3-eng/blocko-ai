/* fizzpop theme.js: vanilla, no framework. Cart = Shopify AJAX API; the drawer is server-rendered (/cart?view=drawer). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (x) {}
  var str = cfg.strings || {};
  var money = function (cents) { try { return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: cfg.currency || 'USD' }).format(cents / 100); } catch (x) { return (cents / 100).toFixed(2); } };

  /* overlay + drawers (cart drawer, mobile menu) */
  var overlay = $('.blko-overlay'), openEl = null, lastFocus = null;
  function closeDrawer() {
    if (!openEl) return;
    openEl.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-open');
    document.body.classList.remove('blko-no-scroll');
    openEl = null;
    if (lastFocus) lastFocus.focus();
  }
  function openDrawer(el) {
    if (!el) return;
    closeDrawer();
    lastFocus = document.activeElement; openEl = el;
    el.classList.add('is-open');
    if (overlay) overlay.classList.add('is-open');
    document.body.classList.add('blko-no-scroll');
    var f = $('button,a,input', el); if (f) f.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-blko-open],[data-blko-close]');
    if (!t) return;
    if (t.hasAttribute('data-blko-close')) { closeDrawer(); return; }
    e.preventDefault();
    openDrawer(document.getElementById(t.getAttribute('data-blko-open')));
  });
  if (overlay) overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
    if (e.key !== 'Tab' || !openEl) return;
    var f = $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,summary', openEl).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (!openEl.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* cart: Shopify AJAX API + server-rendered drawer */
  var post = function (url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('cart'); return r.json(); });
  };
  /* GET proxy calls: window.blkoFetch is defined inline in layout/theme.liquid (memoized per URL, early fetch, one retry on 5xx); this is only the fallback. */
  var bfetch = window.blkoFetch || (window.blkoFetch = function (url, opts, tried) {
    return fetch(url, opts).then(function (r) {
      if (r.status >= 500 && !tried) return new Promise(function (ok) { setTimeout(ok, 700); }).then(function () { return bfetch(url, opts, true); });
      return r;
    });
  });
  /* Discount codes are a set: Shopify keeps only what the last /cart/update.js {discount} sends, so every apply sends the codes already on the cart
     (applicable ones, e.g. a customer's WELCOME15) plus the new ones, comma-joined. A code that does not apply is not retried. Resolves to the cart or null. */
  window.blkoApplyCodes = function (codes) {
    var root = cfg.root || '/', want = (codes || []).filter(Boolean);
    if (!want.length) return Promise.resolve(null);
    return fetch(root + 'cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (cart) {
      var all = [], seen = {};
      (cart.discount_codes || []).filter(function (d) { return d.applicable; }).map(function (d) { return d.code; }).concat(want).forEach(function (c) { var k = String(c).toLowerCase(); if (!seen[k]) { seen[k] = 1; all.push(c); } });
      if (all.length === (cart.discount_codes || []).filter(function (d) { return d.applicable; }).length) return cart;
      return post(root + 'cart/update.js', { discount: all.join(',') });
    }).catch(function () { return null; });
  };
  function setCount(n) { $$('[data-blko-cart-count]').forEach(function (b) { b.textContent = n || ''; b.hidden = !n; }); }
  function recCard(row, title, imgUrl, priceText, variantId, offer) {
    var card = document.createElement('article'); card.className = 'blko-cart-rec';
    var img = document.createElement('img'); img.width = 64; img.height = 64; img.alt = ''; img.loading = 'lazy'; img.src = imgUrl || ''; 
    var box = document.createElement('div'), h = document.createElement('h4'), pr = document.createElement('p');
    h.textContent = title; pr.textContent = priceText; box.appendChild(h); box.appendChild(pr);
    var add = document.createElement('button'); add.type = 'button'; add.className = 'blko-btn blko-btn--ghost'; add.textContent = str.recsAdd || 'Add';
    add.setAttribute('data-add', ''); add.setAttribute('data-variant-id', variantId); add.setAttribute('data-track', 'cta-cart-upsell-add');
    if (offer) { add.setAttribute('data-aov-offer', offer.id); if (offer.code) add.setAttribute('data-aov-code', offer.code); }
    card.appendChild(img); card.appendChild(box); card.appendChild(add); row.appendChild(card);
  }
  /* AOV upsell offer from the Blocko proxy (/apps/blocko/bundles); resolves to null when there is none */
  function aovUpsell(pid, inCart) {
    return bfetch((cfg.root || '/') + 'apps/blocko/bundles?product_id=' + encodeURIComponent(pid), { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var o = d && d.connected && (d.offers || []).filter(function (x) { return x.type === 'upsell' && x.products && x.products.length; })[0];
        if (!o) return null;
        var list = o.products.filter(function (u) { return u.handle && inCart.indexOf(String(u.productId)) < 0; }).slice(0, 6);
        return Promise.all(list.map(function (u) {
          return fetch((cfg.root || '/') + 'products/' + u.handle + '.js').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
        })).then(function (ps) {
          var items = [];
          ps.forEach(function (p, i) {
            if (!p || !p.variants) return;
            var want = String(list[i].variantId || ''), v = p.variants.filter(function (x) { return String(x.id) === want && x.available; })[0] || p.variants.filter(function (x) { return x.available; })[0];
            if (v) items.push({ p: p, v: v });
          });
          return items.length ? { offer: o, items: items } : null;
        });
      }).catch(function () { return null; });
  }
  function initUpsell() {
    var sec = $('[data-blko-upsell]'); if (!sec) return;
    var row = $('[data-blko-upsell-row]', sec), url = sec.getAttribute('data-recs-url'), pid = sec.getAttribute('data-product-id');
    var inCart = (sec.getAttribute('data-in-cart') || '').split(',');
    if (!url || !pid || !row) { sec.hidden = true; return; }
    function shopifyRecs() {
      return fetch(url + '?product_id=' + encodeURIComponent(pid) + '&limit=6&intent=related', { headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : { products: [] }; })
        .then(function (d) {
          var items = (d.products || []).filter(function (p) { return inCart.indexOf(String(p.id)) < 0 && p.available !== false && p.variants && p.variants.length; });
          row.textContent = '';
          items.forEach(function (p) {
            var v = p.variants.filter(function (x) { return x.available; })[0]; if (!v) return;
            recCard(row, p.title, (p.featured_image && p.featured_image.url) || p.featured_image, money(Number(v.price)), v.id);
          });
        });
    }
    aovUpsell(pid, inCart).then(function (res) {
      if (!res) return shopifyRecs();
      var o = res.offer, val = Number(o.discountValue) || 0;
      row.textContent = '';
      res.items.forEach(function (x) {
        var price = Number(x.v.price);
        if (val > 0) price = o.discountType === 'percentage' ? price * (100 - val) / 100 : Math.max(0, price - val * 100);
        recCard(row, x.p.title, x.p.featured_image, money(price), x.v.id, o);
      });
    }).then(function () { sec.hidden = !row.children.length; }).catch(function () { sec.hidden = true; });
  }
  /* AOV free gift (campaigns via /apps/blocko/offers). AOV's Function does not check the threshold, so the theme adds the gift
     (line property _aovCampId, price 0 through the campaign code) only while the cart meets it, and removes it below. */
  var offersP = null, giftBusy = false, giftFailed = {};
  var GIFT_CODE = { 'milestone-reward': 'mr', 'gift-with-cart-value': 'ca', 'buy-x-get-y': 'xy', 'gift-with-quantity-purchase': 'qu' };
  var fill = function (t, o) { return String(t || '').replace(/%(\w+)%/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
  function gifts() {
    if (!offersP) offersP = bfetch((cfg.root || '/') + 'apps/blocko/offers', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d && d.connected ? (d.offers || []).filter(function (o) { return GIFT_CODE[o.campaignType] && o.gifts && o.gifts[0] && o.gifts[0].variantIds && o.gifts[0].variantIds[0]; }) : []; })
      .catch(function () { return []; });
    return offersP;
  }
  function giftLines(cart, o) { return cart.items.filter(function (i) { return i.properties && String(i.properties._aovCampId || '').indexOf(o.id + '~') === 0; }); }
  function giftProgress(cart, o) {
    var real = cart.items.filter(function (i) { return !(i.properties && i.properties._aovCampId); });
    if (o.campaignType === 'buy-x-get-y' || o.campaignType === 'gift-with-quantity-purchase') {
      var hs = o.triggerProductHandles || [], need = Number(o.triggerQuantity) || 0;
      var have = real.reduce(function (n, i) { return n + (!hs.length || hs.indexOf(i.handle) >= 0 ? i.quantity : 0); }, 0);
      var item = hs.length === 1 ? hs[0].replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : '';
      return need ? { qty: true, have: have, need: need, met: have >= need, item: item } : null;
    }
    var need$ = Math.round((Number((o.thresholds || [])[0]) || 0) * 100);
    if (!need$) return null;
    var have$ = real.reduce(function (n, i) { return n + i.final_line_price; }, 0);
    return { qty: false, have: have$, need: need$, met: have$ >= need$ };
  }
  function giftRender(box, cart, rows) {
    var host = $('[data-blko-gift]', box);
    if (!host) { host = document.createElement('div'); host.setAttribute('data-blko-gift', ''); box.appendChild(host); }
    host.textContent = '';
    rows.forEach(function (r) {
      var gname = r.o.gifts[0].title || str.giftFallback || 'gift', pr = r.pr, p = document.createElement('p'), row = document.createElement('div');
      var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, b = function (t) { return '<strong>' + esc(t) + '</strong>'; };
      p.className = 'blko-cart-note'; p.setAttribute('aria-live', 'polite');
      p.innerHTML = pr.met ? fill(esc(str.giftUnlocked), { GIFT: b(gname) }) : pr.qty ? (pr.item && str.giftMoreItem ? fill(esc(str.giftMoreItem), { N: b(pr.need - pr.have), ITEM: b(pr.item), GIFT: b(gname) }) : fill(esc(str.giftMoreQty), { N: b(pr.need - pr.have), GIFT: b(gname) })) : fill(esc(str.giftMore), { AMOUNT: b(money(pr.need - pr.have)), GIFT: b(gname) });
      var bar = document.createElement('div'), span = document.createElement('span');
      bar.className = 'blko-ship-bar'; bar.setAttribute('aria-hidden', 'true');
      span.style.width = Math.min(100, Math.round(pr.have / pr.need * 100)) + '%'; bar.appendChild(span);
      row.className = 'blko-gifts__row'; row.appendChild(p); row.appendChild(bar); host.appendChild(row);
    });
    /* data coverage: one row per gift message shown, value = threshold (amount or item count) */
    var gd = rows.map(function (r) { return { k: 'aov-gift:' + r.o.id, v: r.pr.qty ? String(r.pr.need) : (r.pr.need / 100).toFixed(2) }; });
    Array.prototype.forEach.call(document.querySelectorAll('i[data-blko-block="free-gift"]'), function (m) { m.setAttribute('data-blko-data', JSON.stringify(gd)); });
    box.hidden = !box.children.length || !box.textContent.trim();
  }
  function initGift() {
    var boxes = $$('[data-blko-app="free-gift"]'); if (!boxes.length || giftBusy) return Promise.resolve();
    /* reserved row while /offers answers; giftRender replaces it, no offers drops it */
    if ($('.blko-line')) boxes.forEach(function (b) { if ($('[data-blko-gift]', b)) return; var h = document.createElement('div'); h.setAttribute('data-blko-gift', ''); h.innerHTML = '<span class="blko-gifts__sk" aria-hidden="true"></span>'; b.appendChild(h); });
    var dropSk = function () { boxes.forEach(function (b) { var h = $('[data-blko-gift]', b); if (h && $('.blko-gifts__sk', h)) h.parentNode.removeChild(h); }); };
    return gifts().then(function (offers) {
      if (!offers.length) { dropSk(); boxes.forEach(function (b) { if (!b.textContent.trim()) b.hidden = true; }); return; }
      return fetch((cfg.root || '/') + 'cart.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (cart) {
        var rows = [], work = [];
        offers.forEach(function (o) {
          var pr = giftProgress(cart, o); if (!pr) return;
          var lines = giftLines(cart, o), flag = 'blko_gift_' + o.id, tried = false;
          try { tried = sessionStorage.getItem(flag) === '1'; } catch (x) {}
          if (cart.item_count && pr.met && !lines.length && !tried && !giftFailed[o.id] && o.discountId) work.push({ add: o, flag: flag });
          else if (!pr.met && lines.length) work.push({ del: lines, flag: flag });
          else if (!pr.met) { try { sessionStorage.removeItem(flag); } catch (x) {} }
          if (cart.item_count) rows.push({ o: o, pr: pr });
        });
        boxes.forEach(function (b) { giftRender(b, cart, rows); });
        if (!work.length) return;
        giftBusy = true;
        return work.reduce(function (chain, w) {
          return chain.then(function () {
            if (w.add) {
              var o = w.add, props = { _aovCampId: o.id + '~t' + GIFT_CODE[o.campaignType] + '~d' + o.discountId };
              return post((cfg.root || '/') + 'cart/add.js', { items: [{ id: Number(o.gifts[0].variantIds[0]), quantity: 1, properties: props }] })
                .then(function () { try { sessionStorage.setItem(w.flag, '1'); } catch (x) {} return o.code ? window.blkoApplyCodes([o.code]) : null; })
                .catch(function () { giftFailed[o.id] = true; });
            }
            try { sessionStorage.removeItem(w.flag); } catch (x) {}
            return w.del.reduce(function (c, l) { return c.then(function () { return post(cfg.cartChangeUrl || '/cart/change.js', { id: l.key, quantity: 0 }); }); }, Promise.resolve()).catch(function () {});
          });
        }, Promise.resolve()).then(function () { giftBusy = false; if (!$('.blko-cart-drawer')) { location.reload(); return; } return cartUpdated(); }, function () { giftBusy = false; });
      });
    }).catch(function () { giftBusy = false; });
  }
  /* drawer extras from the Blocko proxy: shop rating trust line (no product_id) and the loyalty redeem prompt. Each answer is fetched once per page. */
  var shopRvP = null, loyP = null;
  function initDrawerApps() {
    var root = $('[data-blko-cart-root]'); if (!root) return;
    var tl = $('[data-blko-trust-reviews]', root);
    if (tl) {
      if (!shopRvP) shopRvP = bfetch((cfg.root || '/') + 'apps/blocko/reviews?per_page=1', { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
      shopRvP.then(function (d) {
        var sm = (d && d.summary) || {}, avg = Number(d && d.average != null ? d.average : sm.average), cnt = Number(d && d.count != null ? d.count : sm.count);
        if (!d || d.connected === false || !(avg > 0) || !(cnt > 0)) return;
        var sp = $('span', tl); if (sp) sp.textContent = String(tl.getAttribute('data-tpl') || '').replace('%R%', (Math.round(avg * 10) / 10).toFixed(1)).replace('%C%', cnt);
        tl.hidden = false;
      });
    }
    var red = $('[data-blko-app="loyalty-redeem"]', root);
    if (red) {
      if (!loyP) loyP = bfetch(red.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
      loyP.then(function (d) {
        if (!d || d.connected === false) return;
        var pts = d.customer && d.customer.points, label = red.getAttribute('data-pts-label') || '%N%';
        var bal = $('[data-redeem-balance]', red), sub = $('[data-redeem-sub]', red);
        if (red.getAttribute('data-signed-in') === 'true' && pts != null) {
          var txt = label.replace('%N%', Number(pts).toLocaleString(document.documentElement.lang || 'en-US'));
          if (bal) bal.textContent = txt; if (sub) sub.textContent = txt;
        }
        red.hidden = false;
      });
    }
  }
  /* cart drawer: listens to blko:cart:updated (refresh) and blko:cart:open on document; handlers push promises to e.detail.promises when the caller wants to wait */
  function refreshDrawer() {
    var cur = $('[data-blko-cart-root]'); if (!cur) return Promise.resolve();
    return fetch((cfg.cartUrl || '/cart') + '?view=drawer', { headers: { Accept: 'text/html' } }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html'), next = doc.querySelector('[data-blko-cart-root]');
      if (!next) return;
      cur.innerHTML = next.innerHTML;
      var c = $('[data-blko-cart-count]', cur); setCount(c ? parseInt(c.textContent, 10) || 0 : 0);
      initUpsell(); initGift(); initDrawerApps();
    });
  }
  document.addEventListener('blko:cart:updated', function (e) { var p = refreshDrawer(); if (e.detail && e.detail.promises) e.detail.promises.push(p); });
  document.addEventListener('blko:cart:open', function () { openDrawer($('[data-blko-cart-root]')); });
  function cartUpdated() { var promises = []; document.dispatchEvent(new CustomEvent('blko:cart:updated', { detail: { promises: promises } })); return Promise.all(promises); }
  function cartOpen() { document.dispatchEvent(new CustomEvent('blko:cart:open')); }
  function addToCart(items) {
    return post(cfg.cartAddUrl || '/cart/add.js', { items: items }).then(cartUpdated).then(cartOpen);
  }
  function changeLine(key, qty) {
    return post(cfg.cartChangeUrl || '/cart/change.js', { id: key, quantity: qty }).then(function (cart) {
      if ($('.blko-cart-drawer')) return refreshDrawer();
      setCount(cart.item_count); location.reload();
    });
  }
  window.BlkoCart = { add: addToCart, refresh: cartUpdated, open: cartOpen, change: changeLine };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]');
    if (a) {
      if (a.disabled) return;
      if (a.hasAttribute('data-has-options')) { var card = a.closest('.blko-pcard'), link = card && $('a.blko-pcard__media', card); if (link) { location.href = link.href; return; } }
      var id = parseInt(a.getAttribute('data-variant-id'), 10); if (!id) return;
      var q = parseInt(a.getAttribute('data-qty') || '1', 10), label = a.textContent, aov = a.getAttribute('data-aov-offer'), code = a.getAttribute('data-aov-code'), line = { id: id, quantity: q }; a.disabled = true;
      if (aov) line.properties = { _aov_bundles: JSON.stringify({ offerId: aov, isUpsell: true }) };
      post(cfg.cartAddUrl || '/cart/add.js', { items: [line] }).then(function () { return aov && code ? window.blkoApplyCodes([code]) : null; }).then(cartUpdated).then(cartOpen).catch(function () {}).then(function () { a.disabled = false; a.textContent = label; });
      return;
    }
    var r = e.target.closest('[data-remove]');
    if (r) { changeLine(r.getAttribute('data-remove'), 0).catch(function () {}); return; }
    var st = e.target.closest('[data-blko-qty] [data-step]');
    if (st) {
      var inp = $('input', st.closest('[data-blko-qty]'));
      inp.value = Math.max(0, (parseInt(inp.value, 10) || 0) + parseInt(st.getAttribute('data-step'), 10));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  document.addEventListener('change', function (e) {
    var i = e.target.closest('input[data-line-key]');
    if (i) { changeLine(i.getAttribute('data-line-key'), Math.max(0, parseInt(i.value, 10) || 0)).catch(function () {}); return; }
    var n = e.target.closest('[data-blko-cart-root] textarea');
    if (n) {
      var note = $('#drawer-note'), gift = $('#drawer-gift');
      post((cfg.root || '/') + 'cart/update.js', { note: note ? note.value : '', attributes: { 'Gift message': gift ? gift.value : '' } }).catch(function () {});
    }
    var sel = e.target.closest('select[data-blko-autosubmit]');
    if (sel && sel.form) sel.form.submit();
  });
  initUpsell(); initGift(); initDrawerApps();

  /* tabs: <div data-blko-tabs> with [role=tab][aria-controls] and [role=tabpanel] */
  $$('[data-blko-tabs]').forEach(function (root) {
    var btns = $$('[role=tab]', root), panels = $$('[role=tabpanel]', root);
    function pick(b) {
      btns.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); x.tabIndex = x === b ? 0 : -1; });
      panels.forEach(function (p) { p.hidden = p.id !== b.getAttribute('aria-controls'); });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (j < 0) return;
        var nb = btns[(j + btns.length) % btns.length]; nb.focus(); pick(nb);
      });
    });
  });

  /* accordion */
  $$('.blko-acc__btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      document.getElementById(b.getAttribute('aria-controls')).hidden = open;
    });
  });

  /* generic toggle: <button data-blko-toggle="id"> flips hidden + aria-expanded */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-blko-toggle]');
    if (!t) return;
    var el = document.getElementById(t.getAttribute('data-blko-toggle'));
    if (el) { el.hidden = !el.hidden; t.setAttribute('aria-expanded', el.hidden ? 'false' : 'true'); }
  });

  /* forms: newsletter + chat contact (Shopify forms). Validates, posts with fetch, shows the sibling [data-blko-ok] / [data-blko-err].
     Field errors (text under the field) and the form-level alert never show together. */
  $$('form#blko-newsletter, form#blko-chat-contact, form[data-blko-form]').forEach(function (f) {
    var scope = f.parentNode, ok = $('[data-blko-ok]', scope), err = $('[data-blko-err]', scope);
    if (ok) { ok.setAttribute('role', 'status'); ok.setAttribute('aria-live', 'polite'); ok.tabIndex = -1; }
    if (err) { err.setAttribute('role', 'alert'); err.setAttribute('aria-live', 'assertive'); err.tabIndex = -1; }
    $$('.blko-field__err', f).forEach(function (m) { m.setAttribute('aria-live', 'polite'); });
    function msgFor(i) {
      var wrap = i.closest('.blko-field');
      if (wrap) return $('.blko-field__err', wrap);
      var lab = i.closest('label'), n = lab && lab.nextElementSibling;
      return n && n.classList.contains('blko-field__err') ? n : null;
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.getAttribute('aria-busy') === 'true') return;
      var bad = 0, firstBad = null;
      $$('[required]', f).forEach(function (i) {
        if (i.closest('[hidden]')) return;
        var wrap = i.closest('.blko-field'), msg = msgFor(i);
        var v = i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value));
        if (wrap) wrap.classList.toggle('has-error', v);
        i.setAttribute('aria-invalid', v ? 'true' : 'false');
        if (msg) {
          msg.hidden = !v;
          if (!msg.id) msg.id = 'err-' + (i.id || Math.random().toString(36).slice(2));
          i.setAttribute('aria-describedby', msg.id);
        }
        if (v) { bad++; if (!firstBad) firstBad = i; }
      });
      if (ok) ok.hidden = true;
      if (err) err.hidden = true;
      if (bad) { firstBad.focus(); return; }
      var btn = $('[type=submit]', f), label = btn && btn.textContent;
      f.setAttribute('aria-busy', 'true');
      if (btn) { btn.disabled = true; btn.textContent = str.sending || '...'; }
      var done = function () { f.removeAttribute('aria-busy'); if (btn) { btn.disabled = false; btn.textContent = label; } };
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'text/html' } }).then(function (r) {
        done();
        if (r.redirected && /\/challenge/.test(r.url)) { HTMLFormElement.prototype.submit.call(f); return; }
        if (!r.ok) throw new Error('form');
        f.reset();
        if (ok) { f.hidden = true; ok.hidden = false; ok.focus(); }
      }).catch(function () { done(); if (err) { err.hidden = false; err.focus(); } });
    });
  });

  /* header: shrink on scroll, shop mega menu toggle */
  var hdr = $('.blko-header');
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('is-shrunk', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    $$('[data-blko-mega]').forEach(function (m) {
      var cb = $('.blko-nav__caret', m), timer = null;
      var set = function (open) { m.classList.toggle('is-open', open); cb.setAttribute('aria-expanded', open ? 'true' : 'false'); };
      var later = function (open) { clearTimeout(timer); timer = setTimeout(function () { set(open); }, 150); };
      m.addEventListener('mouseenter', function () { later(true); });
      m.addEventListener('mouseleave', function () { later(false); });
      cb.addEventListener('click', function () { clearTimeout(timer); set(!m.classList.contains('is-open')); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('is-open')) { clearTimeout(timer); set(false); cb.focus(); } });
      document.addEventListener('click', function (e) { if (!m.contains(e.target)) set(false); });
    });
  }

  /* mobile menu: Shop drills down into a tile panel */
  $$('[data-mm-drill]').forEach(function (b) {
    var panel = document.getElementById(b.getAttribute('data-mm-drill')), main = $('[data-mm-main]');
    b.addEventListener('click', function () { main.hidden = true; panel.hidden = false; b.setAttribute('aria-expanded', 'true'); var f = $('[data-mm-back]', panel); if (f) f.focus(); });
    $('[data-mm-back]', panel).addEventListener('click', function () { panel.hidden = true; main.hidden = false; b.setAttribute('aria-expanded', 'false'); b.focus(); });
  });

  /* footer link columns: accordions on mobile (CSS shows the buttons only under 900px) */
  var mq = window.matchMedia ? window.matchMedia('(max-width:900px)') : null;
  var cols = $$('.blko-footer__col');
  function footSync() {
    cols.forEach(function (c) {
      var b = $('button', c), u = $('ul', c);
      u.hidden = mq && mq.matches ? b.getAttribute('aria-expanded') !== 'true' : false;
    });
  }
  cols.forEach(function (c) {
    $('button', c).addEventListener('click', function () {
      this.setAttribute('aria-expanded', this.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); footSync();
    });
  });
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', footSync); else mq.addListener(footSync); }
  footSync();

  /* cookie bar */
  var ck = $('.blko-cookie');
  if (ck) {
    try { ck.hidden = !!localStorage.getItem('blko-cookie'); } catch (x) { ck.hidden = false; }
    $$('[data-blko-cookie]', ck).forEach(function (b) {
      b.addEventListener('click', function () {
        ck.hidden = true;
        try { localStorage.setItem('blko-cookie', b.getAttribute('data-blko-cookie')); } catch (x) {}
        /* tell the Blocko app (fire and forget): accept = all, decline = rejected */
        try {
          var aid = localStorage.getItem('blko-anon');
          if (!aid) { aid = 'a' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('blko-anon', aid); }
          fetch('/apps/blocko/consent', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ anonymousId: aid, choice: b.getAttribute('data-blko-cookie') === 'accept' ? 'all' : 'rejected' }) }).catch(function () {});
        } catch (x) {}
      });
    });
  }

  /* announcement bar: rotate up to 3 messages, pause on hover/focus, no autoplay with reduced motion */
  (function () {
    var bar = $('[data-blko-announce]'); if (!bar) return;
    var msgs = $$('.blko-announce__msg', bar), i = 0, paused = false, timer = null;
    if (msgs.length < 2) { $$('.blko-announce__nav', bar).forEach(function (b) { b.hidden = true; }); return; }
    function show(n) { i = (n + msgs.length) % msgs.length; msgs.forEach(function (m, k) { m.hidden = k !== i; }); }
    function stop() { clearInterval(timer); timer = null; }
    function start() { if (timer || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; timer = setInterval(function () { show(i + 1); }, 5000); }
    $('[data-announce-prev]', bar).addEventListener('click', function () { show(i - 1); });
    $('[data-announce-next]', bar).addEventListener('click', function () { show(i + 1); });
    ['mouseenter', 'focusin'].forEach(function (ev) { bar.addEventListener(ev, function () { paused = true; stop(); }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { bar.addEventListener(ev, function () { paused = false; start(); }); });
    start();
  })();

  /* cart upsell arrows: one card per step */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-upsell-step]'); if (!b) return;
    var row = b.closest('.blko-cart-recs').querySelector('[data-blko-upsell-row]');
    row.scrollBy({ left: row.clientWidth * +b.dataset.upsellStep, behavior: 'smooth' });
  });
  document.addEventListener('scroll', function (e) {
    var row = e.target; if (!row.matches || !row.matches('[data-blko-upsell-row]')) return;
    var nav = row.closest('.blko-cart-recs').querySelectorAll('[data-upsell-step]');
    nav[0].disabled = row.scrollLeft < 4; nav[1].disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4;
  }, true);
})();

/* home: collection tabs (Shop our collections). One instance = one [role=tablist] bar plus the panels next to it; several can sit on a page. */
(function () {
  Array.prototype.slice.call(document.querySelectorAll('.blko-home-tabs[role=tablist]')).forEach(function (bar) {
    var scope = bar.parentNode, find = function (id) { return scope.querySelector('[id="' + id + '"]'); };
    if (bar.hasAttribute('data-blko-tabs-build')) {
      var first = null, anyOn = false;
      Array.prototype.slice.call(scope.children).forEach(function (p) { if (p.getAttribute('role') === 'tabpanel' && p.hasAttribute('data-tab-label')) { if (!first) first = p; if (!p.hidden) anyOn = true; } });
      if (first && !anyOn) first.hidden = false;
      Array.prototype.slice.call(scope.children).forEach(function (p) {
        if (p.getAttribute('role') !== 'tabpanel' || !p.hasAttribute('data-tab-label')) return;
        var b = document.createElement('button'), on = !p.hidden;
        b.type = 'button'; b.setAttribute('role', 'tab'); b.id = p.getAttribute('aria-labelledby'); b.setAttribute('aria-controls', p.id);
        b.setAttribute('aria-selected', String(on)); if (!on) b.tabIndex = -1; b.setAttribute('data-home-tab', ''); b.textContent = p.getAttribute('data-tab-label');
        bar.appendChild(b);
      });
    }
    var tabs = Array.prototype.slice.call(bar.querySelectorAll('[data-home-tab]'));
    var pick = function (t, focus) { tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; var pn = find(x.getAttribute('aria-controls')); if (pn) pn.hidden = !on; }); if (focus) t.focus(); };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); } });
    });
  });
})();
