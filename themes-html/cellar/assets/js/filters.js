/* collection: filter drawer (apply on button, never on change), sort, active chips, pagination, ?c= collection switch. */
(function () {
  var root = document.querySelector('[data-blko-block="collection-grid"]');
  if (!root) return;
  var COLLECTIONS = {
    'gift-of-glow': { title: 'Gift of Glow', intro: 'Formulas and sets chosen for giving.' },
    'impact': { title: 'Impact', intro: 'The serum, essence and cleanser, with the sets and perfume oil made around them.' },
    'sets': { title: 'Sets', intro: 'Formulas together in one box.' },
    'the-holiday-shop-2026': { title: 'The Holiday Shop 2026', intro: 'The season’s selection.' },
    'travel': { title: 'Travel', intro: 'Small sizes for trial and travel.' }
  };
  var PAGE_SIZE = 6;
  var params = new URLSearchParams(location.search);
  var handle = COLLECTIONS[params.get('c')] ? params.get('c') : 'impact';
  var grid = root.querySelector('[data-grid]');
  var cards = Array.prototype.slice.call(grid.children);
  var details = root.querySelector('[data-filter]');
  var typeBoxes = Array.prototype.slice.call(root.querySelectorAll('input[name="type"]'));
  var priceBoxes = Array.prototype.slice.call(root.querySelectorAll('input[name="price"]'));
  var sortSel = root.querySelector('[data-sort]');
  var countEl = root.querySelector('[data-count]');
  var chipsEl = root.querySelector('[data-chips]');
  var showBtn = root.querySelector('[data-show]');
  var clearAll = root.querySelectorAll('[data-clear-all]');
  var pager = root.querySelector('[data-pager]');
  var empty = root.querySelector('[data-none]');
  var applied = { type: [], price: [] };
  var sort = 'featured';
  var page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  cards.forEach(function (c, i) { c._i = i; });
  function inCollection(c) { return c.getAttribute('data-collections').split(' ').indexOf(handle) > -1; }
  function inPrice(c, vals) {
    if (!vals.length) return true;
    var p = parseFloat(c.getAttribute('data-price'));
    return vals.some(function (v) { var b = priceBoxes.filter(function (x) { return x.value === v; })[0]; return p >= parseFloat(b.getAttribute('data-min')) && p < parseFloat(b.getAttribute('data-max')); });
  }
  function match(c, sel) {
    return inCollection(c) && (!sel.type.length || sel.type.indexOf(c.getAttribute('data-type')) > -1) && inPrice(c, sel.price);
  }
  function pending() {
    return { type: typeBoxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }), price: priceBoxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }) };
  }
  function refreshFacets() {
    var sel = pending();
    typeBoxes.forEach(function (b) {
      var n = cards.filter(function (c) { return match(c, { type: [b.value], price: sel.price }); }).length;
      b.closest('label').querySelector('small').textContent = n;
      b.disabled = n === 0 && !b.checked;
    });
    priceBoxes.forEach(function (b) {
      var n = cards.filter(function (c) { return match(c, { type: sel.type, price: [b.value] }); }).length;
      b.closest('label').querySelector('small').textContent = n;
      b.disabled = n === 0 && !b.checked;
    });
    var total = cards.filter(function (c) { return match(c, sel); }).length;
    showBtn.textContent = 'Show ' + total + (total === 1 ? ' product' : ' products');
  }
  function renderChips() {
    var out = [];
    applied.type.forEach(function (v) { out.push(['type', v, v]); });
    applied.price.forEach(function (v) { var b = priceBoxes.filter(function (x) { return x.value === v; })[0]; out.push(['price', v, b.getAttribute('data-label')]); });
    chipsEl.innerHTML = '';
    out.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-chip', o[0] + ':' + o[1]);
      b.innerHTML = '<span></span><svg class="blko-icon" aria-hidden="true"><use href="#i-close"/></svg><span class="blko-sr"> Remove filter</span>';
      b.firstChild.textContent = o[2];
      chipsEl.appendChild(b);
    });
    clearAll.forEach(function (c) { c.hidden = out.length === 0; });
  }
  function sorted(list) {
    var l = list.slice();
    if (sort === 'price-asc') l.sort(function (a, b) { return a.getAttribute('data-price') - b.getAttribute('data-price'); });
    else if (sort === 'price-desc') l.sort(function (a, b) { return b.getAttribute('data-price') - a.getAttribute('data-price'); });
    else if (sort === 'title') l.sort(function (a, b) { return a.getAttribute('data-title').localeCompare(b.getAttribute('data-title')); });
    else l.sort(function (a, b) { return a._i - b._i; });
    return l;
  }
  function render() {
    var list = sorted(cards.filter(function (c) { return match(c, applied); }));
    var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    page = Math.min(page, pages);
    cards.forEach(function (c) { c.hidden = true; });
    list.forEach(function (c, i) { grid.appendChild(c); c.hidden = !(i >= (page - 1) * PAGE_SIZE && i < page * PAGE_SIZE); });
    countEl.textContent = list.length + (list.length === 1 ? ' product' : ' products');
    empty.hidden = list.length > 0;
    var from = list.length ? (page - 1) * PAGE_SIZE + 1 : 0, to = Math.min(page * PAGE_SIZE, list.length);
    var html = '<p class="blko-meta blko-pager__count">Showing ' + from + ' to ' + to + ' of ' + list.length + '</p>';
    if (pages > 1) {
      html += '<a href="collection.html?page=' + Math.max(1, page - 1) + '" data-page="' + Math.max(1, page - 1) + '"' + (page === 1 ? ' aria-disabled="true" tabindex="-1"' : '') + ' aria-label="Previous page"><svg class="blko-icon" aria-hidden="true"><use href="#i-prev"/></svg></a>';
      for (var p = 1; p <= pages; p++) html += '<a href="collection.html?page=' + p + '" data-page="' + p + '"' + (p === page ? ' aria-current="page"' : '') + '>' + p + '</a>';
      html += '<a href="collection.html?page=' + Math.min(pages, page + 1) + '" data-page="' + Math.min(pages, page + 1) + '"' + (page === pages ? ' aria-disabled="true" tabindex="-1"' : '') + ' aria-label="Next page"><svg class="blko-icon" aria-hidden="true"><use href="#i-next"/></svg></a>';
    }
    pager.innerHTML = html;
    renderChips();
    refreshFacets();
  }
  function setCollection() {
    var c = COLLECTIONS[handle];
    document.querySelectorAll('[data-title-out]').forEach(function (el) { el.textContent = c.title; });
    var intro = document.querySelector('[data-intro]');
    if (intro) intro.textContent = c.intro;
    document.title = c.title + ' | Vintner’s Daughter';
    document.querySelectorAll('[data-crumb]').forEach(function (el) { el.textContent = c.title; });
  }
  typeBoxes.concat(priceBoxes).forEach(function (b) { b.addEventListener('change', refreshFacets); });
  showBtn.addEventListener('click', function () {
    applied = pending(); page = 1; render();
    details.open = false;
    document.querySelector('[data-grid]').scrollIntoView({ block: 'start' });
  });
  clearAll.forEach(function (b) { b.addEventListener('click', function () {
    typeBoxes.concat(priceBoxes).forEach(function (x) { x.checked = false; });
    applied = { type: [], price: [] }; page = 1; render();
  }); });
  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-chip]');
    if (!b) return;
    var parts = b.getAttribute('data-chip').split(':');
    applied[parts[0]] = applied[parts[0]].filter(function (v) { return v !== parts[1]; });
    typeBoxes.concat(priceBoxes).forEach(function (x) { if (x.name === parts[0] && x.value === parts[1]) x.checked = false; });
    page = 1; render();
  });
  sortSel.addEventListener('change', function () { sort = sortSel.value; page = 1; render(); });
  pager.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-page]');
    if (!a) return;
    e.preventDefault();
    page = parseInt(a.getAttribute('data-page'), 10);
    render();
    history.replaceState(null, '', '?' + (handle !== 'impact' ? 'c=' + handle + '&' : '') + 'page=' + page);
    grid.scrollIntoView({ block: 'start' });
  });
  root.querySelectorAll('[data-filter-close]').forEach(function (b) { b.addEventListener('click', function () { details.open = false; details.querySelector('summary').focus(); }); });
  details.addEventListener('keydown', function (e) { if (e.key === 'Escape' && details.open) { details.open = false; details.querySelector('summary').focus(); } });
  details.querySelector('summary').addEventListener('click', function () { setTimeout(refreshFacets, 0); });
  setCollection();
  render();
})();
