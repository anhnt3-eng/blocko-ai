/* FAQ page: topic nav scroll-spy, search, chat launcher hook. When the page has no metaobject entries (data-faq-remote="true")
   the groups are first built from /apps/blocko/faq (array or questions|faqs|items|faq, each with question|q|title, answer|a|body, category|cat). */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var root = document.querySelector('[data-blko-app="faq"]');
  if (!root) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var strings = {};
  try { strings = JSON.parse($('[data-faq-strings]', root).textContent); } catch (x) {}
  var slug = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general'; };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function build(list) {
    var main = $('.blko-faq__main', root), nav = $('[data-faq-nav]', root), groups = {}, order = [], n = 0, ld = [];
    list.forEach(function (it) {
      var q = it.question || it.q || it.title, a = it.answer || it.a || it.body;
      if (!q || !a) return;
      var cat = it.category || it.cat || strings.general || '', k = slug(cat);
      if (!groups[k]) { groups[k] = { name: cat, items: [] }; order.push(k); }
      groups[k].items.push([q, a]);
    });
    order.forEach(function (k) {
      var g = groups[k], box = el('div', 'blko-faq-group');
      box.setAttribute('data-faq-group', k);
      var head = el('div', 'blko-faq-group__head'), h2 = el('h2', 'blko-faq-group__title', g.name);
      h2.id = k;
      head.appendChild(h2);
      head.appendChild(el('span', 'blko-faq-group__count', (strings.count || '').replace('%COUNT%', g.items.length)));
      box.appendChild(head);
      var acc = el('div', 'blko-acc');
      g.items.forEach(function (p) {
        n++;
        var id = 'faq-r' + n, item = el('div', 'blko-acc__item'), h3 = el('h3'), b = el('button', 'blko-acc__btn', p[0]);
        b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id); b.id = id + '-btn';
        h3.appendChild(b);
        var pn = el('div', 'blko-acc__panel');
        pn.id = id; pn.setAttribute('role', 'region'); pn.setAttribute('aria-labelledby', b.id); pn.hidden = true;
        if (/<\w+/.test(p[1])) pn.innerHTML = p[1]; else pn.appendChild(el('p', null, p[1]));
        b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!open)); pn.hidden = open; });
        item.appendChild(h3); item.appendChild(pn); acc.appendChild(item);
        ld.push({ '@type': 'Question', name: p[0], acceptedAnswer: { '@type': 'Answer', text: pn.textContent } });
      });
      box.appendChild(acc); main.appendChild(box);
      var a = el('a', 'blko-faq-nav__link');
      a.href = '#' + k; a.setAttribute('data-faq-link', k);
      a.appendChild(el('span', 'blko-faq-nav__name', g.name));
      a.appendChild(el('span', 'blko-faq-nav__count', g.items.length));
      nav.appendChild(a);
    });
    if (ld.length) {
      var s = document.createElement('script');
      s.type = 'application/ld+json';
      s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: ld });
      document.head.appendChild(s);
    }
  }

  function init() {
    var nav = $('[data-faq-nav]', root), q = $('#faq-q'), st = $('[data-faq-status]', root);
    var links = $$('[data-faq-link]', nav);
    var groups = links.map(function (l) { var h = document.getElementById(l.getAttribute('data-faq-link')); return h ? h.closest('.blko-faq-group') : null; });
    var items = $$('.blko-faq-group .blko-acc__item');
    function setActive(id) { links.forEach(function (l) { if (l.getAttribute('data-faq-link') === id) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); }); }
    links.forEach(function (l, i) {
      l.addEventListener('click', function (e) {
        var g = groups[i]; if (!g) return;
        e.preventDefault();
        g.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', '#' + l.getAttribute('data-faq-link'));
        setActive(l.getAttribute('data-faq-link'));
      });
    });
    if ('IntersectionObserver' in window && groups.length) {
      var vis = {};
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { vis[e.target.getAttribute('data-faq-group')] = e.isIntersecting; });
        for (var i = 0; i < groups.length; i++) { var id = groups[i] && groups[i].getAttribute('data-faq-group'); if (id && vis[id] && !groups[i].hidden) { setActive(id); return; } }
      }, { rootMargin: '-25% 0px -60% 0px' });
      groups.forEach(function (g) { if (g) io.observe(g); });
    }
    if (links[0]) setActive(links[0].getAttribute('data-faq-link'));
    var form = $('[data-faq-search]', root);
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });
    if (q) q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase(), shown = 0;
      items.forEach(function (it) { var hit = !v || it.textContent.toLowerCase().indexOf(v) > -1; it.hidden = !hit; if (hit) shown++; });
      groups.forEach(function (g, i) { if (!g) return; g.hidden = !g.querySelector('.blko-acc__item:not([hidden])'); links[i].hidden = g.hidden; });
      if (st) st.hidden = !v || shown > 0;
    });
  }

  $$('[data-faq-chat]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var b = $('[data-blko-app="chat"] .blko-chat__btn');
      if (!b) return;
      e.preventDefault();
      if (b.getAttribute('aria-expanded') !== 'true') b.click();
    });
  });

  if (root.getAttribute('data-faq-remote') === 'true') {
    bfetch(root.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (d) { build(Array.isArray(d) ? d : (d.questions || d.faqs || d.items || d.faq || [])); init(); })
      .catch(function () {});
  } else init();
})();
