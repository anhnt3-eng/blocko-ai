/* Article: table of contents from h2 (>= 3), active heading on scroll, copy link. Liquid: same JS on article.content */
(function () {
  var body = document.querySelector('.blko-art__prose'), toc = document.querySelector('[data-art-toc]');
  if (body && toc) {
    var hs = body.querySelectorAll('h2');
    if (hs.length >= 3) {
      var ol = toc.querySelector('ol'), links = [];
      Array.prototype.forEach.call(hs, function (h, i) {
        if (!h.id) h.id = 'sec-' + (i + 1) + '-' + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent; li.appendChild(a); ol.appendChild(li); links.push(a);
      });
      toc.hidden = false;
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (!e.isIntersecting) return; links.forEach(function (a) { var on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
        }, { rootMargin: '-20% 0px -70% 0px' });
        Array.prototype.forEach.call(hs, function (h) { io.observe(h); });
      }
    }
  }
  var copy = document.querySelector('[data-art-copy]'), done = document.querySelector('[data-art-copied]');
  if (copy) copy.addEventListener('click', function () {
    var show = function () { done.hidden = false; setTimeout(function () { done.hidden = true; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href.split('?')[0]).then(show, show); else show();
  });
})();
