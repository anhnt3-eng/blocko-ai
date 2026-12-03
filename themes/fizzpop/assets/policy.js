/* Legal pages: build "On this page" from the h2s inside the policy/page body (works the same on Shopify, where the body is admin rich text) */
(function () {
  var body = document.querySelector('.shopify-policy__body'), toc = document.querySelector('[data-pol-toc]');
  if (!body || !toc) return;
  var hs = body.querySelectorAll('h2'); if (hs.length < 3) return;
  var used = {}, ol = toc.querySelector('ol');
  Array.prototype.forEach.call(hs, function (h) {
    if (!h.id) { var id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'; while (used[id]) id += '-2'; h.id = id; }
    used[h.id] = 1;
    var li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent; li.appendChild(a); ol.appendChild(li);
  });
  toc.hidden = false;
})();
