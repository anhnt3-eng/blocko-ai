/* header + shared dialog behaviour: [data-open="<dialog id>"] opens, [data-close] closes, a click on the backdrop closes. */
(function () {
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) {
      var d = document.getElementById(opener.getAttribute('data-open'));
      if (d && typeof d.showModal === 'function') {
        e.preventDefault();
        if (!d.open) d.showModal();
        var f = d.querySelector('[data-autofocus]');
        if (f) f.focus();
      }
      return;
    }
    var closer = e.target.closest('[data-close]');
    if (closer) {
      var dlg = closer.closest('dialog');
      if (dlg) dlg.close();
      return;
    }
    if (e.target.tagName === 'DIALOG' && e.target.open) e.target.close();
  });
  document.querySelectorAll('.blko-menu a').forEach(function (a) {
    a.addEventListener('click', function () { var d = a.closest('dialog'); if (d) d.close(); });
  });
  /* long menus: measure the nav, move links that do not fit into a More dropdown (state only, links are cloned) */
  var nav = document.querySelector('.blko-nav');
  var list = nav && nav.querySelector('ul');
  if (list) {
    var items = Array.prototype.slice.call(list.children);
    var more = document.createElement('li');
    more.className = 'blko-nav__more';
    more.hidden = true;
    var det = document.createElement('details');
    var sum = document.createElement('summary');
    sum.textContent = nav.getAttribute('data-more') || 'More';
    var mul = document.createElement('ul');
    det.appendChild(sum);
    det.appendChild(mul);
    more.appendChild(det);
    var clones = items.map(function (li) {
      var c = li.cloneNode(true);
      c.hidden = true;
      mul.appendChild(c);
      return c;
    });
    list.appendChild(more);
    var fit = function () {
      if (!nav.offsetParent) return;
      nav.classList.add('is-fit');
      det.open = false;
      items.forEach(function (li, i) { li.hidden = false; clones[i].hidden = true; });
      more.hidden = true;
      var n = items.length;
      while (n > 0 && list.scrollWidth > nav.clientWidth + 1) {
        n--;
        items[n].hidden = true;
        clones[n].hidden = false;
        more.hidden = false;
      }
    };
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(nav); else window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    document.addEventListener('click', function (e) { if (!more.contains(e.target)) det.open = false; });
  }
})();
