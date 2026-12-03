/* fizzpop blocko-mock.js: renders assets/mock.json (inlined as #blko-mock by build.py) into the Blocko blocks and
   switches block states from ?state=. HTML design review only; never shipped. In Liquid the blocks read /apps/blocko/*.
   States: loyalty guest|member|member-low, reviews filled|empty, subscription subscribed|none, chat closed|faq|conversation, gift below|reached. */
(function () {
  'use strict';
  var node = document.getElementById('blko-mock'), M;
  try { M = JSON.parse(node.textContent); } catch (x) { return; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + n.toFixed(2); };
  var fmt = function (d) { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  var st = new URLSearchParams(location.search).get('state') || '';

  var S = {
    loyalty: st === 'member' || st === 'member-low' ? st : 'guest',
    reviews: st === 'empty' ? 'empty' : 'filled',
    subscription: st === 'none' || st === 'not-subscribed' ? 'none' : 'subscribed',
    chat: st === 'faq' || st === 'conversation' ? st : 'closed',
    gift: st === 'below' || st === 'reached' ? st : ''
  };
  var L = M.loyalty.member, points = S.loyalty === 'member-low' ? L.low_points : L.points;
  var fmtN = function (n) { return n.toLocaleString('en-US'); };
  var VAL = {
    'loyalty.name': L.name, 'loyalty.email': L.email, 'loyalty.points': fmtN(points), 'loyalty.tier': L.tier, 'loyalty.next_tier': L.next_tier,
    'loyalty.togo': fmtN(L.next_at - L.earned) + ' points', 'loyalty.earned': fmtN(L.earned), 'loyalty.since': fmt(L.since),
    'referral.link': M.loyalty.referral.link, 'referral.invited': M.loyalty.referral.invited, 'referral.ordered': M.loyalty.referral.ordered, 'referral.earned': M.loyalty.referral.earned
  };

  /* gift state: flag for theme.js, and a demo cart so the bar and the redeem block have something to sit under */
  if (S.gift) document.documentElement.setAttribute('data-gift-state', S.gift);
  if (st && /cart\.html$/.test(location.pathname)) {
    try {
      var cur = JSON.parse(localStorage.getItem('blko-cart') || '[]');
      if (!cur.length) localStorage.setItem('blko-cart', JSON.stringify([{ id: 'strawberry-vanilla', title: 'Strawberry Vanilla', pack: '12-pack, 9g fiber', price: 35.99, img: '../assets/img/can-strawberry-vanilla.webp', qty: S.gift === 'reached' ? 2 : 1 }]));
    } catch (x) {}
  }

  /* reviews */
  var R = M.reviews, avg = R.reduce(function (a, r) { return a + r.rating; }, 0) / R.length;
  var stars = function (n) { return '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n)); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  var rl = $('[data-mock-reviews]');
  if (rl) {
    /* Judge.me-style filters: star breakdown (click to filter), flavor, sort */
    var F = { rating: 0, flavor: '', sort: 'recent' }, showAll = false;
    var box = rl.closest('.blko-reviews'), sum = box && box.querySelector('.blko-reviews__sum');
    var bars = el('ul', 'blko-rbars'); bars.setAttribute('aria-label', 'Filter by rating');
    [5, 4, 3, 2, 1].forEach(function (n) {
      var c = R.filter(function (r) { return r.rating === n; }).length;
      var li = el('li'), b = el('button', 'blko-rbar'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.n = n; b.disabled = !c;
      b.setAttribute('aria-label', n + ' star reviews: ' + c);
      b.appendChild(el('span', 'blko-rbar__n', n + ' ★'));
      var tr = el('span', 'blko-rbar__track'), fill = el('span', 'blko-rbar__fill'); fill.style.width = Math.round(c / R.length * 100) + '%'; tr.appendChild(fill); b.appendChild(tr);
      b.appendChild(el('span', 'blko-rbar__c', String(c)));
      b.addEventListener('click', function () { F.rating = F.rating === n ? 0 : n; showAll = false; draw(); });
      li.appendChild(b); bars.appendChild(li);
    });
    bars.setAttribute('data-blko-mock', '');
    if (sum) { var cta = sum.querySelector('.blko-btn'); sum.insertBefore(bars, cta || null); }
    var bar = el('div', 'blko-rfilter');
    var fl = el('select', 'blko-select'); fl.setAttribute('aria-label', 'Filter by flavor');
    fl.appendChild(new Option('All flavors', ''));
    R.map(function (r) { return r.flavor; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().forEach(function (v) { fl.appendChild(new Option(v, v)); });
    var so = el('select', 'blko-select'); so.setAttribute('aria-label', 'Sort reviews');
    [['recent', 'Most recent'], ['high', 'Highest rated'], ['low', 'Lowest rated']].forEach(function (o) { so.appendChild(new Option(o[1], o[0])); });
    var info = el('p', 'blko-rfilter__info'); info.setAttribute('aria-live', 'polite');
    var clr = el('button', 'blko-link blko-rfilter__clear', 'Clear filters'); clr.type = 'button';
    fl.addEventListener('change', function () { F.flavor = fl.value; showAll = false; draw(); });
    so.addEventListener('change', function () { F.sort = so.value; draw(); });
    clr.addEventListener('click', function () { F.rating = 0; F.flavor = ''; fl.value = ''; showAll = false; draw(); });
    bar.appendChild(fl); bar.appendChild(so); bar.appendChild(info); bar.appendChild(clr);
    var wrap = el('div', 'blko-reviews__main'); rl.parentNode.insertBefore(wrap, rl); wrap.appendChild(bar); wrap.appendChild(rl);
    var draw = function () {
      var list = R.filter(function (r) { return (!F.rating || r.rating === F.rating) && (!F.flavor || r.flavor === F.flavor); });
      list.sort(function (a, b) { return F.sort === 'high' ? b.rating - a.rating || (b.date > a.date ? 1 : -1) : F.sort === 'low' ? a.rating - b.rating || (b.date > a.date ? 1 : -1) : (b.date > a.date ? 1 : -1); });
      $$('.blko-rbar', bars).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.n === F.rating)); });
      var on = F.rating || F.flavor;
      info.textContent = on ? 'Showing ' + list.length + ' of ' + R.length + ' reviews' + (F.rating ? ' · ' + F.rating + ' stars' : '') + (F.flavor ? ' · ' + F.flavor : '') : R.length + ' reviews';
      clr.hidden = !on;
      rl.textContent = '';
      if (!list.length) { rl.appendChild(el('p', 'blko-cta-note', 'No reviews match these filters yet.')); return; }
      list.slice(0, showAll ? list.length : 4).forEach(function (r) {
        var a = el('article', 'blko-review'); a.setAttribute('data-blko-mock', '');
        var s = el('p', 'blko-stars', stars(r.rating)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', r.rating + ' out of 5 stars');
        a.appendChild(s); a.appendChild(el('h3', 'blko-review__title', r.title)); a.appendChild(el('p', '', r.body));
        if (r.photo) { var im = el('img'); im.src = '../assets/' + r.photo; im.alt = r.photo_alt; im.width = r.photo_w; im.height = r.photo_h; im.loading = 'lazy'; a.appendChild(im); }
        a.appendChild(el('p', 'blko-review__meta', r.name + (r.verified ? ' · Verified buyer' : '') + ' · ' + fmt(r.date) + ' · ' + r.flavor));
        rl.appendChild(a);
      });
      if (!showAll && list.length > 4) {
        var b = el('button', 'blko-btn blko-btn--ghost', 'Show all ' + list.length + ' reviews'); b.type = 'button';
        b.addEventListener('click', function () { showAll = true; draw(); });
        rl.appendChild(b);
      }
    };
    draw();
  }
  $$('[data-mock-avg]').forEach(function (e) { e.textContent = S.reviews === 'empty' ? '0' : avg.toFixed(1); });
  $$('[data-mock-count]').forEach(function (e) { e.textContent = S.reviews === 'empty' ? '0' : R.length; });
  $$('[data-mock-stars]').forEach(function (e) { e.textContent = S.reviews === 'empty' ? stars(0) : stars(avg); });
  var line = $('[data-mock-ratingline]');
  if (line) line.textContent = S.reviews === 'empty' ? 'No reviews yet' : avg.toFixed(1) + ' out of 5 from ' + R.length + ' reviews';

  /* loyalty bindings, rewards, progress */
  $$('[data-mock]').forEach(function (e) { var v = VAL[e.getAttribute('data-mock')]; if (v !== undefined) e.textContent = v; });
  $$('[data-mock-progress]').forEach(function (p) {
    var pct = Math.round(L.earned / L.next_at * 100);
    p.setAttribute('aria-valuenow', pct); $('span', p).style.width = pct + '%';
  });
  var afford = M.loyalty.rewards.filter(function (r) { return r.cost <= points; });
  $$('[data-mock-nextreward]').forEach(function (e) { e.textContent = afford.length ? 'Ready to use: ' + afford.map(function (r) { return r.label; }).join(', ') + '.' : 'Keep earning to unlock your first reward.'; });
  $$('[data-mock-rewards]').forEach(function (box) {
    var nm = 'reward-' + box.getAttribute('data-mock-rewards') + '-m';
    M.loyalty.rewards.forEach(function (r) {
      var lab = el('label', 'blko-redeem__opt'), i = el('input'); i.type = 'radio'; i.name = nm; i.disabled = r.cost > points;
      var sp = el('span', '', r.label); sp.appendChild(el('small', '', r.cost + ' pts'));
      lab.appendChild(i); lab.appendChild(sp); box.appendChild(lab);
    });
    var note = $('[data-mock-redeem-note]', box.parentNode);
    if (note) {
      var locked = M.loyalty.rewards.filter(function (r) { return r.cost > points; }).sort(function (a, b) { return a.cost - b.cost; })[0];
      note.textContent = locked ? 'You need ' + (locked.cost - points) + ' more points to unlock ' + locked.label + '.' : 'Pick one and it is applied at checkout.';
    }
  });
  $$('[data-mock-refcode]').forEach(function (i) { i.value = M.loyalty.referral.link; });

  /* subscriptions */
  var sb = $('[data-mock-subs]');
  if (sb) M.subscriptions.forEach(function (s) {
    var card = el('article', 'blko-card blko-sub'); card.setAttribute('data-blko-mock', '');
    var im = el('img'); im.src = '../assets/' + s.img; im.alt = s.item + ' can'; im.width = 560; im.height = 736; im.loading = 'lazy';
    var body = el('div');
    body.appendChild(el('h3', '', s.item)); body.appendChild(el('p', 'blko-cta-note', s.pack + ' · ' + money(s.price) + ' every ' + s.every));
    var nx = el('p', 'blko-sub__next'); nx.setAttribute('aria-live', 'polite'); nx.textContent = 'Next delivery: ' + fmt(s.next); body.appendChild(nx);
    var row = el('div', 'blko-cluster');
    var skip = el('button', 'blko-btn blko-btn--ghost blko-btn--sm', 'Skip next delivery'); skip.type = 'button';
    skip.addEventListener('click', function () {
      var wk = parseInt(s.every, 10), d = new Date(s.next + 'T12:00:00'); d.setDate(d.getDate() + wk * 7);
      nx.textContent = 'Skipped. Next delivery: ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); skip.disabled = true;
    });
    var sw = el('a', 'blko-btn blko-btn--ghost blko-btn--sm', 'Swap flavor'); sw.href = 'collection.html';
    row.appendChild(skip); row.appendChild(sw); body.appendChild(row);
    card.appendChild(im); card.appendChild(body); sb.appendChild(card);
  });

  /* chat conversation sample */
  var th = $('[data-chat-thread]');
  if (th && S.chat === 'conversation') M.chat.messages.forEach(function (m) {
    var b = el('div', 'blko-msg' + (m.from === 'you' ? ' blko-msg--you' : ''), m.text);
    b.appendChild(el('small', '', (m.from === 'you' ? 'You' : M.chat.agent) + ' · ' + m.time)); th.appendChild(b);
  });

  /* state roots: show the child that matches, hide the rest */
  $$('[data-blko-state-root]').forEach(function (root) {
    var kind = root.getAttribute('data-blko-state-root'), cur = S[kind] || '';
    if (kind === 'loyalty') cur = cur === 'member-low' ? 'member' : cur;
    root.setAttribute('data-blko-current', S[kind] || '');
    $$('[data-blko-state]', root).forEach(function (c) { c.hidden = c.getAttribute('data-blko-state') !== cur; });
  });
  document.documentElement.setAttribute('data-blko-chat-state', S.chat);
})();
