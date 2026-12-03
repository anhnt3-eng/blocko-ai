/* fizzpop accessibility preferences, persisted locally for the HTML review. */
(function () {
  'use strict';
  var root = document.documentElement, panel = document.getElementById('blko-a11y-panel');
  if (!panel) return;
  var launch = document.querySelector('[data-a11y-open]'), last, key = 'blko-accessibility';
  var boxes = Array.prototype.slice.call(panel.querySelectorAll('[data-a11y-setting]'));
  function get() { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function save(state) { try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {} }
  function apply(state) { boxes.forEach(function (box) { var name = box.getAttribute('data-a11y-setting'), on = !!state[name]; root.classList.toggle('blko-a11y-' + name, on); box.checked = on; }); }
  function close() { if (panel.hidden) return; panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); if (last) last.focus(); }
  function open() { last = document.activeElement; panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); boxes[0].focus(); }
  /* reading guide: a bar that follows the pointer while the mode is on */
  var guide = document.createElement('div'); guide.className = 'blko-a11y-guide'; guide.setAttribute('aria-hidden', 'true'); document.body.appendChild(guide);
  document.addEventListener('mousemove', function (e) { if (root.classList.contains('blko-a11y-reading-guide')) guide.style.transform = 'translateY(' + (e.clientY - 20) + 'px)'; });
  /* exclusive groups + profiles (Avada Accessibility parity) */
  var EXCL = [['high-contrast', 'dark-contrast', 'light-contrast'], ['high-saturation', 'low-saturation', 'grayscale'], ['align-left', 'align-center', 'align-right']];
  var PROFILES = { seizure: ['stop-animations', 'low-saturation'], vision: ['larger-text', 'high-contrast', 'readable-font', 'big-cursor'], adhd: ['reading-mask', 'stop-animations', 'high-saturation'], cognitive: ['highlight-headings', 'underline-links', 'reading-guide'], keyboard: ['focus-ring', 'highlight-headings'] };
  function state() { var st = {}; boxes.forEach(function (b) { st[b.getAttribute('data-a11y-setting')] = b.checked; }); return st; }
  function syncProfiles(st) { Array.prototype.forEach.call(panel.querySelectorAll('[data-a11y-profile]'), function (b) { b.setAttribute('aria-pressed', String(PROFILES[b.getAttribute('data-a11y-profile')].every(function (k) { return st[k]; }))); }); }
  panel.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-a11y-setting');
    if (k && e.target.checked) EXCL.forEach(function (g) { if (g.indexOf(k) > -1) g.forEach(function (o) { if (o !== k) { var x = panel.querySelector('[data-a11y-setting="' + o + '"]'); if (x) x.checked = false; } }); });
  }, true);
  panel.addEventListener('click', function (e) {
    if (e.target.closest('[data-a11y-reset]')) { syncProfiles({}); return; }
    var pb = e.target.closest('[data-a11y-profile]'); if (!pb) return;
    var on = pb.getAttribute('aria-pressed') !== 'true', st = state();
    PROFILES[pb.getAttribute('data-a11y-profile')].forEach(function (k) { st[k] = on; if (on) EXCL.forEach(function (g) { if (g.indexOf(k) > -1) g.forEach(function (o) { if (o !== k) st[o] = false; }); }); });
    apply(st); save(st); syncProfiles(st);
  });
  panel.addEventListener('change', function () { syncProfiles(state()); });
  /* reading mask, text magnifier, mute sounds */
  var maskT = document.createElement('div'), maskB = document.createElement('div'); maskT.className = 'blko-a11y-mask blko-a11y-mask--t'; maskB.className = 'blko-a11y-mask blko-a11y-mask--b';
  [maskT, maskB].forEach(function (m) { m.setAttribute('aria-hidden', 'true'); document.body.appendChild(m); });
  var mag = document.createElement('div'); mag.className = 'blko-a11y-mag'; mag.setAttribute('aria-hidden', 'true'); document.body.appendChild(mag);
  document.addEventListener('mousemove', function (e) {
    if (root.classList.contains('blko-a11y-reading-mask')) { maskT.style.height = Math.max(0, e.clientY - 50) + 'px'; maskB.style.top = (e.clientY + 50) + 'px'; }
    if (root.classList.contains('blko-a11y-text-magnifier')) {
      var t = e.target.closest('p,h1,h2,h3,h4,li,a,button,label,span,td,th'), txt = t && !t.closest('.blko-a11y') ? t.textContent.trim() : '';
      mag.hidden = !txt; if (txt) { mag.textContent = txt.slice(0, 160); mag.style.transform = 'translate(' + Math.min(e.clientX + 16, innerWidth - 340) + 'px,' + (e.clientY + 20) + 'px)'; }
    }
  });
  var muteAll = function () { if (root.classList.contains('blko-a11y-mute-sounds')) Array.prototype.forEach.call(document.querySelectorAll('audio,video'), function (m) { m.muted = true; }); };
  panel.addEventListener('change', muteAll);
  apply(get()); muteAll(); syncProfiles(get());
  launch.addEventListener('click', open);
  panel.addEventListener('change', function () { var state = {}; boxes.forEach(function (box) { state[box.getAttribute('data-a11y-setting')] = box.checked; }); apply(state); save(state); });
  panel.addEventListener('click', function (e) { if (e.target.closest('[data-a11y-close]')) close(); if (e.target.closest('[data-a11y-reset]')) { localStorage.removeItem(key); apply({}); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); if (e.key !== 'Tab' || panel.hidden) return; var f = Array.prototype.slice.call(panel.querySelectorAll('button,a,input')).filter(function (x) { return !x.disabled; }), i = f.indexOf(document.activeElement); if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } });
})();
