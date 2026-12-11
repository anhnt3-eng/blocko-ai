/* Velmae phase 2 (group c): fills program blocks from the Blocko proxy.
   [data-vm-c-feed="loyalty"]  GET /apps/blocko/loyalty  -> {connected, program:{earn,redeem,tiers}, customer:{points,tier}|null}
   [data-vm-c-feed="referral"] GET /apps/blocko/referral -> {connected, programs, link, invited, ordered, earned}
   [data-vm-c-feed="locator"]  GET /apps/blocko/locator  -> {connected, stores:[{name,address,city,state,zip,hours,phone}]}
   Each root keeps skeletons (aria-busy) until data and hides its data parts on error or empty.
   On *.shopifycdn.com (Canvas preview) the proxy is unreachable: skeletons stay so the layout still reads. */
(function () {
  'use strict';
  var preview = /shopifycdn\.com$/.test(location.hostname);
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var all = function (root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
  var hide = function (n) { n.hidden = true; n.style.display = 'none'; };
  var done = function (root) {
    all(root, '[data-vm-skel]').forEach(function (n) { n.remove(); });
    all(root, '[aria-busy]').forEach(function (n) { n.removeAttribute('aria-busy'); });
    root.removeAttribute('aria-busy');
  };
  var load = function (root, ok) {
    var url = root.getAttribute('data-endpoint');
    if (!url) { done(root); return; }
    fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('blocko'); return r.json(); })
      .then(function (d) { done(root); ok(d || {}); })
      .catch(function () { if (preview) return; done(root); ok({ connected: false }); });
  };
  var fmt = function (s, o) { return String(s || '').replace(/__(\w+)__/g, function (m, k) { return o[k] != null ? o[k] : m; }); };

  all(document, '[data-vm-c-feed="loyalty"]').forEach(function (root) {
    load(root, function (d) {
      var list = root.querySelector('[data-vm-feed-rewards]');
      var rewards = d.connected !== false && d.program && Array.isArray(d.program.redeem) ? d.program.redeem : [];
      if (list) {
        if (!rewards.length) {
          all(root, '[data-vm-feed-group]').forEach(hide);
          all(root, '[data-vm-feed-jump]').forEach(hide);
        } else {
          var label = list.getAttribute('data-points-label') || '__n__';
          rewards.forEach(function (r) {
            var li = el('li', 'blko-vm-p7-reward');
            li.appendChild(el('h3', 'blko-vm-h3', r.title));
            li.appendChild(el('p', 'blko-vm-small', fmt(label, { n: r.cost })));
            list.appendChild(li);
          });
        }
      }
      var bal = root.querySelector('[data-vm-feed-balance]');
      if (bal) {
        if (d.connected === false || !d.customer) { hide(bal); }
        else {
          var p = bal.querySelector('[data-vm-feed-points]'), t = bal.querySelector('[data-vm-feed-tier]');
          if (p) p.textContent = d.customer.points;
          if (t) { if (d.customer.tier) t.textContent = d.customer.tier; else if (t.parentNode) hide(t.parentNode); }
        }
      }
    });
  });

  all(document, '[data-vm-c-feed="referral"]').forEach(function (root) {
    load(root, function (d) {
      var share = root.querySelector('blko-vm-refer-share');
      if (d.connected === false || !d.link || !share) { hide(root); return; }
      var input = share.querySelector('input');
      if (input) input.value = d.link;
      share.setAttribute('data-url', d.link);
      share.hidden = false;
    });
  });

  all(document, '[data-vm-c-feed="locator"]').forEach(function (root) {
    load(root, function (d) {
      var stores = d.connected !== false && Array.isArray(d.stores) ? d.stores : [];
      var list = root.querySelector('[data-vm-feed-stores]');
      if (!stores.length || !list) {
        all(root, '[data-vm-feed-band]').forEach(hide);
        all(root, '[data-vm-feed-cta]').forEach(hide);
        return;
      }
      var dir = list.getAttribute('data-directions') || '';
      var dirTo = list.getAttribute('data-directions-to') || '';
      stores.forEach(function (s) {
        var li = el('li', 'blko-vm-care-panel');
        li.appendChild(el('h3', 'blko-vm-h3', s.name));
        var place = [s.city, s.state].filter(Boolean).join(', ');
        if (place) li.appendChild(el('p', 'blko-vm-small', place));
        var line2 = [[s.city, s.state].filter(Boolean).join(', '), s.zip].filter(Boolean).join(' ');
        if (s.address || line2) {
          var addr = el('address');
          if (s.address) addr.appendChild(document.createTextNode(s.address));
          if (s.address && line2) addr.appendChild(document.createElement('br'));
          if (line2) addr.appendChild(document.createTextNode(line2));
          li.appendChild(addr);
        }
        if (s.hours) li.appendChild(el('p', null, s.hours));
        if (s.phone) li.appendChild(el('p', null, s.phone));
        var q = [s.name, s.address, s.city, s.state, s.zip].filter(Boolean).join(' ');
        var a = el('a', 'blko-vm-link', dir + ' ');
        a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
        a.appendChild(el('span', 'blko-vm-visually-hidden', fmt(dirTo, { name: s.name })));
        li.appendChild(a);
        list.appendChild(li);
      });
    });
  });
})();
