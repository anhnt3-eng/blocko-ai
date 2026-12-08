/* fizzpop shop-pdp.js: product page. Reads <script data-shop-pdp-data> inside the [data-shop-pdp] block root (real variants, selling plan allocations) rendered by blocks/shop-product-main.liquid.
   - option radios -> variant, URL ?variant=, gallery image, price, availability
   - purchase options: one-time vs selling plan (+ frequency select)
   - quantity break: Blocko "bundle-qty" from /apps/blocko/bundles (AOV volume offer). Needs line property _aov_bundles and the offer code applied via /cart/update.js
   - frequently bought together: Blocko "bundle-fbt" (same endpoint), product data from /products/<handle>.js
   - points line: Blocko "loyalty-points" from /apps/blocko/loyalty
   - sold out: notify me posts to /apps/blocko/notify
   Strings: data.strings (buy box) and <script data-blko-strings> inside the FBT block. Everything is queried relative to its own block root. No mock data. */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cfg = {}; try { cfg = JSON.parse($('#blko-config').textContent); } catch (x) {}
  var tpl = function (s, o) { return String(s || '').replace(/%(\w+)%/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
  /* data coverage: tell the Blocko beacon which store data a block shows (set on its marker) */
  var report = function (block, k, v) { $$('i[data-blko-block="' + block + '"]').forEach(function (m) { m.setAttribute('data-blko-data', JSON.stringify([{ k: k, v: v }])); }); };
  var reportOffer = function (o) {
    if (!o || !o.id || !o.tiers || !o.tiers.length) return;
    var v = o.tiers.slice().sort(function (a, b) { return a.quantity - b.quantity; }).filter(function (t) { return t.discountValue; })
      .map(function (t) { return t.quantity + ':' + t.discountValue + (t.discountType === 'percentage' ? '%' : ''); }).join(',');
    if (v) report('bundle-qty', 'aov-offer:' + String(o.id).split('/').pop(), v);
  };
  var section = $('[data-shop-pdp]');
  var dataEl = section && $('script[data-shop-pdp-data]', section);
  var data = dataEl ? JSON.parse(dataEl.textContent) : null;
  var str = (data && data.strings) || {}, fmtFbt = null;
  /* the sticky bar is a sibling of the section inside the same block */
  var ownSticky = function () { var n = section && section.nextElementSibling; return n && n.hasAttribute('data-blko-sticky-cta') ? n : null; };

  /* money from the store format ({{amount}}, {{amount_no_decimals}}, comma variants) */
  function fix(n, d, th, dec) {
    var p = n.toFixed(d).split('.'), i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, th);
    return p[1] ? i + dec + p[1] : i;
  }
  function money(cents) {
    var f = (data && data.moneyFormat) || (window.Shopify && Shopify.money_format) || fmtFbt || '{{amount}}', n = cents / 100;
    return f.replace(/\{\{\s*(\w+)\s*\}\}/, function (m, k) {
      if (k === 'amount_no_decimals') return fix(n, 0, ',', '.');
      if (k === 'amount_with_comma_separator') return fix(n, 2, '.', ',');
      if (k === 'amount_no_decimals_with_comma_separator') return fix(n, 0, '.', ',');
      if (k === 'amount_with_apostrophe_separator') return fix(n, 2, '’', '.');
      if (k === 'amount_with_space_separator') return fix(n, 2, ' ', ',');
      if (k === 'amount_no_decimals_with_space_separator') return fix(n, 0, ' ', ',');
      return fix(n, 2, ',', '.');
    });
  }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('post'); return r.json(); });
  }
  function addItems(items, code) {
    var root = cfg.root || '/';
    return postJson(cfg.cartAddUrl || root + 'cart/add.js', { items: items })
      .then(function () { return code ? (window.blkoApplyCodes ? window.blkoApplyCodes([code]) : postJson(root + 'cart/update.js', { discount: code }).catch(function () {})) : null; })
      .then(function () { var promises = []; document.dispatchEvent(new CustomEvent('blko:cart:updated', { detail: { promises: promises } })); return Promise.all(promises); })
      .then(function () { document.dispatchEvent(new CustomEvent('blko:cart:open')); });
  }

  /* ---------- buy box ---------- */
  if (section && data) {
    var form = $('[data-shop-form]', section), qty = $('[data-shop-qty]', section), addBtn = $('[data-shop-add]', section);
    var idInput = $('[data-shop-variant-id]', section), priceEl = $('[data-blko-price]', section), wasEl = $('[data-blko-was]', section);
    var savingEl = $('[data-blko-saving]', section);
    var variant = data.variants.filter(function (v) { return v.id === data.selected; })[0] || data.variants[0];
    var planId = null, tier = null, offer = null, bogo = null;

    var byOptions = function () {
      var vals = $$('[data-shop-option]', section).map(function (f) { var c = $('input:checked', f); return c ? c.value : null; });
      return data.variants.filter(function (v) { return vals.every(function (x, i) { return v.options[i] === x; }); })[0] || null;
    };
    var planFor = function (v, id) { return (v.plans || []).filter(function (p) { return String(p.id) === String(id); })[0] || null; };
    var unit = function () {
      var p = planId ? planFor(variant, planId) : null;
      return p ? p.price : variant.price;
    };
    var tierTotal = function (n) {
      var base = unit() * n;
      if (!tier || !tier.offer || tier.quantity !== n) return { total: base, off: 0 };
      var t = tier, off = t.discountType === 'percentage' ? Math.round(base * t.discountValue / 100) : Math.round(t.discountValue * 100);
      return { total: Math.max(0, base - off), off: off };
    };
    function paint() {
      var n = Math.max(1, parseInt(qty ? qty.value : '1', 10) || 1), calc = tierTotal(n);
      if (qty) qty.value = n;
      var p = planId ? planFor(variant, planId) : null, was = p ? p.compare : 0;
      var ref = Math.max(variant.compare || 0, variant.price, was || 0) * n;
      priceEl.textContent = money(calc.total);
      if (wasEl) { wasEl.textContent = money(ref); wasEl.hidden = !(ref > calc.total); }
      if (savingEl) { savingEl.hidden = !(ref > calc.total); savingEl.textContent = ref > calc.total ? tpl(str.youSave, { amount: money(ref - calc.total) }) : ''; }
      var stickyP = ownSticky(), sticky = stickyP && $('[data-blko-sticky-price]', stickyP); if (sticky) sticky.textContent = money(calc.total);
      if (addBtn) {
        addBtn.disabled = !variant.available;
        addBtn.textContent = variant.available ? str.add : str.soldOut;
      }
      $$('[data-blko-app="loyalty-points"] [data-blko-points]', section).forEach(function (e) { var r = parseFloat(e.getAttribute('data-rate') || '0'); if (r) e.textContent = Math.floor(calc.total / 100 * r); });
    }
    function setVariant(v) {
      variant = v; if (idInput) idInput.value = v.id;
      if (history.replaceState) { var u = new URL(location.href); u.searchParams.set('variant', v.id); history.replaceState(null, '', u); }
      if (v.image) {
        var m = $('.blko-gallery__main[data-image-id="' + v.image + '"]', section);
        if (m) showImage($$('.blko-gallery__main', section).indexOf(m));
      }
      paint();
    }
    function showImage(i) {
      $$('.blko-gallery__main', section).forEach(function (m, k) { m.hidden = k !== i; });
      $$('.blko-gallery__thumb', section).forEach(function (t, k) { t.setAttribute('aria-pressed', String(k === i)); });
    }
    $$('.blko-gallery__thumb', section).forEach(function (t) { t.addEventListener('click', function () { showImage(parseInt(t.getAttribute('data-i'), 10)); }); });

    $$('[data-shop-option]', section).forEach(function (f) {
      f.addEventListener('change', function () {
        var l = $('[data-shop-option-label]', f), c = $('input:checked', f); if (l && c) l.textContent = c.value;
        var v = byOptions();
        if (!v) { if (addBtn) { addBtn.disabled = true; addBtn.textContent = str.unavailable; } return; }
        setVariant(v);
      });
    });
    var lines = $('[data-shop-lines]', section);
    if (lines) lines.addEventListener('change', function (e) { if (e.target.value && e.target.value !== location.pathname) location.href = e.target.value; });

    /* purchase options */
    var hidePlan = document.createElement('input'); hidePlan.type = 'hidden'; hidePlan.name = 'selling_plan'; hidePlan.disabled = true; if (form) form.appendChild(hidePlan);
    var setPlan = function () {
      var checked = $('input[name=purchase]:checked', section), key = checked ? checked.value : 'once';
      $$('[data-freq]', section).forEach(function (d) { d.hidden = d.getAttribute('data-freq') !== key; });
      var sel = key === 'once' ? null : $('[data-plan-select="' + key + '"]', section);
      planId = sel ? sel.value : null;
      hidePlan.disabled = !planId; hidePlan.value = planId || '';
      paint();
    };
    $$('input[name=purchase]', section).forEach(function (r) { r.addEventListener('change', setPlan); });
    $$('[data-plan-select]', section).forEach(function (s) { s.addEventListener('change', setPlan); });

    if (qty) { qty.addEventListener('change', function () { var n = parseInt(qty.value, 10) || 1; syncTier(n); paint(); }); }

    /* quantity break (Blocko bundle-qty) */
    var tiersBox = $('[data-blko-app="bundle-qty"]', section);
    var bogoIn = tiersBox && $('input[data-bogo]', tiersBox);
    if (bogoIn) {
      /* Buy X get Y row (AOV free-gift campaign): same radio list, same Add to cart; the gift line is added in submit */
      var bq = parseInt(bogoIn.value, 10);
      bogoIn.addEventListener('change', function () { qty.value = bq; bogo = bogoIn.checked ? { id: parseInt(bogoIn.getAttribute('data-gift-id'), 10), quantity: parseInt(bogoIn.getAttribute('data-gift-qty'), 10) || 1, camp: bogoIn.getAttribute('data-camp') } : null; tier = null; paint(); });
      var baseIn = $('input[name=tier]:not([data-bogo])', tiersBox);
      if (baseIn && !tiersBox.getAttribute('data-endpoint') && !tiersBox.getAttribute('data-blko-ssr')) baseIn.addEventListener('change', function () { qty.value = 1; bogo = null; tier = null; paint(); });
    }
    function syncTier(n) {
      if (bogoIn) { if (bogo && parseInt(bogoIn.value, 10) !== n) bogo = null; bogoIn.checked = !!bogo; }
      if (!offer) return;
      var match = offer.tiers.filter(function (t) { return t.quantity === n; })[0] || null;
      tier = match && match.discountValue ? { quantity: n, discountType: match.discountType, discountValue: match.discountValue, offer: offer } : null;
      $$('input[name=tier]:not([data-bogo])', tiersBox).forEach(function (r) { r.checked = !bogo && parseInt(r.value, 10) === n; });
    }
    function drawTiers() {
      var rows = offer.tiers.slice().sort(function (a, b) { return a.quantity - b.quantity; }), bogoRow = bogoIn && bogoIn.parentNode;
      if (!rows.length || rows[0].quantity > 1) rows.unshift({ quantity: 1, discountType: 'percentage', discountValue: 0, label: '' });
      rows.forEach(function (t, i) {
        var lab = document.createElement('label'), inp = document.createElement('input'), span = document.createElement('span'), strong = document.createElement('strong');
        lab.className = 'blko-tier'; inp.type = 'radio'; inp.name = 'tier'; inp.value = t.quantity; if (i === 0) inp.checked = true;
        strong.textContent = t.label || tpl(tiersBox.getAttribute('data-tier-label'), { N: t.quantity });
        span.appendChild(strong);
        if (t.discountValue) { var em = document.createElement('em'); em.textContent = t.discountType === 'percentage' ? tpl(tiersBox.getAttribute('data-tier-save'), { N: t.discountValue + '%' }) : tpl(tiersBox.getAttribute('data-tier-save'), { N: money(t.discountValue * 100) }); span.appendChild(em); }
        lab.appendChild(inp); lab.appendChild(span); tiersBox.insertBefore(lab, bogoRow || null);
        wireTier(inp, t.quantity);
      });
    }
    function wireTier(inp, q) { inp.addEventListener('change', function () { bogo = null; qty.value = q; syncTier(q); paint(); }); }
    var offersUrl = tiersBox && tiersBox.getAttribute('data-endpoint');
    /* avada_bundle.offer is a json_string metafield: Liquid inlines it, pick the offer here (same rules as the Liquid path), no network */
    function inlineOffer() {
      var el = document.getElementById('blko-aov-offer'), list;
      try { list = JSON.parse(el.textContent); if (typeof list === 'string') list = JSON.parse(list); } catch (x) { return undefined; }
      if (list && !Array.isArray(list) && typeof list === 'object') list = list.id ? [list] : Object.keys(list).map(function (k) { return list[k]; });
      if (!Array.isArray(list) || !list.length) return undefined;
      var gid = function (v) { return String(v == null ? '' : (v && v.id != null ? v.id : v)).split('/').pop(); };
      var pid = tiersBox.getAttribute('data-product-id'), cids = (tiersBox.getAttribute('data-collection-ids') || '').split(',').filter(Boolean), now = Date.now();
      var o = list.filter(function (x) {
        if (!x || typeof x !== 'object' || !/volume/i.test(String(x.type || '')) || x.enabledDiscount === false) return false;
        if (x.status && x.status !== 'active') return false;
        var t0 = x.startDate ? Date.parse(x.startDate) : NaN, t1 = x.endDate ? Date.parse(x.endDate) : NaN;
        if ((!isNaN(t0) && now < t0) || (!isNaN(t1) && now > t1)) return false;
        var tp = (x.triggerProducts || []).map(gid), tc = (x.triggerCollections || []).map(gid);
        if (!Array.isArray(x.discountInformation) || !x.discountInformation.length) return false;
        return (!tp.length && !tc.length) || tp.indexOf(pid) > -1 || tc.some(function (c) { return cids.indexOf(c) > -1; });
      })[0];
      if (!o) return null;
      return {
        id: String(o.id || ''), code: o.code ? String(o.code) : null,
        tiers: o.discountInformation.map(function (r) {
          var q = Number(r.quantity) || 1;
          return { quantity: q, discountType: r.discountType === 'percentage' ? 'percentage' : 'fixed', discountValue: Number(r.discountValue) || 0, label: String(r.title || '').replace(/\{\{\s*product_quantity\s*\}\}/g, q) };
        })
      };
    }
    var inl = tiersBox && tiersBox.getAttribute('data-blko-inline') ? inlineOffer() : undefined;
    if (inl !== undefined) {
      /* parsed fine: draw now; nothing matched = hide, no fetch */
      tiersBox.removeAttribute('aria-busy');
      if (inl) { offer = inl; drawTiers(); tiersBox.hidden = false; paint(); reportOffer(offer); }
      offersUrl = null;
    } else if (tiersBox && tiersBox.getAttribute('data-blko-inline')) {
      /* script empty or unreadable: fetch path with its skeleton */
      for (var si = 0; si < 3; si++) { var sk = document.createElement('span'); sk.className = 'blko-rv-skel'; sk.setAttribute('aria-hidden', 'true'); tiersBox.appendChild(sk); }
      tiersBox.setAttribute('aria-busy', 'true'); tiersBox.hidden = false;
    }
    if (tiersBox && tiersBox.getAttribute('data-blko-ssr')) {
      /* tiers rendered by Liquid from the avada_bundle.offer metafield: adopt them, no fetch, no redraw */
      offer = { id: tiersBox.getAttribute('data-offer-id'), code: tiersBox.getAttribute('data-offer-code') || null, tiers: [] };
      $$('input[name=tier]:not([data-bogo])', tiersBox).forEach(function (inp) {
        var q = parseInt(inp.value, 10);
        offer.tiers.push({ quantity: q, discountType: inp.getAttribute('data-type'), discountValue: parseFloat(inp.getAttribute('data-value')) || 0 });
        wireTier(inp, q);
      });
      reportOffer(offer);
    }
    var offersPromise = offersUrl ? bfetch(offersUrl, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : { offers: [] }; }).catch(function () { return { offers: [] }; }) : Promise.resolve({ offers: [] });
    /* loading: skeleton rows are in the markup; last answer is cached per url so the next PDP paints at once */
    var offersKey = 'blko:offers:' + offersUrl, drawnId = null;
    function applyOffers(d) {
      if (!tiersBox) return;
      $$('.blko-rv-skel', tiersBox).forEach(function (n) { n.remove(); }); tiersBox.removeAttribute('aria-busy');
      var vol = ((d && d.offers) || []).filter(function (o) { return o.type === 'volume' && o.tiers && o.tiers.length; })[0];
      if (!vol) { offer = null; tier = null; drawnId = null; $$('.blko-tier:not(.blko-tier--bogo)', tiersBox).forEach(function (n) { n.remove(); }); tiersBox.hidden = !bogoIn; paint(); return; }
      var sig = vol.id + JSON.stringify(vol.tiers); if (sig === drawnId) return;
      $$('.blko-tier:not(.blko-tier--bogo)', tiersBox).forEach(function (n) { n.remove(); });
      offer = vol; drawnId = sig; drawTiers(); tiersBox.hidden = false; paint(); reportOffer(offer);
    }
    /* fetch only as fallback: server-rendered tiers (or no metafield offer) have no endpoint */
    if (offersUrl) {
    try { var cachedOffers = JSON.parse(sessionStorage.getItem(offersKey) || 'null'); if (cachedOffers) applyOffers(cachedOffers); } catch (x) {}
    offersPromise.then(function (d) { try { sessionStorage.setItem(offersKey, JSON.stringify(d)); } catch (x) {} applyOffers(d); });
    }

    /* add to cart */
    var submit = function (e) {
      if (e) e.preventDefault();
      if (!variant.available || (addBtn && addBtn.disabled)) return;
      var n = Math.max(1, parseInt(qty ? qty.value : '1', 10) || 1), item = { id: variant.id, quantity: n }, code = null;
      if (planId) item.selling_plan = parseInt(planId, 10);
      if (tier && offer) { item.properties = { _aov_bundles: JSON.stringify({ offerId: offer.id }) }; code = offer.code; }
      var items = [item]; if (bogo && n === parseInt(bogoIn.value, 10)) items.push({ id: bogo.id, quantity: bogo.quantity, properties: { _aovCampId: bogo.camp } });
      var label = addBtn ? addBtn.textContent : ''; if (addBtn) addBtn.disabled = true;
      addItems(items, code).catch(function () {}).then(function () { if (addBtn) { addBtn.disabled = false; addBtn.textContent = label; } });
    };
    if (form) form.addEventListener('submit', submit);

    /* sticky bar */
    var sticky = ownSticky();
    if (sticky && addBtn && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { var r = en[0]; sticky.hidden = r.isIntersecting || r.boundingClientRect.top > 0; }).observe(addBtn);
      var sb = $('[data-blko-sticky-add]', sticky); if (sb) sb.addEventListener('click', function () { submit(); });
    }

    /* points line: rate from the loyalty program when the endpoint knows it */
    var pbox = $('[data-blko-app="loyalty-points"]', section);
    if (pbox) {
      var pOff = function () { pbox.removeAttribute('data-loading'); pbox.hidden = true; };
      bfetch(pbox.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('loyalty'); return r.json(); })
        .then(function (d) {
          if (!d || d.connected === false) return pOff();
          var prog = d.program || {}, rate = Number(prog.pointsPerCurrency || prog.points_per_dollar || prog.rate || 0);
          if (!rate) { var earn = (prog.earn || []).filter(function (x) { return /purchase|order|spend/i.test((x.title || x.name || '') + (x.type || '')); })[0]; rate = earn ? Number(earn.rate || earn.points || 0) : 0; }
          if (!rate) return pOff();
          report('loyalty-points', 'joy-points', String(rate));
          $$('[data-blko-points]', pbox).forEach(function (e) { e.setAttribute('data-rate', rate); });
          var bal = $('[data-blko-balance]', pbox); if (bal && d.customer) bal.textContent = Number(d.customer.points || 0).toLocaleString(document.documentElement.lang || 'en-US');
          pbox.removeAttribute('data-loading'); pbox.hidden = false; paint();
        }).catch(pOff);
    }

    /* sold out: notify me */
    var nf = $('[data-blko-app="notify"]', section);
    if (nf) {
      nf.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = $('[data-notify-ok]', section), er = $('[data-notify-err]', section); ok.hidden = er.hidden = true;
        var email = nf.elements.email.value.trim(); if (!email || !nf.elements.email.checkValidity()) { er.hidden = false; return; }
        postJson(nf.getAttribute('data-endpoint'), { email: email, productId: nf.getAttribute('data-product-id'), variantId: nf.getAttribute('data-variant-id'), handle: data.handle })
          .then(function () { ok.hidden = false; nf.reset(); }).catch(function () { er.hidden = false; });
      });
    }
    paint();
  }

  /* ---------- tabs under the story: nothing extra, theme.js wires [data-blko-tabs] ---------- */

  /* ---------- frequently bought together (Blocko bundle-fbt) ---------- */
  var fbt = $('[data-shop-fbt]');
  if (fbt) {
    var fs = {}; try { fs = JSON.parse($('script[data-blko-strings]', fbt).textContent); } catch (x) {}
    fmtFbt = fs.moneyFormat;
    var list = $('[data-fbt-list]', fbt), totalNode = $('[data-fbt-total]', fbt), note = $('[data-fbt-note]', fbt), btn = $('[data-fbt-add]', fbt);
    var items = [], fo = null;
    bfetch(fbt.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : { offers: [] }; })
      .then(function (d) {
        fo = (d.offers || []).filter(function (o) { return o.type === 'fbt' && o.products && o.products.length; })[0];
        if (!fo) return null;
        report('bundle-fbt', 'aov-offer:' + String(fo.id).split('/').pop(), fo.discountType === 'percentage' ? fo.discountValue + '%' : Number(fo.discountValue || 0).toFixed(2));
        var handles = fo.products.map(function (p) { return p.handle; }).filter(Boolean).slice(0, 3);
        return Promise.all(handles.map(function (h) { return fetch((cfg.root || '/') + 'products/' + encodeURIComponent(h) + '.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }));
      })
      .then(function (prods) {
        if (!prods) return;
        var self = { handle: fbt.getAttribute('data-handle'), title: fbt.getAttribute('data-title'), image: fbt.getAttribute('data-image'), variant: parseInt(fbt.getAttribute('data-variant'), 10), price: parseInt(fbt.getAttribute('data-price'), 10), self: true };
        items = [self];
        prods.filter(Boolean).forEach(function (p) {
          var v = (p.variants || []).filter(function (x) { return x.available; })[0]; if (!v) return;
          var wanted = fo.products.filter(function (q) { return q.handle === p.handle; })[0], vid = wanted && wanted.variantId ? parseInt(wanted.variantId, 10) : v.id;
          items.push({ handle: p.handle, title: p.title, image: p.featured_image, variant: vid, price: v.price, url: p.url });
        });
        if (items.length < 2) return;
        list.textContent = '';
        items.forEach(function (it, i) {
          var li = document.createElement('li'), lab = document.createElement('label'), cb = document.createElement('input'), sp = document.createElement('span'), sm = document.createElement('small');
          lab.className = 'blko-fbt__item'; cb.type = 'checkbox'; cb.checked = true; cb.disabled = !!it.self; cb.setAttribute('data-i', i);
          lab.appendChild(cb);
          if (it.image) { var im = document.createElement('img'); im.alt = ''; im.width = 120; im.height = 120; im.loading = 'lazy'; im.src = String(it.image).replace(/(\.\w+)(\?|$)/, '_240x$1$2'); lab.appendChild(im); }
          sp.appendChild(document.createTextNode(it.title + ' ')); sm.textContent = (it.self ? fs.fbtThis + ', ' : '') + money(it.price); sp.appendChild(sm); lab.appendChild(sp); li.appendChild(lab); list.appendChild(li);
          cb.addEventListener('change', recalc);
        });
        fbt.hidden = false; recalc();
      }).catch(function () {});
    var recalc = function () {
      var on = $$('input[type=checkbox]', list).map(function (c, i) { return c.checked ? items[i] : null; }).filter(Boolean);
      var sum = on.reduce(function (a, x) { return a + x.price; }, 0), off = 0;
      if (fo && on.length > 1) off = fo.discountType === 'percentage' ? Math.round(sum * fo.discountValue / 100) : Math.round((fo.discountValue || 0) * 100);
      totalNode.textContent = money(Math.max(0, sum - off));
      if (note) note.textContent = off ? tpl(fs.saving, { amount: money(off) }) : tpl(fs.fbtCount, { N: on.length });
      btn.disabled = !on.length;
    };
    btn.addEventListener('click', function () {
      var on = $$('input[type=checkbox]', list).map(function (c, i) { return c.checked ? items[i] : null; }).filter(Boolean);
      if (!on.length) return; btn.disabled = true;
      var props = fo && on.length > 1 ? { _aov_bundles: JSON.stringify({ offerId: fo.id }) } : null;
      addItems(on.map(function (x) { var o = { id: x.variant, quantity: 1 }; if (props) o.properties = props; return o; }), props ? fo.code : null)
        .catch(function () {}).then(function () { btn.disabled = false; });
    });
  }
/* ---------- related products row: AOV upsell offer first (Blocko block "product-recs") ---------- */
(function () {
  var rel = document.querySelector('[data-shop-related]');
  if (!rel) return;
  var q = function (s) { return rel.querySelector(s); };
  var grid = q('[data-rel-grid]'), box = q('[data-rel-offer]'), title = q('[data-rel-title]'), textEl = q('[data-rel-text]');
  var rs = {}; try { rs = JSON.parse(q('script[data-rel-data]').textContent); } catch (x) {}
  var root = (cfg.root || '/'), pid = String(rel.getAttribute('data-product-id')), self = rel.getAttribute('data-handle'), max = parseInt(rel.getAttribute('data-count'), 10) || 4;
  var fmt = function (c) { var f = rs.moneyFormat || '{{amount}}', n = c / 100; return f.replace(/\{\{\s*(\w+)\s*\}\}/, function (m, k) { return k.indexOf('no_decimals') > -1 ? Math.round(n).toLocaleString('en-US') : n.toFixed(2); }); };
  var done = function (showGrid, items) {
    if (showGrid && grid && grid.children.length) { grid.hidden = false; rel.hidden = false; }
    else if (!items) rel.hidden = true;
  };
  var parse = function (v) { try { if (typeof v === 'string') v = JSON.parse(v); } catch (x) { return []; } return Array.isArray(v) ? v : (v && v.offers) || []; };
  var applies = function (o) {
    if (!o || o.type !== 'upsell' || (o.status && o.status !== 'active') || (o.page && o.page !== 'product_page')) return false;
    if (o.triggerProductIds && o.triggerProductIds.length) return o.triggerProductIds.some(function (i) { return String(i).split('/').pop() === pid; });
    if (!o.triggerCondition || o.triggerCondition === 'all-products') return true;
    return (o.triggerProducts || []).some(function (p) { return String(p.id).split('/').pop() === pid || p.handle === self; });
  };
  var card = function (p, o) {
    var v = (p.variants || []).filter(function (x) { return x.available; })[0]; if (!v) return null;
    var wanted = (o.upsellProducts || o.products || []).filter(function (u) { return u.handle === p.handle; })[0];
    var vid = wanted && wanted.variantId ? parseInt(String(wanted.variantId).split('/').pop(), 10) : v.id;
    var d = document.createElement('article'), a = document.createElement('a'), h = document.createElement('h3'), pr = document.createElement('p'), b = document.createElement('button');
    d.className = 'blko-rel__card';
    if (p.featured_image) { var im = document.createElement('img'); im.alt = ''; im.width = 240; im.height = 240; im.loading = 'lazy'; im.src = String(p.featured_image).replace(/(\.\w+)(\?|$)/, '_480x$1$2'); a = document.createElement('a'); a.href = p.url; a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); a.appendChild(im); d.appendChild(a); }
    h.className = 'blko-rel__title'; var tl = document.createElement('a'); tl.href = p.url; tl.textContent = p.title; h.appendChild(tl);
    var now = v.price;
    if (o.enabledDiscount !== false && o.discountValue) now = o.discountType === 'percentage' ? Math.round(v.price * (100 - o.discountValue) / 100) : Math.max(0, v.price - Math.round(o.discountValue * 100));
    pr.className = 'blko-rel__price'; pr.textContent = now < v.price ? String(rs.priceOff || '').replace('%was%', fmt(v.price)).replace('%now%', fmt(now)) : fmt(v.price);
    b.type = 'button'; b.className = 'blko-btn blko-btn--sm'; b.textContent = rs.add; b.setAttribute('data-track', 'cta-pdp-related-add');
    b.addEventListener('click', function () {
      b.disabled = true;
      addItems([{ id: vid, quantity: 1, properties: { _aov_bundles: JSON.stringify({ offerId: o.id, isUpsell: true }) } }], o.code || null)
        .then(function () { b.textContent = rs.added; }).catch(function () { b.disabled = false; });
    });
    d.append(h, pr, b); return d;
  };
  var removeFbt = function (skip) {
    if (!skip.length || !grid) return;
    $$('.blko-pcard', grid).forEach(function (c) { if (skip.indexOf(c.getAttribute('data-handle')) > -1) c.remove(); });
  };
  bfetch(rel.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .then(function (r) { return r.ok ? r.json() : { offers: [] }; }).catch(function () { return { offers: [] }; })
    .then(function (d) {
      var offers = (d.offers || []).concat(parse(rs.metafield));
      var fbt = offers.filter(function (o) { return o && o.type === 'fbt'; })[0];
      var skip = ((fbt && fbt.products) || []).map(function (p) { return p.handle; }).filter(Boolean);
      var o = offers.filter(applies)[0];
      removeFbt(skip);
      if (!o) return done(true);
      var list = (o.upsellProducts || o.products || []).filter(function (u) { return u.handle && u.handle !== self && skip.indexOf(u.handle) < 0; }).slice(0, Math.min(max, o.productsPerPage || max));
      return Promise.all(list.map(function (u) { return fetch(root + 'products/' + encodeURIComponent(u.handle) + '.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }))
        .then(function (ps) {
          var cards = ps.filter(Boolean).map(function (p) { return card(p, o); }).filter(Boolean);
          if (!cards.length) return done(true);
          cards.forEach(function (c) { box.appendChild(c); });
          if (o.offerTitle && title) title.textContent = o.offerTitle;
          if (textEl) textEl.hidden = !!o.offerTitle;
          if (grid) grid.hidden = true;
          box.hidden = false; rel.hidden = false;
          report('product-recs', 'aov-offer:' + String(o.id).split('/').pop(), o.enabledDiscount !== false && o.discountValue ? (o.discountType === 'percentage' ? o.discountValue + '%' : Number(o.discountValue || 0).toFixed(2)) : '0');
          done(false, true);
        });
    }).catch(function () { done(true); });
})();

})();

/* flavor switcher (.blko-swatch): server-rendered links, this only opens and closes the menu. One per product block. */
Array.prototype.slice.call(document.querySelectorAll('[data-shop-pdp]')).forEach(function (block) {
  var sw = block.querySelector('[data-pdp-swatch]');
  if (!sw) return;
  var sbtn = sw.querySelector('.blko-swatch__btn'), smenu = sw.querySelector('.blko-swatch__menu');
  if (!sbtn || !smenu) return;
  var sset = function (open) { sbtn.setAttribute('aria-expanded', String(open)); smenu.hidden = !open; if (open) { var c = smenu.querySelector('[aria-current]') || smenu.querySelector('a'); if (c) { smenu.scrollTop = c.parentNode.offsetTop - 8; c.focus(); } } };
  sbtn.addEventListener('click', function () { sset(smenu.hidden); });
  sw.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !smenu.hidden) { sset(false); sbtn.focus(); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !smenu.hidden) { e.preventDefault(); var a = [].slice.call(smenu.querySelectorAll('a')), k = a.indexOf(document.activeElement); a[Math.max(0, Math.min(a.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1)))].focus(); }
  });
  document.addEventListener('click', function (e) { if (!sw.contains(e.target)) sset(false); });
});
