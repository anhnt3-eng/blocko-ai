/* Manage subscriptions demo: skip / pause / edit / cancel update the card in place (Liquid: Blocko subscriptions API) */
(function () {
  var fmt = function (d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  var day = function (iso) { return new Date(iso + 'T12:00:00'); };
  document.querySelectorAll('[data-msub]').forEach(function (c) {
    var q = function (s) { return c.querySelector(s); };
    var status = q('[data-msub-status]'), msg = q('[data-msub-msg]'), date = q('[data-msub-date]'), pause = q('[data-msub-pause]'), skip = q('[data-msub-skip]');
    var next = day(c.getAttribute('data-next')), every = +c.getAttribute('data-every');
    var charge = q('[data-msub-charge]');
    var show = function (m) { msg.textContent = m; date.textContent = fmt(next); var c2 = new Date(next); c2.setDate(c2.getDate() - 3); charge.textContent = c2.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
    skip.addEventListener('click', function () { next.setDate(next.getDate() + every * 7); show('Skipped. Next box ships'); });
    pause.addEventListener('click', function () {
      var on = pause.textContent === 'Resume';
      pause.textContent = on ? 'Pause' : 'Resume'; status.textContent = on ? 'Active' : 'Paused'; status.classList.toggle('is-paused', !on);
      skip.disabled = !on; msg.textContent = on ? 'Resumed. Next box ships' : 'Paused. No boxes until you resume. Was due';
    });
    q('[data-msub-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = q('[data-msub-flavor]'), fq = q('[data-msub-freq]'), dt = q('[data-msub-dt]');
      every = +fq.value; q('[data-msub-name]').textContent = f.options[f.selectedIndex].text; q('[data-msub-every]').textContent = 'every ' + every + ' weeks';
      if (dt.value) next = day(dt.value);
      show('Saved. Next box ships'); q('details').open = false;
    });
    var cbtn = q('[data-msub-cancel]'), box = q('[data-msub-confirm]');
    var toggle = function (open) { box.hidden = !open; cbtn.setAttribute('aria-expanded', String(open)); };
    cbtn.addEventListener('click', function () { toggle(box.hidden); });
    q('[data-msub-keep]').addEventListener('click', function () { toggle(false); cbtn.focus(); });
    q('[data-msub-do-cancel]').addEventListener('click', function () {
      toggle(false); c.classList.add('is-off'); status.textContent = 'Cancelled'; status.classList.add('is-paused');
      msg.textContent = 'Cancelled. You will not be charged again. Last box was'; skip.disabled = true; pause.disabled = true; cbtn.hidden = true;
    });
  });
})();
