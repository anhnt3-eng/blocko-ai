/* fizzpop local wishlist. Liquid replaces this store with /apps/blocko/wishlist. */
(function () {
  'use strict';
  var key = 'blko-wishlist', data = [], catalog = [];
  function load() { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} data = v; update(); renderPage(); }
  function update() { document.querySelectorAll('[data-wishlist-count]').forEach(function (el) { el.textContent = data.length; el.hidden = !data.length; }); document.querySelectorAll('[data-wishlist]').forEach(function (b) { var on = data.indexOf(b.getAttribute('data-wishlist')) > -1; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + (b.getAttribute('data-wishlist') || 'item') + (on ? ' from wishlist' : ' to wishlist')); }); }
  function ratingHTML(p) { if (!p.rating) return ''; var n = Number(p.reviews).toLocaleString('en-US'); return '<p class="blko-pcard__rating" data-blko-mock><span class="blko-pcard__stars" style="--r:' + p.rating + '" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span><strong aria-hidden="true">' + p.rating + '</strong><span aria-hidden="true">(' + n + ')</span><span class="blko-sr">Rated ' + p.rating + ' out of 5, ' + n + ' reviews</span></p>'; }
  function card(p, saved) {
    var on = data.indexOf(p.slug) > -1 || saved;
    var t = p.title.replace(/"/g, '&quot;'), fl = (p.flavor_token || '--flavor-pack').replace('--flavor-', '');
    return '<article class="blko-pcard" data-flavor="' + fl + '" data-blko-mock>' +
      '<a class="blko-pcard__media" href="' + (p.type === 'variety' ? 'product-bundle.html?h=' : 'product.html?h=') + encodeURIComponent(p.handle) + '" tabindex="-1" aria-hidden="true"><img src="../assets/' + p.image + '" alt="" width="560" height="736" loading="lazy"></a>' +
      '<div class="blko-pcard__body"><h2 class="blko-pcard__title"><a href="' + (p.type === 'variety' ? 'product-bundle.html?h=' : 'product.html?h=') + encodeURIComponent(p.handle) + '">' + p.title + '</a></h2>' + ratingHTML(p) +
      '<p class="blko-pcard__note">' + (p.blurb || '') + '</p>' +
      '<div class="blko-pcard__row"><p class="blko-pcard__price">$' + Number(p.price).toFixed(2) + '<small>' + (p.pack || '12 pack') + '</small></p>' +
      '<button class="blko-btn blko-btn--sm" type="button" data-add="' + p.handle + '" data-title="' + t + '" data-pack="' + (p.pack || '12 pack') + '" data-price="' + p.price + '" data-img="../assets/' + p.image + '">Add to cart</button></div>' +
      (saved ? '<button class="blko-pcard__remove" type="button" data-wishlist="' + p.slug + '" aria-label="Remove ' + t + ' from wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>Remove</button>' : '') + '</div>' +
      '<button class="blko-wishlist-heart" type="button" data-wishlist="' + p.slug + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' + t + ' from' : 'Add ' + t + ' to') + ' wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg></button></article>';
  }
  function activate(state) { document.querySelectorAll('.blko-wishlist-state[data-blko-state]').forEach(function (el) { el.classList.toggle('is-active', el.getAttribute('data-blko-state') === state); }); }
  function renderPage() { var root = document.querySelector('[data-blko-wishlist-page]'); if (!root || !catalog.length) return; var requested = new URLSearchParams(location.search).get('state'); var state = requested || (data.length ? 'member' : 'empty'); activate(state); var grid = root.querySelector('[data-wishlist-grid]'), emptyGrid = root.querySelector('[data-wishlist-bestsellers]'); var MOCK = ['classic-grape', 'cream-soda', 'vintage-cola', 'strawberry-vanilla']; var list = (state === 'member' && !data.length) ? MOCK : data; if (grid) grid.innerHTML = list.map(function (slug) { return catalog.filter(function (p) { return p.slug === slug; })[0]; }).filter(Boolean).map(function (p) { return card(p, true); }).join('') || '<p>No saved items yet.</p>'; var recs = catalog.filter(function (p) { return list.indexOf(p.slug) < 0; }).slice(0, 4).map(function (p) { return card(p, false); }).join(''); if (emptyGrid) emptyGrid.innerHTML = recs; var recGrid = root.querySelector('[data-wishlist-recs]'); if (recGrid) recGrid.innerHTML = recs; }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-wishlist]'); if (!b) return; e.preventDefault(); var slug = b.getAttribute('data-wishlist'), next = load(), i = next.indexOf(slug); if (i > -1) next.splice(i, 1); else next.push(slug); save(next); });
  data = load(); update();
  fetch('../catalog.json').then(function (r) { return r.json(); }).then(function (json) { catalog = (json.products || []).concat(json.variety_packs || []); renderPage(); }).catch(function () { renderPage(); });
})();
