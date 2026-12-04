/* Account pages: login/recover toggle, "Order again", Blocko loyalty + subscriptions summaries (/apps/blocko/loyalty, /apps/blocko/subscriptions). No mock data. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (n) { try { return Number(n).toLocaleString(document.documentElement.lang || undefined); } catch (e) { return String(n); } };
  var fmtDate = function (v) {
    var d = new Date(v); if (isNaN(d)) return '';
    try { return d.toLocaleDateString(document.documentElement.lang || undefined, { month: 'short', day: 'numeric' }); } catch (e) { return d.toDateString(); }
  };
  var getJson = function (url) {
    return fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error('blocko'); return r.json(); });
  };

  /* login <-> recover (both forms are server-rendered; without JS the recover card is shown via noscript) */
  var login = $('[data-acct-login]'), recover = $('[data-acct-recover]');
  if (login && recover) {
    var view = function (which, focus) {
      var rec = which === 'recover';
      recover.hidden = !rec; login.hidden = rec;
      if (focus) { var f = $(rec ? '#recover-email' : '#login-email'); if (f) f.focus(); }
    };
    $$('[data-acct-show]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); view(a.getAttribute('data-acct-show'), true); history.replaceState(null, '', '#' + a.getAttribute('data-acct-show')); }); });
    if (location.hash === '#recover' || $('[data-acct-recover] .blko-alert')) view('recover', false);
  }

  /* order again: add every purchasable line back to the cart */
  var re = $('[data-acct-reorder]');
  if (re) re.addEventListener('click', function (e) {
    var items = []; try { items = JSON.parse(re.getAttribute('data-acct-reorder')); } catch (x) {}
    if (!items.length || !window.BlkoCart) return;
    e.preventDefault(); window.BlkoCart.add(items);
  });

  /* loyalty card + stat */
  var loy = $('[data-blko-app="acct-loyalty"]');
  if (loy) getJson(loy.getAttribute('data-endpoint')).then(function (d) {
    if (!d || d.connected === false || !d.customer) return;
    var program = d.program || {}, cust = d.customer || {}, points = Number(cust.points || 0);
    $$('[data-acct-points]').forEach(function (x) { x.textContent = num(points); });
    var stat = $('[data-acct-stat="points"]'); if (stat) stat.hidden = false;
    var tier = $('[data-acct-tier]', loy); if (tier && cust.tier) { tier.textContent = cust.tier; tier.hidden = false; }
    var tiers = (program.tiers || []).slice().sort(function (a, b) { return a.threshold - b.threshold; });
    var next = tiers.filter(function (t) { return t.threshold > points; })[0], bar = $('.blko-lw__bar', loy), note = $('[data-acct-next]', loy);
    if (next && bar && note) {
      var pct = Math.min(100, Math.round(points / next.threshold * 100));
      $('[data-acct-progress]', loy).style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct); bar.hidden = false;
      note.textContent = next.name + ' · ' + num(next.threshold - points) + ' / ' + num(next.threshold); note.hidden = false;
    }
    loy.hidden = false;
  }).catch(function () {});

  /* subscriptions card + stat */
  var subs = $('[data-blko-app="acct-subs"]');
  if (subs && !subs.getAttribute('data-endpoint')) subs.hidden = true;
  else if (subs) getJson(subs.getAttribute('data-endpoint')).then(function (d) {
    var rows = Array.isArray(d) ? d : (d && (d.subscriptions || d.items || d.data)) || [];
    rows = rows.filter(function (r) { return String(r.status || 'active').toLowerCase() !== 'cancelled'; });
    if (!rows.length) return;
    var list = $('[data-acct-subs-list]', subs); list.textContent = '';
    var every = subs.getAttribute('data-str-every') || '', nextLbl = subs.getAttribute('data-str-next') || '', pausedLbl = subs.getAttribute('data-str-paused') || '', soonest = null;
    rows.forEach(function (r) {
      var when = r.next_billing_date || r.next_date || r.next_order_date || '';
      var n = r.interval_count || r.every || r.frequency;
      var card = document.createElement('div'); card.className = 'blko-od-card';
      var h = document.createElement('h3'); h.textContent = r.product_title || r.title || r.name || ''; card.appendChild(h);
      var p = document.createElement('p'), bits = [];
      if (n) bits.push(every.replace('%N%', n));
      if (String(r.status || '').toLowerCase() === 'paused') bits.push(pausedLbl); else if (when) { bits.push(nextLbl + ' ' + fmtDate(when)); var t = new Date(when); if (!isNaN(t) && (!soonest || t < soonest)) soonest = t; }
      p.textContent = bits.join(' · '); card.appendChild(p); list.appendChild(card);
    });
    $('[data-blko-state="subscribed"]', subs).hidden = false; $('[data-blko-state="none"]', subs).hidden = true;
    if (soonest) { var s = $('[data-acct-next-box]'); if (s) { s.textContent = fmtDate(soonest); $('[data-acct-stat="next"]').hidden = false; } }
  }).catch(function () {});
})();
/* theme sign-in page: keep ?return_to (store path only), show a field error instead of an empty submit */
(function () {
  var f = document.querySelector('[data-acct-email]'); if (!f) return;
  var r = new URLSearchParams(location.search).get('return_to');
  if (r && r.charAt(0) === '/' && r.charAt(1) !== '/') f.querySelector('[data-acct-return]').value = r;
  var i = f.querySelector('input[type=email]'), er = f.querySelector('.blko-field__err');
  f.addEventListener('submit', function (e) { var bad = !i.value || !i.checkValidity(); i.setAttribute('aria-invalid', String(bad)); er.hidden = !bad; if (bad) { e.preventDefault(); i.focus(); } });
  i.addEventListener('input', function () { if (!er.hidden && i.checkValidity()) { er.hidden = true; i.setAttribute('aria-invalid', 'false'); } });
})();
