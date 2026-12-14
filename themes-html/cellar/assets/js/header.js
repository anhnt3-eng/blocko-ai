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
})();
