/* fizzpop extra-system.js: demo behavior for collection filters, search, product options, cart page. Vanilla. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + n.toFixed(2); };
  var qs = new URLSearchParams(location.search);
  var slugOf = function (card) { var b = $('[data-track^="atc-"]', card); return b ? b.getAttribute('data-track').slice(4) : ''; };

  /* collection: sidebar facets (checkboxes with live counts), collection nav, chips, sort, density, load more */
  var root = $('[data-blko-collection]');
  if (root) {
    var MEM = JSON.parse($('#blko-collections').textContent);
    var grid = $('[data-blko-grid]', root), cards = $$('.blko-pcard[data-slug]', grid), promo = $('[data-promo]', grid);
    var TXT = {
      'all': ['All flavors', 'Twenty-three ways to fizz. Pick a fiber line, a flavor family or a pack size, then toss a 12-pack in the cart.'],
      'shop-9g-fiber': ['9g fiber', 'The full lineup with 9g of plant fiber per can. Keep these cold once they arrive.'],
      'shop-6g-fiber': ['6g fiber', 'A lighter fiber load that keeps on the shelf. Same fizz, same flavor.'],
      'olipop-minis': ['MINIs', 'Smaller cans in a 6-pack, easy on lunchboxes and light on fiber.'],
      'variety-packs': ['Variety packs', 'Four flavors in 12 cans. The no-decision way to find your favorite.'],
      'bestsellers': ['Bestsellers', 'The eleven flavors people reorder most.'],
      'shop-limited-edition': ['Limited edition', 'Small-batch flavors while they last.']
    };
    var ALIAS = { minis: 'olipop-minis', 'variety': 'variety-packs' };
    var VIBE = { berry: 'berry', citrus: 'citrus', fruity: 'tropical', creamy: 'creamy' };
    var LABEL = {};
    $$('.blko-fopt', root).forEach(function (l) { var i = $('input', l); LABEL[i.getAttribute('data-f') + ':' + i.value] = $('span', l).textContent; });
    var c = qs.get('c') || 'all'; c = ALIAS[c] || c; if (!MEM[c]) c = 'all';
    var sel = { avail: [], line: [], family: [], pack: [], price: [] };
    if (VIBE[qs.get('vibe')]) sel.family.push(VIBE[qs.get('vibe')]);
    var how = 'featured', per = 12, order = cards.slice();
    var checks = $$('input[data-f]', root);
    var tok = function (card, k) { return (card.getAttribute('data-' + { avail: 'avail', line: 'lines', family: 'family', pack: 'packs', price: 'prices' }[k]) || '').split(' '); };
    var inRange = function (card, v) {
      return tok(card, 'price').some(function (x) { x = parseFloat(x); return v === 'u20' ? x < 20 : x >= 20 && x <= 40; });
    };
    var passes = function (card, skip) {
      return Object.keys(sel).every(function (k) {
        if (k === skip || !sel[k].length) return true;
        if (k === 'price') return sel[k].some(function (v) { return inRange(card, v); });
        return sel[k].some(function (v) { return tok(card, k).indexOf(v) > -1; });
      });
    };
    var inBase = function (card) {
      var s = card.getAttribute('data-slug'), pack = card.getAttribute('data-type') === 'variety';
      if (pack && c === 'all') return sel.line.indexOf('variety') > -1 || sel.pack.indexOf('v12') > -1;
      return MEM[c].indexOf(s) > -1;
    };
    var shownCount = 0;
    var render = function () {
      var match = order.filter(function (x) { return inBase(x) && passes(x); });
      var n = match.length, shown = match.slice(0, per);
      cards.forEach(function (x) { x.hidden = shown.indexOf(x) < 0; });
      if (promo) {
        var at = shown[5] || null;
        if (shown.length >= 5) { grid.insertBefore(promo, at); promo.hidden = false; } else promo.hidden = true;
      }
      shownCount = shown.length;
      var pack = c === 'variety-packs';
      $('[data-blko-count]', root).textContent = n + (pack ? (n === 1 ? ' pack' : ' packs') : (n === 1 ? ' flavor' : ' flavors'));
      var none = $('[data-blko-none]', root); if (none) none.hidden = n > 0;
      var more = $('[data-blko-more]', root);
      more.hidden = n === 0;
      $('[data-blko-showing]', root).textContent = 'Showing ' + shown.length + ' of ' + n;
      $('[data-blko-loadmore]', root).hidden = shown.length >= n;
      $$('[data-blko-apply]', root).forEach(function (b) { b.textContent = 'Apply (' + n + ')'; });
      /* facet counts: same base set, other facets applied, this facet's own choice ignored */
      checks.forEach(function (i) {
        var k = i.getAttribute('data-f'), v = i.value, cnt = 0;
        order.forEach(function (x) {
          if (!inBase(x) && !(((k === 'line' && v === 'variety') || (k === 'pack' && v === 'v12')) && c === 'all' && x.getAttribute('data-type') === 'variety')) return;
          if (!passes(x, k)) return;
          var ok = k === 'price' ? inRange(x, v) : tok(x, k).indexOf(v) > -1;
          if (ok) cnt++;
        });
        $('[data-fcount]', i.parentNode).textContent = cnt;
        i.checked = sel[k].indexOf(v) > -1;
        i.disabled = !cnt && !i.checked; i.closest('.blko-fopt').classList.toggle('is-empty', i.disabled);
      });
      /* active chips: pills only here */
      var chips = $('[data-blko-chips]', root), any = false; chips.textContent = '';
      Object.keys(sel).forEach(function (k) {
        sel[k].forEach(function (v) {
          any = true;
          var b = document.createElement('button'); b.type = 'button'; b.className = 'blko-fchip';
          b.setAttribute('aria-label', 'Remove filter ' + LABEL[k + ':' + v]);
          b.innerHTML = '<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; $('span', b).textContent = LABEL[k + ':' + v];
          b.addEventListener('click', function () { sel[k].splice(sel[k].indexOf(v), 1); per = 12; render(); });
          chips.appendChild(b);
        });
      });
      if (any) {
        var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'blko-linkbtn'; cl.textContent = 'Clear all';
        cl.addEventListener('click', clearAll); chips.appendChild(cl);
      }
      chips.hidden = !any;
      /* collection nav + heading */
      $$('[data-cnav]', root).forEach(function (a) { if (a.getAttribute('data-cnav') === c) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      var tx = TXT[c] || TXT.all, h1 = $('[data-coll-title]'), d = $('[data-coll-desc]'), cr = $('[data-coll-crumb]');
      if (h1) h1.textContent = tx[0]; if (d) d.textContent = tx[1]; if (cr) cr.textContent = c === 'all' ? 'Shop all flavors' : tx[0];
    };
    var clearAll = function () { Object.keys(sel).forEach(function (k) { sel[k] = []; }); per = 12; render(); };
    $$('[data-blko-clear]', root).forEach(function (b) { b.addEventListener('click', clearAll); });
    checks.forEach(function (i) {
      i.addEventListener('change', function () {
        var k = i.getAttribute('data-f'), at = sel[k].indexOf(i.value);
        if (i.checked && at < 0) sel[k].push(i.value); else if (!i.checked && at > -1) sel[k].splice(at, 1);
        per = 12; render();
      });
    });
    $$('[data-cnav]', root).forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); c = a.getAttribute('data-cnav'); per = 12; if (history.replaceState) history.replaceState(null, '', c === 'all' ? 'collection.html' : '?c=' + c); render(); });
    });
    $('[data-blko-loadmore]', root).addEventListener('click', function () { per += 12; render(); });
    var sorts = [$('[data-blko-sort]', root), $('[data-blko-sort-m]', root)];
    var priceOf = function (x) { return parseFloat($('[data-price]', x).getAttribute('data-price')); };
    var titleOf = function (x) { return $('.blko-pcard__title', x).textContent; };
    var base = cards.slice();
    var doSort = function (v) {
      how = v; sorts.forEach(function (s) { s.value = v; });
      order = base.slice().sort(function (a, b) {
        if (v === 'az') return titleOf(a).localeCompare(titleOf(b));
        if (v === 'za') return titleOf(b).localeCompare(titleOf(a));
        if (v === 'low') return priceOf(a) - priceOf(b) || titleOf(a).localeCompare(titleOf(b));
        return base.indexOf(a) - base.indexOf(b);
      });
      order.forEach(function (x) { grid.appendChild(x); });
      if (promo) grid.appendChild(promo);
      render();
    };
    sorts.forEach(function (s) { s.addEventListener('change', function () { doSort(s.value); }); });
    $$('[data-cols]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        grid.setAttribute('data-cols', b.getAttribute('data-cols'));
        $$('[data-cols]', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
    render();
  }

  /* search */
  var sg = $('[data-blko-search-grid]');
  if (sg) {
    var q = (qs.get('q') || '').trim().toLowerCase(), input = $('[data-blko-q]');
    if (input) input.value = qs.get('q') || '';
    if (q) {
      var hits = 0;
      $$('.blko-pcard', sg).forEach(function (card) {
        var ok = card.textContent.toLowerCase().indexOf(q) > -1; card.hidden = !ok; if (ok) hits++;
      });
      var head = $('[data-blko-search-title]'); if (head) head.textContent = hits ? hits + (hits === 1 ? ' result for "' : ' results for "') + qs.get('q') + '"' : 'Nothing for "' + qs.get('q') + '"';
      var none = $('[data-blko-search-none]'); if (none) none.hidden = hits > 0;
      sg.hidden = !hits;
    }
  }

  /* product options */
  var buy = $('[data-blko-buy]');
  if (buy) {
    var add = $('[data-add]', buy), price = $('[data-blko-price]', buy), was = $('[data-blko-was]', buy), sub = $('[data-blko-sub]', buy), qty = $('[data-blko-qty] input', buy);
    var title = add.getAttribute('data-title');
    var tiers = $$('input[name=tier]', buy), freq = $('[data-freq]', buy);
    var upd = function () {
      var line = $('input[name=line]:checked', buy), base = parseFloat(line.getAttribute('data-price')), s = sub && sub.checked;
      var tier = $('input[name=tier]:checked', buy), n = Math.max(1, parseInt(qty.value, 10) || 1);
      var off = Math.max(s ? 0.15 : 0, tier && parseInt(tier.value, 10) === n ? parseFloat(tier.getAttribute('data-off')) : 0);
      var p = Math.round(base * (1 - off) * 100) / 100;
      add.setAttribute('data-add', line.value + (s ? '-sub' : ''));
      add.setAttribute('data-title', title + (s ? ' (subscribe)' : ''));
      add.setAttribute('data-pack', line.getAttribute('data-pack'));
      add.setAttribute('data-price', p);
      add.setAttribute('data-qty', n);
      price.textContent = money(p);
      if (was) { was.textContent = money(base); was.hidden = !off; }
      tiers.forEach(function (t) {
        var k = parseInt(t.value, 10), o = parseFloat(t.getAttribute('data-off')), box = t.parentNode;
        $('[data-tier-price]', box).textContent = money(Math.round(base * (1 - o) * 100) / 100 * k);
        var sv = $('[data-tier-save]', box); if (sv) sv.textContent = 'Save ' + Math.round(o * 100) + '%';
      });
      var one = $('[data-opt-price="once"]', buy), sb = $('[data-opt-price="sub"]', buy);
      if (one) one.textContent = money(base);
      if (sb) sb.textContent = money(Math.round(base * 85) / 100);
      if (freq) freq.hidden = !s;
      var tot = $('[data-blko-total]', buy); if (tot) tot.textContent = money(p * n);
      var sv2 = $('[data-blko-saving]', buy); if (sv2) sv2.textContent = off ? 'You save ' + money(base * n * off) + ' (' + Math.round(off * 100) + '%)' : '';
      $$('[data-blko-points]').forEach(function (pt) { pt.textContent = Math.floor(p * n); });
      var sp = $('[data-blko-sticky-price]'); if (sp) sp.textContent = money(p * n);
    };
    tiers.forEach(function (t) { t.addEventListener('change', function () { qty.value = t.value; upd(); }); });
    qty.addEventListener('change', function () {
      var m = tiers.filter(function (t) { return t.value === String(parseInt(qty.value, 10)); })[0];
      tiers.forEach(function (t) { t.checked = t === m; });
    });
    buy.addEventListener('change', upd); buy.addEventListener('click', function (e) { if (e.target.closest('[data-step]')) setTimeout(upd, 0); });
    upd();
    /* mobile sticky add to cart: shows once the main button scrolls out of view, forwards the click */
    var sticky = $('[data-blko-sticky-cta]');
    if (sticky && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { sticky.hidden = en[0].isIntersecting || en[0].boundingClientRect.top > 0; }).observe(add);
      $('[data-blko-sticky-add]', sticky).addEventListener('click', function () { add.click(); });
    }
  }

  /* gift card amount */
  var gc = $('[data-blko-gift]');
  if (gc) {
    var gadd = $('[data-add]', gc);
    gc.addEventListener('change', function () {
      var a = $('input[name=amount]:checked', gc); if (!a) return;
      gadd.setAttribute('data-price', a.value); gadd.setAttribute('data-pack', '$' + a.value + ' gift card');
      var o = $('[data-blko-amt]', gc); if (o) o.textContent = '$' + a.value;
    });
  }

  /* cart page: reads the same localStorage cart as the drawer */
  var page = $('[data-blko-cartpage]');
  if (page) {
    var KEY = 'blko-cart', FREE = 50;
    var draw = function () {
      var cart; try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (x) { cart = []; }
      var list = $('[data-cp-lines]', page), sum = $('[data-cp-sum]', page), empty = $('[data-cp-empty]', page), total = 0;
      list.innerHTML = '';
      cart.forEach(function (l, i) {
        total += l.price * l.qty;
        var li = document.createElement('li'); li.className = 'blko-line blko-cp-line', sub = /subscri/i.test(l.title);
        li.innerHTML = '<a class="blko-cp-line__pic" href="product.html?h=' + encodeURIComponent(l.id) + '" tabindex="-1" aria-hidden="true"><img width="72" height="90" alt="" src="' + l.img + '"></a>' +
          '<div class="blko-cp-line__info"><h3><a href="product.html?h=' + encodeURIComponent(l.id) + '"></a></h3><p class="blko-line__meta"></p>' + (sub ? '<span class="blko-cp-badge">Subscribe &amp; save 15%</span>' : '') +
          '<div class="blko-qty" data-blko-qty><button type="button" data-step="-1" aria-label="Fewer">&minus;</button><input type="number" min="1" value="' + l.qty + '" aria-label="Quantity" data-idx="' + i + '"><button type="button" data-step="1" aria-label="More">+</button></div></div>' +
          '<div class="blko-cp-line__end"><p class="blko-line__price">' + money(l.price * l.qty) + '</p>' + (l.qty > 1 ? '<p class="blko-cp-line__each">' + money(l.price) + ' each</p>' : '') +
          '<button class="blko-remove" type="button" data-remove="' + i + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>Remove<span class="blko-sr"> ' + l.title + '</span></button></div>';
        $('h3 a', li).textContent = l.title.replace(/\s*\(subscription\)/i, ''); $('.blko-line__meta', li).textContent = l.pack; list.appendChild(li);
      });
      empty.hidden = cart.length > 0; sum.hidden = !cart.length;
      var n = cart.reduce(function (a, l) { return a + l.qty; }, 0); $('[data-cp-count]', page).textContent = n; $('[data-cp-count-l]', page).textContent = n === 1 ? 'item' : 'items'; $('[data-cp-head]', page).hidden = !cart.length;
      $('[data-cp-sub]', page).textContent = money(total);
      $('[data-cp-bar]', page).style.width = Math.min(100, total / FREE * 100) + '%';
      $('[data-cp-msg]', page).textContent = total >= FREE ? 'Free shipping unlocked.' : 'Add ' + money(FREE - total) + ' more for free shipping.';
    };
    ['click', 'change'].forEach(function (t) { document.addEventListener(t, function () { setTimeout(draw, 0); }); });
    draw();
    if (location.hash === '#drawer') { var b = $('[data-blko-open="cart-drawer"]'); if (b) setTimeout(function () { b.click(); }, 0); }
  }
})();
