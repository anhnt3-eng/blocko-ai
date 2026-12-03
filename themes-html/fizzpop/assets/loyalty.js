/* fizzpop loyalty launcher: design-review customer-account flow. Vanilla; Liquid uses Shopify customer accounts. */
(function () {
  'use strict';
  var root = document.querySelector('[data-blko-app="loyalty-launcher"]');
  if (!root) return;
  var panel = document.getElementById('blko-launcher-panel'), trigger = root.querySelector('.blko-launcher__btn');
  var views = Array.prototype.slice.call(root.querySelectorAll('[data-loyalty-view]'));
  var back = root.querySelector('[data-loyalty-back]'), closeButton = root.querySelector('[data-loyalty-close]');
  var storeKey = 'blko-loyalty-signed-in', lastFocus, current = 'guest', mock = {};
  try { mock = JSON.parse(document.getElementById('blko-mock').textContent); } catch (x) {}
  var loyalty = mock.loyalty || {}, member = loyalty.member || { name: 'Sam', points: 420, earned: 1120, next_at: 1500 };
  var signedIn = function () { try { return localStorage.getItem(storeKey) === 'true'; } catch (x) { return false; } };
  var saveSignedIn = function (value) { try { localStorage.setItem(storeKey, value ? 'true' : 'false'); } catch (x) {} };
  var focusable = function () { return Array.prototype.slice.call(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function (item) { return item.offsetParent !== null; }); };
  var setText = function (selector, value) { root.querySelectorAll(selector).forEach(function (el) { el.textContent = value; }); };
  var clearErrors = function (form) { form.querySelectorAll('.blko-field').forEach(function (field) { field.classList.remove('has-error'); }); form.querySelectorAll('[data-loyalty-error]').forEach(function (error) { error.hidden = true; error.textContent = ''; }); };
  var error = function (form, name, message) { var input = form.querySelector('[data-loyalty-' + name + ']'), messageNode = form.querySelector('[data-loyalty-error="' + name + '"]'); if (input) input.closest('.blko-field').classList.add('has-error'); if (messageNode) { messageNode.textContent = message; messageNode.hidden = false; } };
  var validEmail = function (email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); };
  var show = function (view, focus) {
    current = view;
    views.forEach(function (item) { item.hidden = item.getAttribute('data-loyalty-view') !== view; });
    back.hidden = view === 'guest' || view === 'member';
    if (focus) { var first = focusable()[0]; if (first) first.focus(); }
  };
  var open = function (view, auto) { lastFocus = document.activeElement; panel.hidden = false; trigger.setAttribute('aria-expanded', 'true'); show(view || (signedIn() ? 'member' : 'guest'), !auto); };
  var close = function (refocus) { panel.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (refocus && lastFocus) lastFocus.focus(); };
  var returnView = function () { show(['redeem', 'ways', 'referral'].indexOf(current) > -1 ? 'member' : (signedIn() ? 'member' : 'guest'), true); };
  var busy = function (button, label, done) { var original = button.textContent; button.disabled = true; button.textContent = label; window.setTimeout(function () { button.disabled = false; button.textContent = original; done(); }, 350); };
  var toast = function (message) { var old = root.querySelector('.blko-loyalty__toast'); if (old) old.remove(); var item = document.createElement('p'); item.className = 'blko-loyalty__toast blko-alert blko-alert--ok'; item.setAttribute('role', 'status'); item.textContent = message; panel.appendChild(item); window.setTimeout(function () { item.remove(); }, 3200); };
  var renderMember = function () {
    var name = member.name || 'Sam', points = Number(member.points || 0), nextAt = Number(member.next_at || 1500), earned = Number(member.earned || 0);
    setText('[data-loyalty-name]', name); setText('[data-loyalty-points]', points.toLocaleString('en-US')); setText('[data-loyalty-next-at]', nextAt.toLocaleString('en-US'));
    var progress = root.querySelector('[data-loyalty-progress]'); if (progress) progress.style.width = Math.min(100, Math.round(earned / nextAt * 100)) + '%';
    var rewards = root.querySelector('[data-loyalty-rewards]');
    if (rewards && !rewards.children.length) (loyalty.rewards || []).forEach(function (reward) { var button = document.createElement('button'); button.type = 'button'; button.className = 'blko-loyalty__reward'; button.disabled = reward.cost > points; button.setAttribute('data-loyalty-redeem', reward.label); button.setAttribute('data-loyalty-cost', reward.cost); button.innerHTML = '<strong>' + reward.label + '</strong><span>' + reward.cost + ' points</span><em>' + (reward.cost <= points ? 'Redeem' : 'Keep earning') + '</em>'; rewards.appendChild(button); });
    var referral = root.querySelector('[data-loyalty-referral]'); if (referral && loyalty.referral) referral.textContent = loyalty.referral.link;
  };
  trigger.addEventListener('click', function () { panel.hidden ? open() : close(false); });
  closeButton.addEventListener('click', function () { close(true); });
  back.addEventListener('click', returnView);
  root.addEventListener('click', function (event) {
    var go = event.target.closest('[data-loyalty-go]');
    if (go) { show(go.getAttribute('data-loyalty-go'), true); return; }
    var redeem = event.target.closest('[data-loyalty-redeem]');
    if (redeem) { root.querySelector('[data-loyalty-redeem-title]').textContent = redeem.getAttribute('data-loyalty-redeem'); root.querySelector('[data-loyalty-code]').textContent = 'FIZZ-' + redeem.getAttribute('data-loyalty-cost'); show('redeem', true); return; }
    var copy = event.target.closest('[data-loyalty-copy]');
    if (copy) { var text = copy.getAttribute('data-loyalty-copy') === 'code' ? root.querySelector('[data-loyalty-code]').textContent : root.querySelector('[data-loyalty-referral]').textContent; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () {}); else { var input = document.createElement('textarea'); input.value = text; document.body.appendChild(input); input.select(); document.execCommand('copy'); input.remove(); } var message = copy.closest('[data-loyalty-view]').querySelector('[data-loyalty-copy-message]'); message.hidden = false; copy.textContent = 'Copied'; window.setTimeout(function () { message.hidden = true; copy.textContent = 'Copy'; }, 1800); }
  });
  root.querySelector('[data-loyalty-shop]').addEventListener('click', function (event) { var button = event.currentTarget; busy(button, 'Connecting…', function () { saveSignedIn(true); renderMember(); show('member', true); }); });
  root.querySelector('[data-loyalty-signin]').addEventListener('submit', function (event) { event.preventDefault(); var form = event.currentTarget, email = form.querySelector('[data-loyalty-email]').value.trim(), password = form.querySelector('[data-loyalty-password]').value; clearErrors(form); if (!validEmail(email)) { error(form, 'email', 'Enter a valid email address.'); return; } if (!password) { error(form, 'password', 'Enter your password.'); return; } if (email === 'wrong@example.com') { error(form, 'email', 'Email or password is incorrect.'); return; } busy(form.querySelector('[type="submit"]'), 'Signing in…', function () { saveSignedIn(true); renderMember(); show('member', true); }); });
  root.querySelector('[data-loyalty-join]').addEventListener('submit', function (event) { event.preventDefault(); var form = event.currentTarget, name = form.querySelector('[data-loyalty-name]').value.trim(), email = form.querySelector('[data-loyalty-email]').value.trim(), password = form.querySelector('[data-loyalty-password]').value; clearErrors(form); if (!name) error(form, 'name', 'Enter your first name.'); if (!validEmail(email)) error(form, 'email', 'Enter a valid email address.'); if (!password) error(form, 'password', 'Create a password.'); if (!name || !validEmail(email) || !password) return; busy(form.querySelector('[type="submit"]'), 'Creating account…', function () { member.name = name; saveSignedIn(true); renderMember(); show('member', true); toast('Welcome bonus: 100 points added to your account.'); }); });
  root.querySelector('[data-loyalty-forgot]').addEventListener('submit', function (event) { event.preventDefault(); var form = event.currentTarget, email = form.querySelector('[data-loyalty-email]').value.trim(); clearErrors(form); if (!validEmail(email)) { error(form, 'email', 'Enter a valid email address.'); return; } form.querySelector('[data-loyalty-forgot-success]').hidden = false; });
  root.querySelector('[data-loyalty-signout]').addEventListener('click', function () { saveSignedIn(false); show('guest', true); });
  document.addEventListener('keydown', function (event) { if (panel.hidden) return; if (event.key === 'Escape') { close(true); return; } if (event.key === 'Tab') { var items = focusable(), index = items.indexOf(document.activeElement); if (!items.length) return; if (event.shiftKey && index === 0) { event.preventDefault(); items[items.length - 1].focus(); } else if (!event.shiftKey && index === items.length - 1) { event.preventDefault(); items[0].focus(); } } });
  /* member tabs: Redeem / Earn / VIP / Activity */
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-lw-tab]'));
  var pick = function (tab) { tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; }); tab.focus(); };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length]); } });
  });
  var bday = root.querySelector('[data-lw-bday]');
  if (bday) bday.addEventListener('submit', function (e) { e.preventDefault(); bday.querySelector('[data-lw-bday-ok]').hidden = !bday.querySelector('input').value; });
  renderMember();
  var deep = new URLSearchParams(window.location.search).get('state');
  if (['guest', 'member', 'signin', 'join'].indexOf(deep) > -1) open(deep, true);
})();
