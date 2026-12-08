/* fizzpop shop-bundle.js: bundle templates.
   1) Fixed bundle / variety pack "What's inside" (Blocko bundle-fixed): adds can counts from the AOV fixed bundle offer (/apps/blocko/bundles)
      and builds the list from the offer when custom.line_products is empty.
   2) Mix and match (Blocko bundle-mix): pick N cans from a collection; the pick goes to the cart as one line of the size variant with line item properties.
   Strings: <script data-blko-strings> inside each block root. */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cfg = {}; try { cfg = JSON.parse($('#blko-config').textContent); } catch (x) {}
  /* data coverage: tell the Blocko beacon which store data a block shows (set on its marker) */
  var report = function (block, k, v) { $$('i[data-blko-block="' + block + '"]').forEach(function (m) { m.setAttribute('data-blko-data', JSON.stringify([{ k: k, v: v }])); }); };
  var amount = function (o) { return o.discountType === 'percentage' ? (Number(o.discountValue) || 0) + '%' : (Number(o.discountValue) || 0).toFixed(2); };
  var strOf = function (root) { var n = root && root.querySelector('script[data-blko-strings]'); try { return JSON.parse(n.textContent); } catch (x) { return {}; } };
  var root = cfg.root || '/';
  var tpl = function (s, o) { return String(s || '').replace(/%(\w+)%/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
  var money = function (c) {
    var f = (window.Shopify && Shopify.money_format) || strMm.moneyFormat || '{{amount}}', n = c / 100;
    return f.replace(/\{\{\s*(\w+)\s*\}\}/, function (m, k) {
      var d = /no_decimals/.test(k) ? 0 : 2, comma = /comma/.test(k), p = n.toFixed(d).split('.'), i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, comma ? '.' : ',');
      return p[1] ? i + (comma ? ',' : '.') + p[1] : i;
    });
  };
  var getJson = function (url) { return bfetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  var postJson = function (url, body) { return fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('post'); return r.json(); }); };

  /* ---------- fixed bundle: what's inside ---------- */
  var inside = $('[data-shop-bundle-inside]');
  var strIn = strOf(inside), strMm = {};
  if (inside) {
    getJson(inside.getAttribute('data-endpoint')).then(function (d) {
      var handle = inside.getAttribute('data-handle');
      var offer = ((d && d.offers) || []).filter(function (o) { return o.type === 'product-fixed-bundle' && (!o.parentHandle || o.parentHandle === handle); })[0];
      if (!offer || !offer.products || !offer.products.length) return;
      report('bundle-fixed', 'aov-offer:' + String(offer.id).split('/').pop(), amount(offer));
      var list = $('[data-bp-flavors]', inside), cans = inside.getAttribute('data-cans'), see = inside.getAttribute('data-see');
      var qtyOf = {};
      offer.products.forEach(function (p) { if (p.handle) qtyOf[p.handle] = p.quantity || 1; });
      var total = offer.products.reduce(function (a, p) { return a + (p.quantity || 1); }, 0);
      var lede = $('[data-bp-lede]', inside); if (lede) lede.textContent = tpl(strIn.bundleLede, { N: offer.products.length, T: total });
      var mark = function (li, q) {
        var b = $('[data-bp-qty]', li), c = $('[data-bp-count]', li);
        if (b) { b.textContent = 'x' + q; b.hidden = false; }
        if (c) c.textContent = tpl(cans, { N: q }) + (c.textContent ? ', ' + c.textContent : '');
      };
      if (list.children.length) { $$('.blko-bp__flavor', list).forEach(function (li) { var q = qtyOf[li.getAttribute('data-handle')]; if (q) mark(li, q); }); inside.hidden = false; return; }
      Promise.all(offer.products.map(function (p) { return p.handle ? getJson(root + 'products/' + encodeURIComponent(p.handle) + '.js') : null; })).then(function (prods) {
        prods.forEach(function (p, i) {
          if (!p) return;
          var li = document.createElement('li'); li.className = 'blko-bp__flavor'; li.setAttribute('data-handle', p.handle);
          var a = document.createElement('a'); a.className = 'blko-bp__pic'; a.href = p.url; a.tabIndex = -1; a.setAttribute('aria-hidden', 'true');
          if (p.featured_image) { var im = document.createElement('img'); im.alt = ''; var pv = p.media && p.media[0] && p.media[0].preview_image, ar = pv && pv.width && pv.height ? pv.width / pv.height : 560 / 736; im.width = 560; im.height = Math.round(560 / ar); im.style.aspectRatio = '560 / ' + im.height; im.loading = 'lazy'; im.src = String(p.featured_image).replace(/(\.\w+)(\?|$)/, '_560x$1$2'); a.appendChild(im); }
          var x = document.createElement('span'); x.className = 'blko-bp__x3'; x.setAttribute('data-bp-qty', ''); x.hidden = true; a.appendChild(x);
          var body = document.createElement('div'); body.className = 'blko-bp__fbody';
          var h = document.createElement('h3'), ha = document.createElement('a'); ha.href = p.url; ha.textContent = p.title; h.appendChild(ha);
          var c = document.createElement('p'); c.className = 'blko-bp__count'; c.setAttribute('data-bp-count', '');
          var more = document.createElement('a'); more.className = 'blko-link'; more.href = p.url; more.textContent = see;
          body.appendChild(h); body.appendChild(c); body.appendChild(more); li.appendChild(a); li.appendChild(body); list.appendChild(li);
          mark(li, qtyOf[p.handle] || 1);
        });
        if (list.children.length) inside.hidden = false;
      });
    });
  }

  /* ---------- mix and match ---------- */
  var mix = $('[data-shop-mix]');
  if (mix) {
    strMm = strOf(mix);
    var cards = $$('[data-mm-card]', mix), sizes = $$('input[name=mm-size]', mix);
    var bar = $('[data-mm-bar]', mix), count = $('[data-mm-count]', mix), msg = $('[data-mm-msg]', mix), list = $('[data-mm-list]', mix), price = $('[data-mm-price]', mix), addBtn = $('[data-mm-add]', mix);
    var save = $('[data-mm-save]', mix), offer = null, slots = 0;
    var sizeOf = function (r) { var m = /\d+/.exec(r.getAttribute('data-title') || ''); return m ? parseInt(m[0], 10) : 0; };
    var cur = function () { var r = sizes.filter(function (x) { return x.checked; })[0] || sizes[0]; return r ? { id: parseInt(r.value, 10), n: sizeOf(r) || slots, price: parseInt(r.getAttribute('data-price'), 10), title: r.getAttribute('data-title') } : { id: 0, n: 12, price: 0, title: '' }; };
    var picked = function () { return cards.reduce(function (a, c) { return a + (parseInt(c.getAttribute('data-qty'), 10) || 0); }, 0); };
    var setQty = function (c, q) { c.setAttribute('data-qty', q); $('output', c).textContent = q; };
    function paint() {
      var s = cur(), n = picked(), full = s.n > 0 && n >= s.n;
      cards.forEach(function (c) {
        var q = parseInt(c.getAttribute('data-qty'), 10) || 0, b = $$('.blko-bb__step button', c);
        b[0].disabled = q === 0; b[1].disabled = full; c.classList.toggle('is-picked', q > 0);
      });
      bar.max = s.n || 12; bar.value = n; bar.textContent = n;
      count.textContent = tpl(strMm.mmCount, { N: n, T: s.n });
      msg.textContent = full ? strMm.mmFull : tpl(strMm.mmMore, { R: Math.max(0, s.n - n) });
      list.textContent = '';
      cards.forEach(function (c) { var q = parseInt(c.getAttribute('data-qty'), 10) || 0; if (q) { var li = document.createElement('li'); li.textContent = c.getAttribute('data-title') + ' x ' + q; list.appendChild(li); } });
      var perCan = s.n ? s.price / s.n : 0;
      price.textContent = money(s.price) + ' ';
      var sm = document.createElement('small'); sm.textContent = tpl(strMm.mmPriceFor, { N: s.n, P: money(Math.round(perCan)) }); price.appendChild(sm);
      if (save) { save.hidden = true; }
      addBtn.disabled = !(full && s.id);
    }
    mix.addEventListener('click', function (e) {
      var b = e.target.closest('.blko-bb__step button'); if (!b || b.disabled) return;
      var c = b.closest('[data-mm-card]'), q = parseInt(c.getAttribute('data-qty'), 10) || 0, d = parseInt(b.getAttribute('data-step'), 10);
      if (d > 0 && picked() >= cur().n) return;
      setQty(c, Math.max(0, q + d)); paint();
    });
    sizes.forEach(function (r) {
      r.addEventListener('change', function () {
        var s = cur(), over = picked() - s.n;
        for (var i = cards.length - 1; over > 0 && i >= 0; i--) { var q = parseInt(cards[i].getAttribute('data-qty'), 10) || 0, cut = Math.min(q, over); if (cut) { setQty(cards[i], q - cut); over -= cut; } }
        paint();
      });
    });
    $('[data-mm-clear]', mix).addEventListener('click', function () { cards.forEach(function (c) { setQty(c, 0); }); paint(); });
    $('[data-mm-surprise]', mix).addEventListener('click', function () {
      var s = cur(); if (!cards.length || !s.n) return;
      var guard = 500; while (picked() < s.n && guard--) { var c = cards[Math.floor(Math.random() * cards.length)]; setQty(c, (parseInt(c.getAttribute('data-qty'), 10) || 0) + 1); }
      paint();
    });
    var mmInline = (function () {
      /* setting field delivered as a JSON string: parse it here, no network */
      var el = document.getElementById('blko-aov-mix'), list, handle = (location.pathname.match(/\/products\/([^/?#]+)/) || [])[1], read = false, code = '', id = '', value = '';
      if (!el || mix.getAttribute('data-blko-ssr')) return null;
      try { list = JSON.parse(el.textContent); } catch (x) { return null; }
      (Array.isArray(list) ? list : []).forEach(function (x) {
        try { if (typeof x === 'string') x = JSON.parse(x); } catch (e) { return; }
        x = x && (x.setting || x); if (typeof x === 'string') { try { x = JSON.parse(x); } catch (e) { return; } }
        if (!x || !x.status) return;
        read = true;
        if (!code && x.status === 'active' && x.code && x.mixMatchProductHandle === handle) { code = String(x.code); id = String(x.id || '').split('/').pop(); value = amount(x); }
      });
      return read ? { code: code, id: id, value: value } : null;
    })();
    if (mmInline) { offer = mmInline.code ? { code: mmInline.code } : null; if (mmInline.id) report('bundle-mix', 'aov-mm:' + mmInline.id, mmInline.value); }
    else if (mix.getAttribute('data-blko-ssr')) { var mmCode = mix.getAttribute('data-offer-code'); offer = mmCode ? { code: mmCode } : null; }
    else getJson(mix.getAttribute('data-endpoint')).then(function (d) {
      var handle = (location.pathname.match(/\/products\/([^/?#]+)/) || [])[1];
      offer = ((d && d.offers) || []).filter(function (o) { return o.type === 'mix-match' && o.code && (!o.productHandle || o.productHandle === handle); })[0] || null;
      if (offer && offer.id) report('bundle-mix', 'aov-mm:' + String(offer.id).split('/').pop(), amount(offer));
      /* offer on a single-variant product (default product template): pack size = number of offer slots, flavors = products named by the offer */
      if (offer && offer.options && offer.options.length) {
        var allow = {};
        offer.options.forEach(function (op) { (op.products || []).forEach(function (p) { if (p.handle) allow[p.handle] = 1; }); });
        if (Object.keys(allow).length) cards = cards.filter(function (c) { if (allow[c.getAttribute('data-handle')]) return true; if (c.parentNode) c.parentNode.removeChild(c); return false; });
        if (!sizes.some(function (r) { return sizeOf(r) > 0; })) { slots = offer.options.length; var sz = $('[data-mm-sizes]', mix), tn = $('.blko-mm-tiernote', mix); if (sz) sz.hidden = true; if (tn) tn.hidden = true; }
        paint();
      }
    });
    addBtn.addEventListener('click', function () {
      var s = cur(); if (addBtn.disabled) return;
      var props = { _bundleSize: String(s.n) };
      cards.forEach(function (c) { var q = parseInt(c.getAttribute('data-qty'), 10) || 0; if (q) props[c.getAttribute('data-title')] = String(q); });
      addBtn.disabled = true;
      postJson(cfg.cartAddUrl || root + 'cart/add.js', { items: [{ id: s.id, quantity: 1, properties: props }] })
        .then(function () { return offer ? (window.blkoApplyCodes ? window.blkoApplyCodes([offer.code]) : postJson(root + 'cart/update.js', { discount: offer.code }).catch(function () {})) : null; })
        .then(function () { var promises = []; document.dispatchEvent(new CustomEvent('blko:cart:updated', { detail: { promises: promises } })); return Promise.all(promises); })
        .then(function () { document.dispatchEvent(new CustomEvent('blko:cart:open')); })
        .catch(function () {}).then(function () { paint(); });
    });
    paint();
  }
})();
