/* fizzpop speed dial (<=768px): one button, a small menu of the launchers on the page (Rewards / Chat / Accessibility). Vanilla. */
(function () {
  'use strict';
  var dial = document.querySelector('[data-blko-dial]');
  if (!dial) return; /* removed by the block's inline script when fewer than two launchers exist */
  var btn = dial.querySelector('.blko-dial__btn'), menu = dial.querySelector('.blko-dial__menu');
  var items = Array.prototype.slice.call(dial.querySelectorAll('.blko-dial__item'));
  var panels = ['#blko-launcher-panel', '#blko-chat-panel', '#blko-a11y-panel'].map(function (s) { return document.querySelector(s); }).filter(Boolean);
  var wasOpen = false;

  function setOpen(on, focus) {
    menu.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) items[0].focus(); else if (focus) btn.focus();
  }
  btn.addEventListener('click', function () { setOpen(menu.hidden, false); });
  items.forEach(function (it) {
    it.addEventListener('click', function () {
      var real = document.querySelector(it.getAttribute('data-dial-target'));
      setOpen(false, false);
      if (real) real.click();
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setOpen(false, true); } });
  document.addEventListener('click', function (e) { if (!menu.hidden && !dial.contains(e.target)) setOpen(false, false); });
  menu.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var i = items.indexOf(document.activeElement);
    if (e.shiftKey && i === 0) { e.preventDefault(); btn.focus(); }
    else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); btn.focus(); }
  });

  /* hide the dial while a panel is open; give focus back to it when the panel closes */
  function sync() {
    var open = panels.some(function (p) { return !p.hidden; });
    dial.hidden = open;
    if (wasOpen && !open && window.innerWidth <= 768) btn.focus();
    wasOpen = open;
  }
  if (window.MutationObserver) panels.forEach(function (p) { new MutationObserver(sync).observe(p, { attributes: true, attributeFilter: ['hidden'] }); });
  sync();
})();
