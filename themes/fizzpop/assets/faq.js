/* FAQ page: topic nav scroll-spy, smooth anchors, chat launcher hook, nav sync with search */
(function () {
  var nav = document.querySelector('[data-faq-nav]');
  if (!nav) return;
  var links = [].slice.call(nav.querySelectorAll('[data-faq-link]'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var groups = links.map(function (l) { return document.getElementById(l.getAttribute('data-faq-link')).closest('.blko-faq-group'); });
  function setActive(id) {
    links.forEach(function (l) {
      if (l.getAttribute('data-faq-link') === id) { l.setAttribute('aria-current', 'true'); if (nav.scrollWidth > nav.clientWidth && nav.clientHeight < 120) nav.scrollTo({ left: l.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' }); }
      else l.removeAttribute('aria-current');
    });
  }
  links.forEach(function (l) {
    l.addEventListener('click', function (e) {
      var g = document.getElementById(l.getAttribute('data-faq-link'));
      if (!g) return;
      e.preventDefault();
      g.closest('.blko-faq-group').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + g.id);
      setActive(g.id);
    });
  });
  if ('IntersectionObserver' in window) {
    var vis = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target.querySelector('h2').id] = e.isIntersecting; });
      for (var i = 0; i < groups.length; i++) { var id = groups[i].querySelector('h2').id; if (vis[id] && !groups[i].hidden) { setActive(id); return; } }
    }, { rootMargin: '-25% 0px -60% 0px' });
    groups.forEach(function (g) { io.observe(g); });
  }
  setActive(links[0].getAttribute('data-faq-link'));
  /* hide nav entries whose group is filtered out by search */
  var q = document.getElementById('faq-q');
  if (q) q.addEventListener('input', function () {
    links.forEach(function (l, i) { l.hidden = groups[i].hidden; });
  });
  /* "Chat" links open the chat launcher when it exists, else the link keeps its own href */
  [].forEach.call(document.querySelectorAll('[data-faq-chat]'), function (a) {
    a.addEventListener('click', function (e) {
      var b = document.querySelector('[data-blko-app="chat"] .blko-chat__btn');
      if (!b) return;
      e.preventDefault();
      if (b.getAttribute('aria-expanded') !== 'true') b.click();
    });
  });
})();
