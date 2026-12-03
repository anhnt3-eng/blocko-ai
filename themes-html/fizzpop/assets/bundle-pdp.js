/* fizzpop bundle-pdp.js: fixed bundle PDP (data-bp-*) + mix and match pack (data-mm). Mock only; Liquid reads /apps/blocko/bundles. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (v) { return '$' + Number(v).toFixed(2); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- fixed bundle ---------- */
  var flavorsEl = $('[data-bp-flavors]');
  if (flavorsEl) {
    var buy = $('[data-blko-buy]'), add = $('[data-add]', buy), saveEl = $('[data-bp-save]'), wasEl = $('[data-bp-was]');
    var SINGLE = 3.49, CANS = 12;
    var inside = function (cat, pk) {
      var by = {}; cat.products.forEach(function (p) { by[p.title] = p; });
      return pk.blurb.split(/,|\./).map(function (t) { return t.trim(); }).filter(function (t) { return by[t]; }).map(function (t) { return by[t]; });
    };
    var flavorHTML = function (p) {
      var f = p.flavor_token.replace('--flavor-', ''), h = 'product.html?h=' + encodeURIComponent(p.handle);
      return '<li class="blko-bp__flavor" data-flavor="' + f + '"><a class="blko-bp__pic" href="' + h + '" tabindex="-1" aria-hidden="true"><img src="../assets/' + p.image + '" alt="" width="' + p.image_size[0] + '" height="' + p.image_size[1] + '" loading="lazy"><span class="blko-bp__x3">x3</span></a>' +
        '<div class="blko-bp__fbody"><h3><a href="' + h + '">' + esc(p.title) + '</a></h3><p>' + esc(p.blurb) + '</p><p class="blko-bp__count">3 cans &middot; ' + p.fiber_g + 'g fiber</p><a class="blko-link" href="' + h + '" data-track="link-bundle-flavor-' + p.slug + '">See this flavor</a></div></li>';
    };
    var tabsHTML = function (items) {
      var btn = '', pan = '';
      items.forEach(function (p, i) {
        var f = p.fiber_g, carb = f === 9 ? 17 : 14;
        btn += '<button class="blko-tabs__btn" role="tab" id="bp-tab-' + i + '" aria-controls="bp-panel-' + i + '" aria-selected="' + (i === 0) + '"' + (i ? ' tabindex="-1"' : '') + ' type="button">' + esc(p.title) + '</button>';
        pan += '<div class="blko-tabs__panel" role="tabpanel" id="bp-panel-' + i + '" aria-labelledby="bp-tab-' + i + '"' + (i ? ' hidden' : '') + '><div class="blko-table-wrap" role="region" aria-label="' + esc(p.title) + ' nutrition facts" tabindex="0"><table class="blko-table"><caption>Serving size 1 can (12 fl oz). Values are rounded.</caption><thead><tr><th scope="col">Per can</th><th scope="col">' + esc(p.title) + '</th></tr></thead><tbody><tr><th scope="row">Calories</th><td>50 or less</td></tr><tr><th scope="row">Total carbohydrate</th><td>' + carb + 'g</td></tr><tr><th scope="row">Dietary fiber</th><td>' + f + 'g</td></tr><tr><th scope="row">Total sugars</th><td>5g or less</td></tr><tr><th scope="row">Includes added sugars</th><td>0g</td></tr><tr><th scope="row">Caffeine</th><td>None</td></tr></tbody></table></div><p class="blko-cta-note"><a class="blko-link" href="product.html?h=' + encodeURIComponent(p.handle) + '">Full ingredients for ' + esc(p.title) + '</a></p></div>';
      });
      return '<div class="blko-tabs__list" role="tablist" aria-label="Nutrition by flavor">' + btn + '</div>' + pan;
    };
    var bindTabs = function (root) {
      var btns = $$('[role=tab]', root), panels = $$('[role=tabpanel]', root);
      var pick = function (b) {
        btns.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); x.tabIndex = x === b ? 0 : -1; });
        panels.forEach(function (p) { p.hidden = p.id !== b.getAttribute('aria-controls'); });
      };
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () { pick(b); });
        b.addEventListener('keydown', function (e) {
          var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : -1;
          if (j < 0) return;
          e.preventDefault();
          var nb = btns[(j + btns.length) % btns.length]; nb.focus(); pick(nb);
        });
      });
    };
    var setText = function (sel, t) { var n = $(sel); if (n) n.textContent = t; };
    var hideSelf = function (slug) { $$('[data-bp=related] [data-slug]').forEach(function (c) { c.hidden = c.getAttribute('data-slug') === slug; }); };
    var updSave = function () {
      var p = parseFloat(add.getAttribute('data-price')), n = parseInt(add.getAttribute('data-qty') || '1', 10), was = SINGLE * CANS * n, sv = was - p * n;
      if (wasEl) wasEl.textContent = money(SINGLE * CANS);
      if (saveEl) saveEl.textContent = sv > 0 ? 'You save ' + money(sv) + ' vs ' + CANS * n + ' single cans' : '';
    };
    buy.addEventListener('change', function () { setTimeout(updSave, 0); });
    buy.addEventListener('click', function (e) { if (e.target.closest('[data-step]')) setTimeout(updSave, 0); });
    var loadSystem = function () {
      var el = $('script[data-bp-system]');
      if (el) { var s = document.createElement('script'); s.src = el.getAttribute('data-src'); s.async = false; s.onload = updSave; document.body.appendChild(s); }
    };
    var h = new URLSearchParams(location.search).get('h') || 'favorites-variety-pack';
    fetch('../catalog.json').then(function (r) { return r.json(); }).then(function (cat) {
      var pk = cat.variety_packs.filter(function (p) { return p.handle === h; })[0] || cat.variety_packs[0];
      var items = inside(cat, pk);
      if (pk.handle !== 'favorites-variety-pack') {
        document.title = pk.title + ', 12 cans | fizzpop';
        setText('[data-bp=title]', pk.title); setText('[data-bp=crumb]', pk.title); setText('[data-bp=sticky-title]', pk.title);
        var hero = $('[data-bp=hero]'); hero.src = '../assets/' + pk.image; hero.alt = pk.title + ' box with four flavors of cans';
        flavorsEl.innerHTML = items.map(flavorHTML).join('');
        $('[data-bp-nut]').innerHTML = tabsHTML(items);
        var line = $('input[name=line]', buy); line.value = pk.handle;
        add.setAttribute('data-add', pk.handle); add.setAttribute('data-title', pk.title); add.setAttribute('data-img', '../assets/' + pk.image);
      }
      bindTabs($('[data-bp-nut]'));
      hideSelf(pk.slug);
    }).catch(function () { bindTabs($('[data-bp-nut]')); }).then(loadSystem);
  }

  /* ---------- mix and match ---------- */
  var mm = $('[data-mm]');
  if (mm) {
    var cards = $$('[data-mm-card]', mm), btn = $('[data-mm-add]', mm), count = $('[data-mm-count]', mm), bar = $('[data-mm-bar]', mm);
    var list = $('[data-mm-list]', mm), price = $('[data-mm-price]', mm), msg = $('[data-mm-msg]', mm), save = $('[data-mm-save]', mm);
    var sizes = $$('input[name=mm-size]'), title = $('#mm-title'), hist = [];
    var SIX = parseFloat(sizes[0].getAttribute('data-price'));
    var size = function () { return +$('input[name=mm-size]:checked').value; };
    var cost = function () { return parseFloat($('input[name=mm-size]:checked').getAttribute('data-price')); };
    var qtyOf = function (c) { return +c.getAttribute('data-qty'); };
    var total = function () { return cards.reduce(function (a, c) { return a + qtyOf(c); }, 0); };
    var card = function (slug) { return cards.filter(function (c) { return c.getAttribute('data-slug') === slug; })[0]; };
    var render = function (note) {
      var S = size(), t = total(), mix = [], key = [], full = t === S;
      cards.forEach(function (c) {
        var q = qtyOf(c);
        $('output', c).textContent = q;
        c.classList.toggle('has-qty', q > 0);
        $('[data-step="1"]', c).disabled = t >= S;
        $('[data-step="-1"]', c).disabled = q === 0;
        if (q) { mix.push(q + ' x ' + c.getAttribute('data-title')); key.push(c.getAttribute('data-slug') + q); }
      });
      count.textContent = t + ' of ' + S + ' picked';
      bar.max = S; bar.value = t; bar.textContent = t;
      list.innerHTML = mix.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('');
      price.innerHTML = money(cost()) + ' <small>for ' + S + ' cans</small>';
      var sv = SIX / 6 * S - cost(), n = S / 6;
      save.hidden = sv < 0.01;
      save.textContent = 'You save ' + money(sv) + ' vs ' + (n === 2 ? 'two' : 'four') + ' 6-packs';
      if (title) title.textContent = 'Build your own ' + S + '-pack.';
      btn.disabled = !full;
      msg.textContent = (note ? note + ' ' : '') + (full ? 'Pack is full. Ready to ship.' : 'Pick ' + (S - t) + ' more can' + (S - t === 1 ? '' : 's') + ' to fill your pack.');
      btn.setAttribute('data-add', 'mix-' + S + '-' + key.join('-'));
      btn.setAttribute('data-title', 'Build your own ' + S + '-pack');
      btn.setAttribute('data-pack', mix.join(', ') || S + ' cans');
      btn.setAttribute('data-price', cost().toFixed(2));
    };
    var change = function (c, d) { c.setAttribute('data-qty', qtyOf(c) + d); if (d > 0) hist.push(c.getAttribute('data-slug')); else { var i = hist.lastIndexOf(c.getAttribute('data-slug')); if (i > -1) hist.splice(i, 1); } };
    mm.addEventListener('click', function (e) {
      var s = e.target.closest('[data-mm-card] [data-step]');
      if (s) {
        var c = s.closest('[data-mm-card]'), d = +s.getAttribute('data-step');
        if (qtyOf(c) + d >= 0 && total() + d <= size()) change(c, d);
        render();
        return;
      }
      if (e.target.closest('[data-mm-clear]')) { cards.forEach(function (c) { c.setAttribute('data-qty', 0); }); hist = []; render('Pack cleared.'); }
      if (e.target.closest('[data-mm-surprise]')) {
        while (total() < size()) change(cards[Math.floor(Math.random() * cards.length)], 1);
        render('Surprise filled.');
      }
    });
    sizes.forEach(function (r) {
      r.addEventListener('change', function () {
        var trimmed = false;
        while (total() > size()) { var c = card(hist.pop()); c.setAttribute('data-qty', qtyOf(c) - 1); trimmed = true; }
        render(trimmed ? 'Removed the last picks to fit.' : '');
      });
    });
    var q = new URLSearchParams(location.search).get('size');
    var pre = sizes.filter(function (r) { return r.value === q; })[0];
    if (pre) pre.checked = true;
    render();
  }
})();
