/* fizzpop loyalty launcher (Blocko block "loyalty-launcher"). Vanilla.
   Sign-in and join are Shopify customer accounts (plain links). Points, tier, rewards, ways to earn and tiers are read from /apps/blocko/loyalty. */
(function () {
  'use strict';
  var root = document.querySelector('[data-blko-app="loyalty-launcher"]');
  if (!root) return;
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (x) {}
  var str = cfg.strings || {};
  var panel = root.querySelector('.blko-loyalty'), trigger = root.querySelector('.blko-launcher__btn');
  var views = Array.prototype.slice.call(root.querySelectorAll('[data-loyalty-view]'));
  var back = root.querySelector('[data-loyalty-back]'), closeButton = root.querySelector('[data-loyalty-close]');
  var signedIn = root.getAttribute('data-signed-in') === 'true', endpoint = root.getAttribute('data-endpoint'), refEndpoint = root.getAttribute('data-referral-endpoint');
  var openers = {}, lastFocus, opener = null, current = 'guest', loaded = false, data = null;
  var $ = function (s) { return root.querySelector(s); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var num = function (n) { return Number(n || 0).toLocaleString(document.documentElement.lang || 'en-US'); };
  var fill = function (sel, rows, build) { var ul = $(sel); if (!ul) return; ul.textContent = ''; (rows || []).forEach(function (r) { ul.appendChild(build(r)); }); };
  var focusable = function () { return Array.prototype.slice.call(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function (item) { return item.offsetParent !== null; }); };
  var PARENT = { orders: 'profile', addresses: 'profile', settings: 'profile' };
  var show = function (view, focus, restoring) {
    current = view;
    views.forEach(function (item) { item.hidden = item.getAttribute('data-loyalty-view') !== view; });
    back.hidden = view === 'guest' || view === 'member';
    if (!focus) return;
    var live = views.filter(function (v) { return !v.hidden; })[0], target = restoring && opener && live.contains(opener) ? opener : live.querySelector('[data-loyalty-heading]') || (opener && live.contains(opener) ? opener : focusable()[0]);
    if (target) target.focus();
  };
  var home = function () { return signedIn ? 'member' : 'guest'; };

  /* icons: inline SVG picked by rule type or title (static markup, no data inside) */
  var ICONS = {
    order: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    signup: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    birthday: '<path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6Z"/><path d="M4 16.5c2 1.5 3.5 1.5 5 0s3-1.5 5 0 3.5 1.5 6 0M12 12V8.5M12 3.5c1 1 1.5 1.7 0 3-1.5-1.3-1-2 0-3Z"/>',
    social: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    review: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
    referral: '<path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5zm0 0h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5z"/>',
    reward: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
    done: '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
  };
  var icon = function (kind, cls) { var s = el('span', cls || 'blko-lw__ico'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + (ICONS[kind] || ICONS.review) + '</svg>'; return s; };
  var kindOf = function (r) {
    var k = [r.type, r.key, r.action, r.slug, r.title, r.name].filter(Boolean).join(' ').toLowerCase();
    if (/birth|bday/.test(k)) return 'birthday';
    if (/sign ?up|regist|create.*account|join|welcome/.test(k)) return 'signup';
    if (/refer|friend|invite/.test(k)) return 'referral';
    if (/follow|social|share|instagram|facebook|tiktok|youtube|pinterest|twitter|like/.test(k)) return 'social';
    if (/review|rate|rating|photo/.test(k)) return 'review';
    if (/order|purchase|spend|buy|checkout|dollar|\$/.test(k)) return 'order';
    return 'review';
  };
  /* sentence case for titles from data: lower the small words ("Sign Up" -> "Sign up"), keep acronyms and brand names */
  var SMALL = /^(a|an|and|as|at|by|for|from|in|of|on|or|the|to|up|with|your|my|our|out|us|off)$/i;
  var sentence = function (t) { return String(t || '').trim().split(/\s+/).map(function (w, i) { return i && SMALL.test(w) ? w.toLowerCase() : w; }).join(' '); };
  var row = function (kind, title, sub, pill, cls) {
    var li = el('div', 'blko-lw__row' + (cls ? ' ' + cls : '')), box = el('span', 'blko-lw__txt');
    li.appendChild(icon(kind)); box.appendChild(el('strong', null, title)); if (sub) box.appendChild(el('small', null, sub)); li.appendChild(box);
    if (pill) li.appendChild(el('span', 'blko-lw__pill', pill));
    return li;
  };
  var asLi = function (n) { var li = el('li'); li.className = n.className; while (n.firstChild) li.appendChild(n.firstChild); return li; };
  var tpl = function (s, left, tier) { return String(s || '').replace('%LEFT%', num(left)).replace('%TIER%', tier || ''); };

  function paint(d) {
    var program = d.program || {}, cust = d.customer || {}, points = Number(cust.points || 0);
    var tiers = (program.tiers || []).slice().sort(function (a, b) { return a.threshold - b.threshold; });
    var cur = tiers.filter(function (t) { return cust.tier ? t.name === cust.tier : t.threshold <= points; }).pop();
    var next = tiers.filter(function (t) { return t.threshold > points; })[0];
    var earnRow = function (member) {
      return function (r) {
        var kind = kindOf(r), done = member && (r.done === true || r.completed === true || r.claimed === true || r.earned === true || (signedIn && kind === 'signup'));
        var sub = r.label || (r.points ? '+' + num(r.points) + ' ' + (str.loyaltyPoints || '') : '');
        var n = row(done ? 'done' : kind, sentence(r.title || r.name), sub, done ? (str.loyaltyEarned || '') : '', done ? 'is-done' : '');
        return asLi(n);
      };
    };
    fill('[data-loyalty-earn]', program.earn, earnRow(true));
    fill('[data-loyalty-earn-guest]', program.earn, earnRow(false));
    /* rewards: member sees affordability, guests see the cost only */
    ['[data-loyalty-rewards]', '[data-loyalty-rewards-guest]'].forEach(function (sel) {
      var box = $(sel), member = sel.indexOf('guest') < 0;
      if (!box) return;
      box.textContent = '';
      (program.redeem || []).forEach(function (r) {
        var cost = Number(r.cost || 0), ok = member && points >= cost, left = cost - points;
        var n = row('reward', sentence(r.title || r.name), (str.loyaltyRedeem || '').replace('%COST%', num(cost)), member ? (ok ? (str.loyaltyReady || '') : tpl(str.loyaltyToGo, left)) : '', member ? (ok ? 'is-ready' : 'is-locked') : '');
        if (member && !ok && cost > 0) { var bar = el('span', 'blko-lw__mini'); bar.setAttribute('aria-hidden', 'true'); var fillBar = el('span'); fillBar.style.width = Math.max(0, Math.min(100, Math.round(points / cost * 100))) + '%'; bar.appendChild(fillBar); n.querySelector('.blko-lw__txt').appendChild(bar); }
        box.appendChild(n);
      });
    });
    ['[data-loyalty-tiers]', '[data-loyalty-tiers-guest]'].forEach(function (sel) {
      fill(sel, tiers, function (t) {
        var li = el('li'), isCur = cur && cur.name === t.name, reached = t.threshold <= points;
        if (isCur) { li.className = 'is-current'; li.setAttribute('aria-current', 'step'); } else if (reached) li.className = 'is-done';
        var box = el('span', 'blko-lw__txt'); box.appendChild(el('strong', null, t.name)); box.appendChild(el('small', null, num(t.threshold) + ' ' + (str.loyaltyPoints || ''))); li.appendChild(box);
        if (sel.indexOf('guest') < 0) li.appendChild(el('span', 'blko-lw__pill', isCur ? (str.loyaltyCurrent || '') : reached ? (str.loyaltyUnlocked || '') : tpl(str.loyaltyToGo, t.threshold - points)));
        return li;
      });
    });
    ['[data-loyalty-rewards-guest]', '[data-loyalty-tiers-guest]', '[data-loyalty-earn-guest]'].forEach(function (sel) { var n = $(sel); if (n && n.previousElementSibling && /eyebrow/.test(n.previousElementSibling.className) && n.previousElementSibling.tagName === 'H3') { n.hidden = !n.children.length; n.previousElementSibling.hidden = n.hidden; } });
    var coupons = (cust.coupons || []).filter(function (c) { return c && c.code && (!c.status || c.status === 'available'); });
    fill('[data-loyalty-coupons]', coupons, function (c) {
      var li = el('li', 'blko-lw__row'), box = el('span', 'blko-lw__txt'), b = el('button', 'blko-lw__copy', str.copy || '');
      li.appendChild(icon('referral')); box.appendChild(el('strong', null, c.code)); box.appendChild(el('small', null, c.description ? sentence(c.description) : (str.loyaltyCoupon || ''))); li.appendChild(box);
      b.type = 'button'; b.setAttribute('data-loyalty-copy-code', c.code); b.setAttribute('aria-label', (str.copy || '') + ' ' + c.code); li.appendChild(b);
      return li;
    });
    var cw = $('[data-loyalty-coupons-wrap]'); if (cw) cw.hidden = !coupons.length;
    Array.prototype.forEach.call(root.querySelectorAll('.blko-lw__empty'), function (p) { var prev = p.previousElementSibling; p.hidden = !prev || prev.children.length > 0; });
    var pts = $('[data-loyalty-points]'); if (pts) pts.textContent = num(points);
    var tier = $('[data-loyalty-tier]'); if (tier && cur) { tier.textContent = cur.name; tier.hidden = false; }
    var bar = $('.blko-lw__bar'), nextEl = $('[data-loyalty-next]'), lead = $('[data-loyalty-vip-next]');
    if (next && bar && nextEl) {
      var base = cur ? cur.threshold : 0, pct = Math.max(0, Math.min(100, Math.round((points - base) / (next.threshold - base) * 100)));
      $('[data-loyalty-progress]').style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct); bar.hidden = false;
      nextEl.textContent = (str.loyaltyNext || '').replace('%LEFT%', num(next.threshold - points)).replace('%TIER%', next.name); nextEl.hidden = false;
      if (lead) { lead.textContent = tpl(str.loyaltyVipNext, next.threshold - points, next.name); lead.hidden = false; }
    } else if (tiers.length && nextEl) {
      if (bar) bar.hidden = true; nextEl.textContent = str.loyaltyTop || ''; nextEl.hidden = false;
      if (lead) { lead.textContent = str.loyaltyVipTop || ''; lead.hidden = false; }
    }
  }
  function load() {
    if (loaded || !endpoint) return; loaded = true;
    (window.blkoFetch || fetch)(endpoint, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('loyalty'); return r.json(); })
      .then(function (d) {
        if (d && d.connected === false) { root.hidden = true; return; }
        data = d || {}; paint(data);
      }).catch(function () { paint({}); });
    if (signedIn && refEndpoint) {
      fetch(refEndpoint, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('referral'); return r.json(); })
        .then(function (d) { var link = d && (d.link || d.url); if (!link) return; $('[data-loyalty-referral]').textContent = link; $('[data-loyalty-referral-link]').hidden = false; }).catch(function () {});
    }
  }
  var open = function (view) { lastFocus = document.activeElement; panel.hidden = false; trigger.setAttribute('aria-expanded', 'true'); load(); show(view || home(), true); };
  var close = function (refocus) { panel.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (refocus) trigger.focus(); };
  trigger.addEventListener('click', function () { panel.hidden ? open() : close(false); });
  closeButton.addEventListener('click', function () { close(true); });
  back.addEventListener('click', function () { opener = openers[current] || null; show(PARENT[current] || home(), true, true); });
  root.addEventListener('click', function (event) {
    var go = event.target.closest('[data-loyalty-go]');
    if (go) { openers[go.getAttribute('data-loyalty-go')] = go; opener = go; show(go.getAttribute('data-loyalty-go'), true); return; }
    var copy = event.target.closest('[data-loyalty-copy],[data-loyalty-copy-code]');
    if (copy) {
      var code = copy.getAttribute('data-loyalty-copy-code'), text = code || $('[data-loyalty-referral]').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () {});
      copy.textContent = str.copied || ''; if (code) copy.setAttribute('aria-live', 'polite');
      var message = !code && copy.closest('[data-loyalty-view]').querySelector('[data-loyalty-copy-message]'); if (message) message.hidden = false;
      window.setTimeout(function () { if (message) message.hidden = true; copy.textContent = str.copy || ''; }, 1800);
    }
  });
  document.addEventListener('keydown', function (event) {
    if (panel.hidden) return;
    if (event.key === 'Escape') { close(true); return; }
    if (event.key === 'Tab') { var items = focusable(), index = items.indexOf(document.activeElement); if (!items.length) return; if (event.shiftKey && index === 0) { event.preventDefault(); items[items.length - 1].focus(); } else if (!event.shiftKey && index === items.length - 1) { event.preventDefault(); items[0].focus(); } }
  });
})();
