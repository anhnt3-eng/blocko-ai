/* Store locator: Leaflet map + card list.
   Data: <script type="application/json" data-loc-data> filled from the store_location metaobject (name, type, address, city, lat, lng, hours, phone, carries).
   When that list is empty the data-endpoint (/apps/blocko/locator) is read instead (array or stores|locations|items). Text comes from <script data-loc-strings>. */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var root = document.querySelector('[data-loc-map]');
  if (!root || !window.L) return;
  var $ = function (s) { return root.querySelector(s); };
  var S = {};
  try { S = JSON.parse($('[data-loc-strings]').textContent); } catch (e) {}
  var list = $('[data-loc-list]'), cnt = $('[data-loc-count]'), empty = $('[data-loc-empty]'), msg = $('[data-loc-msg]'), input = $('#loc-q'), geoBtn = $('[data-loc-geo]');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var map = L.map($('[data-loc-map-el]'), { scrollWheelZoom: false, zoomControl: true }).setView([20, 0], 2);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }).addTo(map);
  var items = {}, user = null, activeId = null;
  var icon = function (on) { return L.divIcon({ className: 'blko-pin' + (on ? ' is-active' : ''), html: '<span></span>', iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -18] }); };
  var fmt = function (tpl, n) { return String(tpl || '').replace('%COUNT%', n); };

  function add(s, i) {
    s.id = s.id || ('s' + i);
    s.lat = parseFloat(s.lat); s.lng = parseFloat(s.lng);
    if (isNaN(s.lat) || isNaN(s.lng) || (!s.lat && !s.lng)) return;
    var addr = [s.address || s.street, s.city, s.state, s.zip].filter(Boolean).join(', ');
    var li = document.createElement('li');
    li.className = 'blko-store';
    li.setAttribute('data-id', s.id);
    li.setAttribute('data-q', [s.name, s.address || s.street, s.city, s.state, s.zip, s.type].join(' ').toLowerCase());
    li.innerHTML =
      '<div class="blko-store__head"><h3 class="blko-store__name">' + esc(s.name) + '</h3>' + (s.type ? '<span class="blko-store__type">' + esc(s.type) + '</span>' : '') + '</div>' +
      '<p class="blko-store__meta">' + esc(addr) + ' <span data-dist></span></p>' +
      (s.hours ? '<p class="blko-store__meta"><strong>' + esc(s.hours) + '</strong></p>' : '') +
      (s.phone ? '<p class="blko-store__meta"><a href="tel:' + esc(s.phone) + '">' + esc(s.phone) + '</a></p>' : '') +
      (s.carries ? '<p class="blko-store__meta">' + esc(S.carries) + ' ' + esc(s.carries) + '</p>' : '') +
      '<div class="blko-store__actions">' +
      '<a class="blko-btn blko-btn--sm" href="https://www.google.com/maps/dir/?api=1&destination=' + (addr ? encodeURIComponent(addr) : s.lat + ',' + s.lng) + '" target="_blank" rel="noopener" data-track="cta-locator-directions">' + esc(S.directions) + '<span class="blko-sr"> ' + esc(s.name) + '</span></a>' +
      '<button class="blko-btn blko-btn--ghost blko-btn--sm" type="button" data-show data-track="cta-locator-show">' + esc(S.show) + '<span class="blko-sr">: ' + esc(s.name) + '</span></button></div>';
    var marker = L.marker([s.lat, s.lng], { icon: icon(false), title: s.name, keyboard: true })
      .bindPopup('<strong>' + esc(s.name) + '</strong><br>' + esc(addr) + (s.hours ? '<br>' + esc(s.hours) : ''))
      .addTo(map);
    marker.on('click', function () { activate(s.id, false); li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); });
    li.querySelector('[data-show]').addEventListener('click', function () { activate(s.id, true); });
    li.addEventListener('click', function (e) { if (!e.target.closest('a,button')) activate(s.id, true); });
    list.appendChild(li);
    items[s.id] = { s: s, li: li, marker: marker, visible: true, dist: null };
  }

  function activate(id, fly) {
    var it = items[id]; if (!it) return;
    if (activeId && items[activeId]) { items[activeId].li.classList.remove('is-active'); items[activeId].li.removeAttribute('aria-current'); items[activeId].marker.setIcon(icon(false)); }
    activeId = id;
    it.li.classList.add('is-active'); it.li.setAttribute('aria-current', 'true'); it.marker.setIcon(icon(true));
    if (fly) { if (reduce) map.setView([it.s.lat, it.s.lng], 12, { animate: false }); else map.flyTo([it.s.lat, it.s.lng], 12, { duration: 0.8 }); it.marker.openPopup(); }
  }
  function miles(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2), h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 3958.8 * 2 * Math.asin(Math.sqrt(h)); }

  function render(fit) {
    var q = input.value.trim().toLowerCase(), n = 0, pts = [];
    Object.keys(items).forEach(function (id) {
      var it = items[id], hit = !q || it.li.getAttribute('data-q').indexOf(q) > -1;
      it.visible = hit; it.li.hidden = !hit;
      if (hit) { n++; pts.push([it.s.lat, it.s.lng]); if (!map.hasLayer(it.marker)) it.marker.addTo(map); } else map.removeLayer(it.marker);
    });
    cnt.textContent = fmt(n === 1 ? S.found_one : S.found, n);
    empty.hidden = n > 0;
    if (activeId && !items[activeId].visible) { items[activeId].li.classList.remove('is-active'); items[activeId].li.removeAttribute('aria-current'); activeId = null; }
    if (fit && pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: n === 1 ? 11 : 6, animate: !reduce });
  }
  function say(t) { msg.textContent = t; msg.hidden = !t; }
  function sortByDistance() {
    var arr = Object.keys(items).map(function (id) { return items[id]; });
    arr.forEach(function (it) { it.dist = miles(user[0], user[1], it.s.lat, it.s.lng); it.li.querySelector('[data-dist]').textContent = '(' + Math.round(it.dist).toLocaleString() + ' ' + (S.miles || '') + ')'; });
    arr.sort(function (a, b) { return a.dist - b.dist; }).forEach(function (it) { list.appendChild(it.li); });
  }

  $('form').addEventListener('submit', function (e) { e.preventDefault(); render(true); });
  input.addEventListener('input', function () { render(true); });
  geoBtn.addEventListener('click', function () {
    if (!navigator.geolocation) { say(S.geo_unavailable); return; }
    say(S.geo_finding);
    navigator.geolocation.getCurrentPosition(function (p) {
      user = [p.coords.latitude, p.coords.longitude]; sortByDistance();
      var first = list.querySelector('li:not([hidden])');
      say(S.geo_sorted);
      if (first) { activate(first.getAttribute('data-id'), true); list.scrollTop = 0; }
    }, function () { say(S.geo_denied); }, { timeout: 10000, maximumAge: 300000 });
  });

  function start(stores) { stores.forEach(add); render(true); setTimeout(function () { map.invalidateSize(); render(true); }, 200); }
  var local = [];
  try { local = JSON.parse($('[data-loc-data]').textContent); } catch (e) {}
  if (local.length) start(local);
  else {
    start([]);
    bfetch(root.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { var a = d && (Array.isArray(d) ? d : d.stores || d.locations || d.items); if (a && a.length) start(a); })
      .catch(function () {});
  }
})();
