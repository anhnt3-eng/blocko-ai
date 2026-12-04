/* Legal pages: build "On this page" from the h2s inside the policy/page body (works the same on Shopify, where the body is admin rich text) */
(function () {
  var body = document.querySelector('.shopify-policy__body'), toc = document.querySelector('[data-pol-toc]');
  if (!body || !toc) return;
  /* Imported policy text: drop a first heading that repeats the page title, turn bold-only paragraphs into h2, strip "- " typed before list items */
  var root = body.querySelector('.rte') || body, h1 = document.getElementById('ph-title'), norm = function (t) { return (t || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  var first = root.firstElementChild;
  if (first && h1 && /^(H1|H2|H3|P)$/.test(first.tagName) && norm(first.textContent) === norm(h1.textContent)) first.parentNode.removeChild(first);
  Array.prototype.forEach.call(root.querySelectorAll('p'), function (p) {
    var c = p.children, t = p.textContent.trim();
    if (c.length === 1 && /^(STRONG|B)$/.test(c[0].tagName) && c[0].textContent.trim() === t && t.length > 0 && t.length < 90) { var h = document.createElement('h2'); h.textContent = t; p.parentNode.replaceChild(h, p); }
  });
  Array.prototype.forEach.call(root.querySelectorAll('li'), function (li) {
    var w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode()) && !n.nodeValue.trim()) {}
    if (n) n.nodeValue = n.nodeValue.replace(/^\s*[-\u2022*]\s+/, '');
  });
  var hs = body.querySelectorAll('h2'); if (hs.length < 3) return;
  var used = {}, ol = toc.querySelector('ol');
  Array.prototype.forEach.call(hs, function (h) {
    if (!h.id) { var id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'; while (used[id]) id += '-2'; h.id = id; }
    used[h.id] = 1;
    var li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent; li.appendChild(a); ol.appendChild(li);
  });
  toc.hidden = false;
})();
