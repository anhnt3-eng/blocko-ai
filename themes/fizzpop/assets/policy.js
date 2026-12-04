/* Legal pages: tidy the imported admin rich text, then build "On this page" from its h2s (works the same on Shopify, where the body is admin rich text) */
(function () {
  var body = document.querySelector('.shopify-policy__body'), toc = document.querySelector('[data-pol-toc]');
  if (!body || !toc) return;
  var root = body.querySelector('.rte') || body, h1 = document.getElementById('ph-title');
  var norm = function (t) { return (t || '').replace(/[\s ]+/g, ' ').trim().toLowerCase(); };
  var kids = function () { return Array.prototype.slice.call(root.children); };
  /* 1. drop a first heading that repeats the page title ("Shipping" for "Shipping policy" counts) */
  var first = root.firstElementChild;
  if (first && h1 && /^(H1|H2|H3|P)$/.test(first.tagName)) { var a = norm(first.textContent), b = norm(h1.textContent); if (a && (a === b || b.indexOf(a) === 0)) root.removeChild(first); }
  /* heading kind of a root-level <p> that is only bold text: 2 = bold (main section), 3 = bold italic (sub-section), 0 = not a heading */
  var kind = function (p) {
    var t = p.textContent.replace(/[\s ]+/g, ' ').trim(), w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n, ital = false;
    if (!t || t.length >= 90) return 0;
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      var bold = false, e = n.parentNode;
      for (; e && e !== p; e = e.parentNode) { if (/^(B|STRONG)$/.test(e.tagName)) bold = true; if (/^(I|EM)$/.test(e.tagName)) ital = true; }
      if (!bold) return 0;
    }
    return ital ? 3 : 2;
  };
  /* ALL-CAPS headings -> sentence case, acronyms kept */
  var tame = function (t) {
    t = t.replace(/[\s ]+/g, ' ').trim();
    var up = (t.match(/[A-Z]/g) || []).length, lo = (t.match(/[a-z]/g) || []).length;
    if (up < 3 || lo > up * 0.5) return t;
    t = t.toLowerCase().replace(/\b(us|usa|faq|ccpa|sms|api|llc|ai|eu|uk)\b/g, function (m) { return m.toUpperCase(); });
    return t.replace(/(^|[-–—\/(]\s*)([a-z])/g, function (m, p, c) { return p + c.toUpperCase(); });
  };
  var make = function (p, level) { var h = document.createElement('h' + level); h.textContent = tame(p.textContent); root.replaceChild(h, p); };
  /* 2. root-level paragraphs only: promote headings, clear empty ones, mark the "Last updated" line */
  var hadHead = false;
  kids().forEach(function (el) {
    if (el.tagName === 'H2') { hadHead = true; el.textContent = tame(el.textContent); return; }
    if (el.tagName !== 'P') return;
    if (!el.textContent.replace(/[\s ]+/g, '') && !el.querySelector('img')) { root.removeChild(el); return; }
    if (/^last updated\b/i.test(norm(el.textContent)) && el.textContent.length < 60) { el.className += ' blko-pol__updated'; el.textContent = el.textContent.replace(/[\s\u00a0]+/g, ' ').trim().replace(/^last updated:?\s*/i, 'Last updated: '); return; }
    var k = kind(el); if (k) { hadHead = true; make(el, k); }
  });
  /* short policies with no bold headings: a short first line without end punctuation ("Returns") is the heading */
  if (!hadHead) { var p0 = kids().filter(function (e) { return e.tagName === 'P' && e.className.indexOf('updated') < 0; })[0]; if (p0 && p0.textContent.trim().length < 40 && !/[.:!?]$/.test(p0.textContent.trim()) && p0.nextElementSibling) make(p0, 2); }
  /* 3. "- " typed before list items */
  Array.prototype.forEach.call(root.querySelectorAll('li'), function (li) {
    var w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode()) && !n.nodeValue.trim()) {}
    if (n) n.nodeValue = n.nodeValue.replace(/^\s*[-•*]\s+/, '');
  });
  /* 4. tables scroll sideways inside their own wrapper */
  Array.prototype.forEach.call(root.querySelectorAll('table'), function (t) {
    var d = document.createElement('div'); d.className = 'blko-pol__table'; d.tabIndex = 0; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Table');
    t.parentNode.insertBefore(d, t); d.appendChild(t);
  });
  /* 5. TOC lists h2 only */
  var hs = root.querySelectorAll('h2'); if (hs.length < 3) return;
  var used = {}, ol = toc.querySelector('ol');
  Array.prototype.forEach.call(hs, function (h) {
    if (!h.id) { var id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'; while (used[id]) id += '-2'; h.id = id; }
    used[h.id] = 1;
    var li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent; li.appendChild(a); ol.appendChild(li);
  });
  toc.hidden = false;
})();
