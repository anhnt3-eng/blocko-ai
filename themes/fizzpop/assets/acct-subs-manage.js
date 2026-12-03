/* Manage subscriptions: lists the signed-in customer's plans from /apps/blocko/subscriptions and sends skip / pause / resume / update / cancel back to the same endpoint (POST JSON { action, id, ... }).
   Response shapes are the Blocko app proxy contract; fields are read tolerantly. */
(function () {
  'use strict';
  var root = document.querySelector('[data-blko-app="subscribe-manage"]'); if (!root) return;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var endpoint = root.getAttribute('data-endpoint'), tpl = $('[data-msub-tpl]'), list = $('[data-msubs-list]');
  var S = function (k) { return root.getAttribute('data-str-' + k) || ''; };
  var lang = document.documentElement.lang || undefined, cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (x) {}
  var money = function (v) {
    var n = Number(v); if (isNaN(n)) return '';
    try { return new Intl.NumberFormat(lang, { style: 'currency', currency: cfg.currency || 'USD' }).format(n); } catch (e) { return String(n); }
  };
  var fmt = function (v, long) {
    var d = new Date(v); if (isNaN(d)) return '';
    try { return d.toLocaleDateString(lang, long ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' }); } catch (e) { return d.toDateString(); }
  };
  var iso = function (v) { var d = new Date(v); return isNaN(d) ? '' : d.toISOString().slice(0, 10); };
  var post = function (body) {
    return fetch(endpoint, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('blocko'); return r.json().catch(function () { return {}; }); });
  };
  var err = $('[data-msubs-error]');
  var fail = function () { err.hidden = false; };

  var norm = function (r) {
    return {
      id: r.id || r.subscription_id, status: String(r.status || 'active').toLowerCase(),
      name: r.product_title || r.title || r.name || '', variant: r.variant_title || r.variant || '',
      image: r.image || r.image_url || '', alt: r.image_alt || r.product_title || r.title || '',
      every: r.interval_count || r.every || r.frequency || '', price: r.price, was: r.compare_at_price || r.original_price,
      next: r.next_billing_date || r.next_date || r.next_order_date || '',
      freqs: r.frequency_options || r.intervals || [], variants: r.variant_options || r.variants || [], variantId: r.variant_id
    };
  };

  function card(s) {
    var c = tpl.content.firstElementChild.cloneNode(true), q = function (sel) { return c.querySelector(sel); };
    var uid = 'msub-' + s.id, paused = s.status === 'paused', off = s.status === 'cancelled';
    c.setAttribute('aria-labelledby', uid + '-t'); q('h2').id = uid + '-t'; q('[data-msub-name]').textContent = s.name;
    q('[data-msub-variant]').textContent = s.variant ? s.variant + ' ·' : '';
    q('[data-msub-every]').textContent = s.every ? S('every').replace('%N%', s.every) + ' ·' : '';
    if (s.price != null) q('[data-msub-price]').textContent = money(s.price);
    if (s.was && Number(s.was) > Number(s.price)) { var w = q('[data-msub-was]'); w.textContent = money(s.was); w.hidden = false; }
    if (s.image) { var im = document.createElement('img'); im.src = s.image; im.alt = s.alt; im.loading = 'lazy'; im.width = 560; im.height = 736; q('[data-msub-pic]').appendChild(im); }
    var status = q('[data-msub-status]'), msg = q('[data-msub-msg]'), date = q('[data-msub-date]'), pause = q('[data-msub-pause]'), skip = q('[data-msub-skip]'), cancelBtn = q('[data-msub-cancel]'), box = q('[data-msub-confirm]');
    var paint = function () {
      status.textContent = off ? S('cancelled') : paused ? S('paused') : S('active'); status.classList.toggle('is-paused', paused || off);
      pause.textContent = paused ? S('resume') : S('pause'); skip.disabled = paused || off; pause.disabled = off; cancelBtn.hidden = off; c.classList.toggle('is-off', off);
      msg.textContent = off ? S('cancelled-msg') : paused ? S('paused-msg') : S('ships'); date.textContent = s.next && !off ? fmt(s.next, true) : '';
    };
    paint();
    /* edit form */
    var dt = q('[data-msub-dt]'); dt.value = iso(s.next); dt.id = uid + '-dt'; q('[data-msub-lbl="date"]').htmlFor = dt.id;
    if (s.freqs.length) {
      var fq = q('[data-msub-freq]'); fq.id = uid + '-fq'; q('[data-msub-lbl="freq"]').htmlFor = fq.id;
      s.freqs.forEach(function (n) { var o = document.createElement('option'); o.value = n; o.textContent = S('every').replace('%N%', n); if (String(n) === String(s.every)) o.selected = true; fq.appendChild(o); });
      q('[data-msub-freq-wrap]').hidden = false;
    }
    if (s.variants.length) {
      var fl = q('[data-msub-flavor]'); fl.id = uid + '-fl'; q('[data-msub-lbl="flavor"]').htmlFor = fl.id;
      s.variants.forEach(function (v) { var o = document.createElement('option'); o.value = v.id || v.variant_id; o.textContent = v.title || v.name || ''; if (String(o.value) === String(s.variantId)) o.selected = true; fl.appendChild(o); });
      q('[data-msub-flavor-wrap]').hidden = false;
    }
    var act = function (body) { err.hidden = true; return post(Object.assign({ id: s.id }, body)).then(function (d) { var n = d && (d.subscription || d); if (n && (n.id || n.status)) Object.assign(s, norm(Object.assign({}, s, n))); return d; }); };
    skip.addEventListener('click', function () { act({ action: 'skip' }).then(function (d) { if (!(d && (d.next_billing_date || d.next_date || (d.subscription && (d.subscription.next_billing_date || d.subscription.next_date))))) return reload(); paint(); msg.textContent = S('skipped'); }).catch(fail); });
    pause.addEventListener('click', function () { act({ action: paused ? 'resume' : 'pause' }).then(function () { paused = !paused; s.status = paused ? 'paused' : 'active'; paint(); }).catch(fail); });
    q('[data-msub-form]').addEventListener('submit', function (e) {
      e.preventDefault(); var body = { action: 'update' };
      if (dt.value) body.next_date = dt.value;
      var f = q('[data-msub-freq]'), v = q('[data-msub-flavor]');
      if (!q('[data-msub-freq-wrap]').hidden) body.interval_count = Number(f.value);
      if (!q('[data-msub-flavor-wrap]').hidden) body.variant_id = v.value;
      act(body).then(function () { reload(); }).catch(fail);
    });
    var toggle = function (open) { box.hidden = !open; cancelBtn.setAttribute('aria-expanded', String(open)); };
    cancelBtn.setAttribute('aria-controls', uid + '-cx'); box.id = uid + '-cx';
    cancelBtn.addEventListener('click', function () { toggle(box.hidden); });
    q('[data-msub-keep]').addEventListener('click', function () { toggle(false); cancelBtn.focus(); });
    q('[data-msub-do-cancel]').addEventListener('click', function () {
      var why = q('[data-msub-why]:checked'); toggle(false);
      act({ action: 'cancel', reason: why ? why.value : '' }).then(function () { off = true; s.status = 'cancelled'; paint(); }).catch(fail);
    });
    $$why(c, uid);
    return c;
  }
  function $$why(c, uid) { Array.prototype.forEach.call(c.querySelectorAll('[data-msub-why]'), function (r) { r.name = uid + '-why'; }); }

  function draw(rows) {
    list.textContent = ''; $('[data-msubs-loading]').hidden = true;
    var subs = rows.map(norm), live = subs.filter(function (s) { return s.status !== 'cancelled'; });
    $('[data-msubs-empty]').hidden = live.length > 0; $('[data-msubs-sum]').hidden = !live.length;
    if (!live.length) return;
    subs.forEach(function (s) { list.appendChild(card(s)); });
    $('[data-msubs-count]').textContent = live.filter(function (s) { return s.status === 'active'; }).length;
    var soon = live.filter(function (s) { return s.status === 'active' && s.next; }).map(function (s) { return new Date(s.next); }).sort(function (a, b) { return a - b; })[0];
    $('[data-msubs-next]').textContent = soon ? fmt(soon) : '-';
    var saved = 0; live.forEach(function (s) { if (s.was && s.price != null) saved += Number(s.was) - Number(s.price); });
    if (saved > 0) { $('[data-msubs-saved]').textContent = money(saved); $('[data-msubs-saved-wrap]').hidden = false; }
  }
  function reload() {
    return fetch(endpoint, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('blocko'); return r.json(); })
      .then(function (d) { draw(Array.isArray(d) ? d : (d && (d.subscriptions || d.items || d.data)) || []); })
      .catch(function () { $('[data-msubs-loading]').hidden = true; fail(); });
  }
  if (!endpoint) { $('[data-msubs-loading]').hidden = true; fail(); return; }
  reload();
})();
