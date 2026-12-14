/* preview board: scaled live iframes, desktop (1440) or mobile (390). */
(function () {
  var grid = document.querySelector('[data-pv-grid]');
  if (!grid) return;
  var vp = 1440;
  function fit() {
    grid.setAttribute('data-vp', vp);
    grid.querySelectorAll('.blko-pv__frame').forEach(function (box) {
      var f = box.querySelector('iframe');
      var scale = box.clientWidth / vp;
      f.style.width = vp + 'px';
      f.style.height = (box.clientHeight / scale) + 'px';
      f.style.transform = 'scale(' + scale + ')';
    });
  }
  document.querySelectorAll('[data-vp]').forEach(function (b) {
    if (b === grid) return;
    b.addEventListener('click', function () {
      vp = parseInt(b.getAttribute('data-vp'), 10);
      document.querySelectorAll('.blko-pv__toggle [data-vp]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      fit();
    });
  });
  window.addEventListener('resize', fit);
  fit();
})();
