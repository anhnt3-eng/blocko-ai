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
  var lastFocus, current = 'guest', loaded = false, data = null;
  var $ = function (s) { return root.querySelector(s); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var num = function (n) { return Number(n || 0).toLocaleString(document.documentElement.lang || 'en-US'); };
  var fill = function (sel, rows, build) { var ul = $(sel); if (!ul) return; ul.textContent = ''; (rows || []).forEach(function (r) { ul.appendChild(build(r)); }); };
  var focusable = function () { return Array.prototype.slice.call(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function (item) { return item.offsetParent !== null; }); };
  var show = function (view, focus) {
    current = view;
    views.forEach(function (item) { item.hidden = item.getAttribute('data-loyalty-view') !== view; });
    back.hidden = view === 'guest' || view === 'member';
    if (focus) { var first = focusable()[0]; if (first) first.focus(); }
  };
  var home = function () { return signedIn ? 'member' : 'guest'; };

  function paint(d) {
    var program = d.program || {}, cust = d.customer || {}, points = Number(cust.points || 0);
    var earnRow = function (r) { var li = el('li'); li.appendChild(el('span', 'blko-lw__ico')); var box = el('span'); box.appendChild(el('strong', null, r.title || r.name || '')); box.appendChild(el('small', null, r.label || (r.points ? '+' + num(r.points) + ' ' + (str.loyaltyPoints || '') : ''))); li.appendChild(box); return li; };
    fill('[data-loyalty-earn]', program.earn, earnRow);
    fill('[data-loyalty-earn-guest]', program.earn, function (r) { var li = earnRow(r), ic = li.firstChild; ic.className = 'blko-loyalty__earn-icon'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = '+'; return li; });
    /* rewards and tiers are read-only text, so guests see them too (the member panel and the guest view each have a list) */
    ['[data-loyalty-rewards]', '[data-loyalty-rewards-guest]'].forEach(function (sel) {
      var rewards = $(sel);
      if (!rewards) return;
      rewards.textContent = '';
      (program.redeem || []).forEach(function (r) {
        var b = el('div', 'blko-loyalty__reward'); b.appendChild(el('strong', null, r.title || r.name || '')); b.appendChild(el('span', null, (str.loyaltyRedeem || '').replace('%COST%', num(r.cost)))); rewards.appendChild(b);
      });
    });
    var tiers = (program.tiers || []).slice().sort(function (a, b) { return a.threshold - b.threshold; });
    ['[data-loyalty-tiers]', '[data-loyalty-tiers-guest]'].forEach(function (sel) { fill(sel, tiers, function (t) { var li = el('li'); if (cust.tier && cust.tier === t.name) { li.className = 'is-current'; li.setAttribute('aria-current', 'step'); } li.appendChild(el('strong', null, t.name)); li.appendChild(el('small', null, num(t.threshold) + ' ' + (str.loyaltyPoints || ''))); return li; }); });
    ['[data-loyalty-rewards-guest]', '[data-loyalty-tiers-guest]'].forEach(function (sel) { var n = $(sel); if (n && n.previousElementSibling) { n.hidden = !n.children.length; n.previousElementSibling.hidden = n.hidden; } });
    var pts = $('[data-loyalty-points]'); if (pts) pts.textContent = num(points);
    var tier = $('[data-loyalty-tier]'); if (tier && cust.tier) { tier.textContent = cust.tier; tier.hidden = false; }
    var next = tiers.filter(function (t) { return t.threshold > points; })[0], bar = $('.blko-lw__bar'), nextEl = $('[data-loyalty-next]');
    if (next && bar && nextEl) {
      var pct = Math.min(100, Math.round(points / next.threshold * 100));
      $('[data-loyalty-progress]').style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct); bar.hidden = false;
      nextEl.textContent = (str.loyaltyNext || '').replace('%LEFT%', num(next.threshold - points)).replace('%TIER%', next.name); nextEl.hidden = false;
    }
  }
  function load() {
    if (loaded || !endpoint) return; loaded = true;
    (window.blkoFetch || fetch)(endpoint, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('loyalty'); return r.json(); })
      .then(function (d) {
        if (d && d.connected === false) { root.hidden = true; return; }
        data = d || {}; paint(data);
      }).catch(function () {});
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
  back.addEventListener('click', function () { show(home(), true); });
  root.addEventListener('click', function (event) {
    var go = event.target.closest('[data-loyalty-go]');
    if (go) { show(go.getAttribute('data-loyalty-go'), true); return; }
    var copy = event.target.closest('[data-loyalty-copy]');
    if (copy) {
      var text = $('[data-loyalty-referral]').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () {});
      var message = copy.closest('[data-loyalty-view]').querySelector('[data-loyalty-copy-message]'); message.hidden = false; copy.textContent = str.copied || ''; window.setTimeout(function () { message.hidden = true; copy.textContent = str.copy || ''; }, 1800);
    }
  });
  document.addEventListener('keydown', function (event) {
    if (panel.hidden) return;
    if (event.key === 'Escape') { close(true); return; }
    if (event.key === 'Tab') { var items = focusable(), index = items.indexOf(document.activeElement); if (!items.length) return; if (event.shiftKey && index === 0) { event.preventDefault(); items[items.length - 1].focus(); } else if (!event.shiftKey && index === items.length - 1) { event.preventDefault(); items[0].focus(); } }
  });
  /* member tabs: Redeem / Earn / VIP / Profile */
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-lw-tab]'));
  var pick = function (tab) { tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; root.querySelector('[id="' + t.getAttribute('aria-controls') + '"]').hidden = !on; }); tab.focus(); };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length]); } });
  });
})();
