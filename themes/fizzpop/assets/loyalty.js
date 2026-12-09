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
  var lastFocus, current = 'guest', loaded = false, data = null, tab = 'home', pname = 'home', opener = null, openers = {}, toastTimer = 0;
  var TABS = ['home', 'rewards', 'orders', 'profile'];
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var num = function (n) { return Number(n || 0).toLocaleString(document.documentElement.lang || 'en-US'); };
  var fill = function (sel, rows, build) { $$(sel).forEach(function (ul) { ul.textContent = ''; (rows || []).forEach(function (r) { ul.appendChild(build(r)); }); }); };
  var setText = function (sel, text) { $$(sel).forEach(function (n) { n.textContent = text; }); };
  var focusable = function () { return Array.prototype.slice.call(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function (item) { return item.offsetParent !== null; }); };
  var toast = function (text) { var t = $('[data-loyalty-toast]'); if (!t) return; t.textContent = text; t.hidden = false; window.clearTimeout(toastTimer); toastTimer = window.setTimeout(function () { t.hidden = true; }, 1800); };
  /* member panels: four footer tabs plus detail pages (vip, referral) that keep the footer */
  var panelEls = $$('[data-lw-panel]'), tabEls = $$('[data-lw-tab]');
  var showPanel = function (name, focus, restoring) {
    pname = name; if (TABS.indexOf(name) > -1) tab = name;
    panelEls.forEach(function (p) { p.hidden = p.getAttribute('data-lw-panel') !== name; });
    tabEls.forEach(function (t) { var on = t.getAttribute('data-lw-tab') === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    back.hidden = current !== 'member' || TABS.indexOf(name) > -1;
    if (!focus) return;
    var live = panelEls.filter(function (p) { return !p.hidden; })[0], h = live && live.querySelector('[data-loyalty-heading]');
    var target = restoring && opener && live && live.contains(opener) ? opener : h || live;
    if (target) { if (!target.hasAttribute('tabindex') && !/^(BUTTON|A)$/.test(target.tagName)) target.tabIndex = -1; target.focus(); }
  };
  var show = function (view, focus) {
    current = view;
    views.forEach(function (item) { item.hidden = item.getAttribute('data-loyalty-view') !== view; });
    if (view === 'member') showPanel(pname, false); else back.hidden = true;
    if (focus) { var f = focusable()[0]; if (f) f.focus(); }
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

  var fmtDate = function (v) { var d = new Date(v); return isNaN(d) ? '' : d.toLocaleDateString(document.documentElement.lang || 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }); };

  function paint(d) {
    var program = d.program || {}, cust = d.customer || {}, points = Number(cust.points || 0);
    var tiers = (program.tiers || []).slice().sort(function (a, b) { return a.threshold - b.threshold; });
    var cur = tiers.filter(function (t) { return cust.tier ? t.name === cust.tier : t.threshold <= points; }).pop();
    var next = tiers.filter(function (t) { return t.threshold > points; })[0];
    var earnRow = function (member) {
      return function (r) {
        var kind = kindOf(r), done = member && (r.done === true || r.completed === true || r.claimed === true || r.earned === true || (signedIn && kind === 'signup'));
        var value = r.label || (r.points ? '+' + num(r.points) + ' ' + (str.loyaltyPoints || '') : '');
        return asLi(row(done ? 'done' : kind, sentence(r.title || r.name), r.description ? sentence(r.description) : '', done ? (str.loyaltyEarned || '') : value, done ? 'is-done' : ''));
      };
    };
    fill('[data-loyalty-earn]', program.earn, earnRow(true));
    fill('[data-loyalty-earn-guest]', program.earn, earnRow(false));
    ['[data-loyalty-rewards]', '[data-loyalty-rewards-guest]'].forEach(function (sel) {
      var box = $(sel), member = sel.indexOf('guest') < 0;
      if (!box) return;
      box.textContent = '';
      (program.redeem || []).forEach(function (r) {
        var cost = Number(r.cost || 0), ok = member && points >= cost, left = cost - points;
        var n = row('reward', sentence(r.title || r.name), member && !ok ? String(str.loyaltyNeed || '').replace('%LEFT%', num(left)) : '', (str.loyaltyRedeem || '').replace('%COST%', num(cost)), member ? (ok ? 'is-ready' : 'is-locked') : '');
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
    ['[data-loyalty-rewards-guest]', '[data-loyalty-tiers-guest]', '[data-loyalty-earn-guest]'].forEach(function (sel) { var n = $(sel); if (n && n.previousElementSibling && n.previousElementSibling.tagName === 'H3') { n.hidden = !n.children.length; n.previousElementSibling.hidden = n.hidden; } });
    /* coupons: available vs used or expired, details toggle, Copy code with toast */
    var coupons = (cust.coupons || []).filter(function (c) { return c && c.code; });
    ['available', 'unavailable'].forEach(function (kind) {
      var list = coupons.filter(function (c) { return (!c.status || c.status === 'available') === (kind === 'available'); });
      fill('[data-loyalty-coupons="' + kind + '"]', list, function (c, i) {
        var li = el('li', 'blko-lw__coupon'), top = el('div', 'blko-lw__coupon-top'), id = 'lw-cd-' + kind + '-' + c.code.replace(/\W/g, '');
        top.appendChild(el('strong', 'blko-lw__code', c.code));
        if (kind === 'available') { var b = el('button', 'blko-lw__copy', str.loyaltyCopyCode || ''); b.type = 'button'; b.setAttribute('data-loyalty-copy-code', c.code); b.setAttribute('aria-label', (str.loyaltyCopyCode || '') + ' ' + c.code); top.appendChild(b); }
        li.appendChild(top); li.appendChild(el('p', 'blko-lw__coupon-title', sentence(c.title || c.description || '')));
        var det = el('div', 'blko-lw__coupon-det'); det.id = id; det.hidden = true;
        if (c.description) det.appendChild(el('p', null, sentence(c.description)));
        if (c.createdAt && fmtDate(c.createdAt)) det.appendChild(el('p', null, String(str.loyaltyAdded || '').replace('%DATE%', fmtDate(c.createdAt))));
        var t = el('button', 'blko-lw__more', str.loyaltyDetails || ''); t.type = 'button'; t.setAttribute('aria-expanded', 'false'); t.setAttribute('aria-controls', id); t.setAttribute('data-loyalty-more', '');
        li.appendChild(t); li.appendChild(det);
        return li;
      });
    });
    var avail = coupons.filter(function (c) { return !c.status || c.status === 'available'; }).length, cc = $('[data-loyalty-coupon-card]');
    if (cc) { cc.hidden = !avail; setText('[data-loyalty-coupon-count]', String((avail === 1 ? str.loyaltyCouponOne : str.loyaltyCouponMany) || '').replace('%COUNT%', num(avail))); }
    $$('.blko-lw__empty').forEach(function (p) { if (p.hasAttribute('data-lw-orders-empty')) return; var prev = p.previousElementSibling; p.hidden = !prev || prev.children.length > 0; });
    /* optional history from the proxy (customer.activity / history), hidden when absent */
    var acts = (cust.activity || cust.history || []).slice(0, 5), aw = $('[data-loyalty-activity-wrap]');
    fill('[data-loyalty-activity]', acts, function (a) {
      var pts = Number(a.points || a.amount || 0), li = el('li', 'blko-lw__row'), box = el('span', 'blko-lw__txt');
      box.appendChild(el('strong', null, sentence(a.title || a.description || a.action || ''))); if (a.createdAt && fmtDate(a.createdAt)) box.appendChild(el('small', null, fmtDate(a.createdAt)));
      li.appendChild(box); li.appendChild(el('span', 'blko-lw__pill ' + (pts < 0 ? 'is-neg' : 'is-pos'), (pts > 0 ? '+' : '') + num(pts)));
      return li;
    });
    if (aw) aw.hidden = !acts.length;
    setText('[data-loyalty-points]', num(points));
    var tier = $('[data-loyalty-tier]'); if (tier && cur) { tier.textContent = cur.name; tier.hidden = false; }
    setText('[data-loyalty-status]', cur ? cur.name : (str.loyaltyMember || ''));
    var pbtn = $('.blko-lw__points'); if (pbtn && !tiers.length) { pbtn.disabled = true; pbtn.classList.add('is-static'); }
    var bday = $('[data-loyalty-birthday]'), since = $('[data-loyalty-since]'), bv = cust.birthday || cust.birthDate, sv = cust.memberSince || cust.createdAt;
    if (bday && bv) { bday.querySelector('dd').textContent = fmtDate(bv) || bv; bday.hidden = false; }
    if (since && sv && fmtDate(sv)) { since.querySelector('dd').textContent = fmtDate(sv); since.hidden = false; }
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
  function referral(link) {
    if (!link) return;
    setText('[data-loyalty-referral]', link); setText('[data-loyalty-referral-profile]', link);
    $$('[data-loyalty-referral-link]').forEach(function (n) { n.hidden = false; });
    var box = $('[data-loyalty-refbox]'); if (box) box.hidden = false;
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
        .then(function (d) { referral(d && (d.link || d.url)); }).catch(function () {});
    }
  }
  var open = function (view) { lastFocus = document.activeElement; panel.hidden = false; trigger.setAttribute('aria-expanded', 'true'); load(); show(view || home(), true); };
  var close = function (refocus) { panel.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (refocus) trigger.focus(); };
  trigger.addEventListener('click', function () { panel.hidden ? open() : close(false); });
  closeButton.addEventListener('click', function () { close(true); });
  back.addEventListener('click', function () { opener = openers[pname] || null; showPanel(tab, true, true); });
  var copyText = function (text, message) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () {});
    toast(message);
  };
  root.addEventListener('click', function (event) {
    var go = event.target.closest('[data-loyalty-go]');
    if (go) { var name = go.getAttribute('data-loyalty-go'); openers[name] = go; opener = go; if (TABS.indexOf(name) > -1) { showPanel(name, false); var t = $('[data-lw-tab="' + name + '"]'); if (t) t.focus(); } else showPanel(name, true); return; }
    var tb = event.target.closest('[data-lw-tab]');
    if (tb) { showPanel(tb.getAttribute('data-lw-tab'), false); return; }
    var seg = event.target.closest('[data-lw-seg]');
    if (seg) { pickSeg(seg); return; }
    var chip = event.target.closest('[data-lw-filter]');
    if (chip) { filterOrders(chip.getAttribute('data-lw-filter')); return; }
    var more = event.target.closest('[data-loyalty-more]');
    if (more) { var open_ = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', String(open_)); document.getElementById(more.getAttribute('aria-controls')).hidden = !open_; return; }
    var code = event.target.closest('[data-loyalty-copy-code]');
    if (code) { copyText(code.getAttribute('data-loyalty-copy-code'), str.loyaltyCodeCopied || ''); return; }
    var copy = event.target.closest('[data-loyalty-copy]');
    if (copy) { var src = copy.parentNode.querySelector('code'); copyText(src ? src.textContent : '', str.loyaltyReferralCopied || ''); }
  });
  document.addEventListener('keydown', function (event) {
    if (panel.hidden) return;
    if (event.key === 'Escape') { close(true); return; }
    if (event.key === 'Tab') { var items = focusable(), index = items.indexOf(document.activeElement); if (!items.length) return; if (event.shiftKey && index === 0) { event.preventDefault(); items[items.length - 1].focus(); } else if (!event.shiftKey && index === items.length - 1) { event.preventDefault(); items[0].focus(); } }
  });
  /* arrow keys inside any tablist (footer tabs, Earn/Redeem, Available/Unavailable) */
  $$('[role="tablist"]').forEach(function (list) {
    list.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]')), i = items.indexOf(document.activeElement);
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, to = i < 0 ? null : d ? items[(i + d + items.length) % items.length] : e.key === 'Home' ? items[0] : e.key === 'End' ? items[items.length - 1] : null;
      if (!to) return; e.preventDefault(); to.focus(); to.click();
    });
  });
  function pickSeg(btn) {
    var list = btn.parentNode;
    Array.prototype.forEach.call(list.querySelectorAll('[data-lw-seg]'), function (b) {
      var on = b === btn; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      var pn = document.getElementById(b.getAttribute('aria-controls')); if (pn) pn.hidden = !on;
    });
  }
  function filterOrders(kind) {
    $$('[data-lw-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lw-filter') === kind)); });
    var shown = 0;
    $$('[data-lw-orders] > li').forEach(function (li) { var on = kind === 'all' || li.getAttribute('data-status') === kind; li.hidden = !on; if (on) shown++; });
    var e = $('[data-lw-orders-empty]'); if (e) e.hidden = shown > 0;
  }
})();
