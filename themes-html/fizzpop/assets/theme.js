/* fizzpop theme.js: vanilla, no framework. Static demo cart in localStorage. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'blko-cart', FREE_SHIP = 50;
  var money = function (n) { return '$' + n.toFixed(2); };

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

  /* cart */
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (x) { return []; } }
  function render() {
    var cart = load(), list = $('[data-blko-cart-lines]'), empty = $('[data-blko-cart-empty]'), accordions = $('[data-blko-cart-foot]'), footer = $('[data-blko-cart-footer]');
    var n = cart.reduce(function (a, l) { return a + l.qty; }, 0);
    var sub = cart.reduce(function (a, l) { return a + l.qty * l.price; }, 0);
    $$('[data-blko-cart-count]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
    if (!list) return;
    list.innerHTML = '';
    cart.forEach(function (l, i) {
      var li = document.createElement('li'); li.className = 'blko-line';
      li.innerHTML = '<img width="72" height="90" alt="" src="' + l.img + '"><div><h3></h3><p class="blko-line__meta"></p>' +
        '<div class="blko-qty" data-blko-qty><button type="button" data-step="-1" aria-label="Fewer">-</button><input type="number" min="1" value="' + l.qty + '" aria-label="Quantity" data-idx="' + i + '"><button type="button" data-step="1" aria-label="More">+</button></div></div>' +
        '<div><p class="blko-line__price">' + money(l.price * l.qty) + '</p><button class="blko-remove" type="button" data-remove="' + i + '">Remove</button></div>';
      $('h3', li).textContent = l.title; $('.blko-line__meta', li).textContent = l.pack;
      list.appendChild(li);
    });
    if (empty) empty.hidden = !!n;
    if (accordions) accordions.hidden = !n;
    if (footer) footer.hidden = !n;
    var s = $('[data-blko-subtotal]'); if (s) s.textContent = money(sub);
    var gs = document.documentElement.getAttribute('data-gift-state');
    var eff = gs === 'reached' ? FREE_SHIP : gs === 'below' ? Math.min(sub || 30, FREE_SHIP - 20) : sub;
    var bar = $('[data-blko-ship-bar]'); if (bar) bar.style.width = Math.min(100, eff / FREE_SHIP * 100) + '%';
    var msg = $('[data-blko-ship-msg]');
    if (msg) msg.textContent = !n && !gs ? '' : eff >= FREE_SHIP ? 'Free shipping unlocked + a free sample can.' : 'Add ' + money(FREE_SHIP - eff) + ' more for free shipping.';
    var up = $('[data-blko-upsell]');
    if (up) {
      up.hidden = !n;
      var row = $('[data-blko-upsell-row]', up), choices = [
        { id: 'classic-grape', title: 'Classic Grape', pack: '12 Pack', price: 35.99, img: '../assets/img/can-classic-grape.webp' },
        { id: 'cream-soda', title: 'Cream Soda', pack: '12 Pack', price: 35.99, img: '../assets/img/can-cream-soda.webp' },
        { id: 'strawberry-vanilla', title: 'Strawberry Vanilla', pack: '12 Pack', price: 35.99, img: '../assets/img/can-strawberry-vanilla.webp' },
        { id: 'cherry-cola', title: 'Cherry Cola', pack: '12 Pack', price: 35.99, img: '../assets/img/can-cherry-cola.webp' },
        { id: 'favorites-variety-pack', title: 'Favorites Variety Pack', pack: '12 Pack', price: 35.99, img: '../assets/img/pack-favorites-variety-pack.webp' },
        { id: 'orange-cream-minis', title: 'Orange Cream MINIs', pack: '6 Pack MINIs', price: 12.79, img: '../assets/img/can-orange-cream.webp' }
      ].filter(function (p) { return !cart.some(function (l) { return l.id === p.id; }); }).slice(0, 6);
      if (row) {
        row.textContent = '';
        var closer = choices.filter(function (p) { return sub + p.price >= FREE_SHIP; }).sort(function (a, b) { return a.price - b.price; })[0];
        choices.forEach(function (p) {
          var card = document.createElement('article'); card.className = 'blko-cart-rec';
          card.innerHTML = '<img width="64" height="64" alt="" src="' + p.img + '"><div><h4></h4><p></p></div><button class="blko-btn blko-btn--ghost" type="button">Add</button>';
          $('h4', card).textContent = p.title; $('p', card).textContent = money(p.price);
          if (closer && p.id === closer.id) { var tag = document.createElement('small'); tag.className = 'blko-cart-rec__tag'; tag.textContent = 'Gets you free shipping'; card.querySelector('div').appendChild(tag); }
          var add = $('button', card); add.setAttribute('data-add', p.id); add.setAttribute('data-title', p.title); add.setAttribute('data-pack', p.pack); add.setAttribute('data-price', p.price); add.setAttribute('data-img', p.img); add.setAttribute('data-track', 'cta-cart-upsell-add');
          row.appendChild(card);
        });
      }
    }
    var shown = 0;
    $$('[data-blko-cartpage-recs] .blko-pcard').forEach(function (card) {
      var add = $('[data-add]', card);
      var inCart = !!(add && cart.some(function (line) { return line.id === add.getAttribute('data-add'); }));
      card.hidden = inCart || shown >= 4; if (!card.hidden) shown++;
    });
  }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (x) {} render(); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]');
    if (a) {
      var cart = load(), h = a.getAttribute('data-add');
      var hit = cart.filter(function (l) { return l.id === h; })[0];
      var q = parseInt(a.getAttribute('data-qty') || '1', 10);
      if (hit) hit.qty += q;
      else cart.push({ id: h, title: a.getAttribute('data-title'), pack: a.getAttribute('data-pack'), price: parseFloat(a.getAttribute('data-price')), img: a.getAttribute('data-img'), qty: q });
      save(cart); openDrawer(document.getElementById('cart-drawer')); return;
    }
    var r = e.target.closest('[data-remove]');
    if (r) { var c = load(); c.splice(+r.getAttribute('data-remove'), 1); save(c); return; }
    var st = e.target.closest('[data-blko-qty] [data-step]');
    if (st) {
      var inp = $('input', st.closest('[data-blko-qty]'));
      inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + parseInt(st.getAttribute('data-step'), 10));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  document.addEventListener('change', function (e) {
    var i = e.target.closest('input[data-idx]');
    if (!i) return;
    var c = load(), l = c[+i.getAttribute('data-idx')];
    if (l) { l.qty = Math.max(1, parseInt(i.value, 10) || 1); save(c); }
  });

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

  /* forms: <form data-blko-form> + sibling [data-blko-ok] / [data-blko-err] alerts (no backend).
     Field errors (text under the field) and the form-level alert never show together.
     The alert is only for a server/network error: add data-blko-fail to the form to simulate it.
     Success replaces the form with the ok message. */
  $$('[data-blko-form]').forEach(function (f) {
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
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      setTimeout(function () {
        f.removeAttribute('aria-busy');
        if (btn) { btn.disabled = false; btn.textContent = label; }
        if (f.hasAttribute('data-blko-fail')) { if (err) { err.hidden = false; err.focus(); } return; }
        f.reset();
        if (ok) { f.hidden = true; ok.hidden = false; ok.focus(); }
      }, 500);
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
      });
    });
  }

  render();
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

/* home: collection tabs (Shop our collections) */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-home-tab]'));
  var pick = function (t, focus) { tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); } });
  });
})();
