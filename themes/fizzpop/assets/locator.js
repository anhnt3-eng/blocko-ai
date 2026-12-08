/* Store locator: Leaflet map + card list. Data: <script type="application/json" data-loc-data> */
(function () {
  'use strict';
  var root = document.querySelector('[data-loc-map]');
  if (!root || !window.L) return;
  var $ = function (s) { return root.querySelector(s); };
  var stores;
  try { stores = JSON.parse($('[data-loc-data]').textContent); } catch (e) { stores = []; }
  var list = $('[data-loc-list]'), cnt = $('[data-loc-count]'), empty = $('[data-loc-empty]'),
      msg = $('[data-loc-msg]'), input = $('#loc-q'), geoBtn = $('[data-loc-geo]');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var map = L.map($('[data-loc-map-el]'), { scrollWheelZoom: false, zoomControl: true }).setView([39.5, -98.35], 4);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19
  }).addTo(map);

  var items = {}, user = null, activeId = null;
  var icon = function (on) { return L.divIcon({ className: 'blko-pin' + (on ? ' is-active' : ''), html: '<span></span>', iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -18] }); };

  stores.forEach(function (s) {
    var li = document.createElement('li');
    li.className = 'blko-store';
    li.setAttribute('data-id', s.id);
    li.setAttribute('data-q', [s.name, s.city, s.state, s.zip, s.street].join(' ').toLowerCase());
    li.innerHTML =
      '<div class="blko-store__head"><h3 class="blko-store__name">' + esc(s.name) + '</h3><span class="blko-store__type">' + esc(s.type) + '</span></div>' +
      '<p class="blko-store__meta">' + esc(s.street) + ', ' + esc(s.city) + ', ' + esc(s.state) + ' ' + esc(s.zip) + ' <span class="blko-store__dist" data-dist></span></p>' +
      '<p class="blko-store__meta"><strong>' + esc(s.hours) + '</strong></p>' +
      '<p class="blko-store__meta">Carries: ' + esc(s.lines) + '</p>' +
      '<div class="blko-store__actions">' +
      '<a class="blko-btn blko-btn--sm" href="https://www.google.com/maps/dir/?api=1&destination=' + s.lat + ',' + s.lng + '" target="_blank" rel="noopener" data-track="cta-locator-directions">Directions<span class="blko-sr"> to ' + esc(s.name) + '</span></a>' +
      '<button class="blko-btn blko-btn--ghost blko-btn--sm" type="button" data-show data-track="cta-locator-show">Show on map<span class="blko-sr">: ' + esc(s.name) + '</span></button></div>';
    var marker = L.marker([s.lat, s.lng], { icon: icon(false), title: s.name, keyboard: true })
      .bindPopup('<strong>' + esc(s.name) + '</strong>' + esc(s.street) + '<br>' + esc(s.city) + ', ' + esc(s.state) + ' ' + esc(s.zip) + '<br>' + esc(s.hours) + '<br>Carries: ' + esc(s.lines))
      .addTo(map);
    marker.on('click', function () { activate(s.id, false); li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); });
    li.querySelector('[data-show]').addEventListener('click', function () { activate(s.id, true); });
    li.addEventListener('click', function (e) { if (!e.target.closest('a,button')) activate(s.id, true); });
    list.appendChild(li);
    items[s.id] = { s: s, li: li, marker: marker, visible: true, dist: null };
  });

  function activate(id, fly) {
    var it = items[id]; if (!it) return;
    if (activeId && items[activeId]) {
      items[activeId].li.classList.remove('is-active'); items[activeId].li.removeAttribute('aria-current');
      items[activeId].marker.setIcon(icon(false));
    }
    activeId = id;
    it.li.classList.add('is-active'); it.li.setAttribute('aria-current', 'true');
    it.marker.setIcon(icon(true));
    if (fly) {
      if (reduce) map.setView([it.s.lat, it.s.lng], 12, { animate: false });
      else map.flyTo([it.s.lat, it.s.lng], 12, { duration: 0.8 });
      it.marker.openPopup();
    }
  }

  function miles(a, b, c, d) {
    var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2);
    var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y;
    return 3958.8 * 2 * Math.asin(Math.sqrt(h));
  }

  function render(fit) {
    var q = input.value.trim().toLowerCase(), n = 0, pts = [];
    Object.keys(items).forEach(function (id) {
      var it = items[id], hit = !q || it.li.getAttribute('data-q').indexOf(q) > -1;
      it.visible = hit; it.li.hidden = !hit;
      if (hit) { n++; pts.push([it.s.lat, it.s.lng]); if (!map.hasLayer(it.marker)) it.marker.addTo(map); }
      else map.removeLayer(it.marker);
    });
    cnt.textContent = n + (n === 1 ? ' store found' : ' stores found');
    empty.hidden = n > 0;
    if (activeId && !items[activeId].visible) { items[activeId].li.classList.remove('is-active'); items[activeId].li.removeAttribute('aria-current'); activeId = null; }
    if (fit && pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: n === 1 ? 11 : 6, animate: !reduce });
  }

  function sortByDistance() {
    var arr = Object.keys(items).map(function (id) { return items[id]; });
    arr.forEach(function (it) {
      it.dist = miles(user[0], user[1], it.s.lat, it.s.lng);
      it.li.querySelector('[data-dist]').textContent = '(' + Math.round(it.dist).toLocaleString('en-US') + ' mi away)';
    });
    arr.sort(function (a, b) { return a.dist - b.dist; }).forEach(function (it) { list.appendChild(it.li); });
  }

  function say(t) { msg.textContent = t; msg.hidden = !t; }

  $('form').addEventListener('submit', function (e) { e.preventDefault(); render(true); });
  input.addEventListener('input', function () { render(true); });

  geoBtn.addEventListener('click', function () {
    if (!navigator.geolocation) { say('Location is not available in this browser. Search by city or zip instead.'); return; }
    say('Finding stores near you...');
    navigator.geolocation.getCurrentPosition(function (p) {
      user = [p.coords.latitude, p.coords.longitude];
      sortByDistance();
      var first = list.querySelector('li:not([hidden])');
      say('Sorted by distance from you.');
      if (first) { activate(first.getAttribute('data-id'), true); list.scrollTop = 0; }
    }, function () {
      say('We could not get your location. Allow location access, or search by city or zip instead.');
    }, { timeout: 10000, maximumAge: 300000 });
  });

  render(true);
  setTimeout(function () { map.invalidateSize(); render(true); }, 200);
})();
