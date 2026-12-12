/* Liquid truth: routes.account_url / account_login_url / account_logout_url / account_addresses_url / account_recover_url redirect to customer accounts when enabled
   (https://shopify.dev/docs/api/liquid/objects/routes). shop.customer_accounts_enabled only means a login link shows; no Liquid property tells new from classic accounts
   (https://shopify.dev/docs/api/liquid/objects/shop), so the theme uses a setting customer_accounts_mode plus routes.* links. Classic forms: customer_login, create_customer, recover_customer_password. */
/* vm-account-flow: HTML-stage mock of the account flows, no reload.
   Mock rules (data-blko-mock): a password under 8 characters is wrong; taken@example.com is "already used".
   Liquid replaces this: classic accounts post {% form 'customer_login' %} / 'create_customer' / 'recover_customer_password'; new customer accounts
   are Shopify-hosted, so the theme only links to routes.account_login_url / routes.account_url (see themes-data/velmae/links.json "accounts"). */
const SESSION = 'vm-session';
const ICON = (n) => `<svg class="vm-ic" aria-hidden="true" focusable="false"><use href="img/assets/blko-vm-icons.svg#i-${n}"/></svg>`;
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const q = (k) => new URLSearchParams(location.search).get(k);
const main = document.querySelector('main');

const banner = (text) => {
  if (!main) return;
  const b = document.createElement('div');
  b.className = 'vm-af__banner'; b.setAttribute('role', 'status');
  b.innerHTML = `${ICON('check')}<span></span>`; b.querySelector('span').textContent = text;
  const hero = main.querySelector('[data-blko-block="vm-page-hero"]');
  (hero || main.firstElementChild)?.after(b);
};
document.querySelectorAll('[data-vm-signout]').forEach((a) => a.addEventListener('click', () => sessionStorage.removeItem(SESSION)));
if (q('signedout') === '1') { sessionStorage.removeItem(SESSION); banner('You are signed out. See you next time.'); }
if (q('welcome') === '1') banner(`Welcome${q('name') ? ', ' + q('name') : ''}. Your account is ready.`);

const clear = (form) => {
  form.querySelectorAll('.vm-af__err,.vm-af__form-err').forEach((n) => n.remove());
  form.querySelectorAll('[aria-invalid]').forEach((i) => { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); });
};
const fieldErr = (input, html) => {
  const s = document.createElement('span'); s.className = 'vm-af__err'; s.id = input.id + '-err'; s.innerHTML = html;
  input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', s.id);
  input.closest('label')?.append(s) || input.after(s);
};
const formErr = (form, text) => {
  const p = document.createElement('p'); p.className = 'vm-af__form-err'; p.setAttribute('role', 'alert'); p.textContent = text;
  form.querySelector('button[type=submit]').before(p);
};
const val = (form, name) => form.elements[name]?.value.trim() ?? '';

document.querySelectorAll('form[data-vm-flow]').forEach((form) => {
  form.noValidate = true;
  form.addEventListener('submit', (e) => {
    e.preventDefault(); clear(form);
    const flow = form.dataset.vmFlow;
    if (flow === 'login') {
      const email = val(form, 'customer[email]'), pw = form.elements['customer[password]'].value;
      if (!isEmail(email) || pw.length < 8) { formErr(form, 'That email and password do not match. Check them and try again.'); return; }
      sessionStorage.setItem(SESSION, email); location.href = 'account.html';
    } else if (flow === 'recover') {
      const email = val(form, 'email');
      if (!isEmail(email)) { fieldErr(form.elements.email, 'Enter the email you signed up with.'); return; }
      const ok = document.createElement('div'); ok.className = 'vm-af__ok'; ok.setAttribute('role', 'status');
      ok.innerHTML = '<strong>Check your email</strong><p></p><a href="login.html">Back to sign in</a>';
      ok.querySelector('p').textContent = `If an account uses ${email}, a reset link is on its way.`;
      form.replaceWith(ok);
    } else if (flow === 'register') {
      const e1 = form.elements['customer[email]'], p1 = form.elements['customer[password]'];
      let bad = false;
      if (!isEmail(e1.value.trim())) { fieldErr(e1, 'Enter a valid email, like name@example.com.'); bad = true; }
      else if (e1.value.trim().toLowerCase() === 'taken@example.com') { fieldErr(e1, 'That email is already used. <a href="login.html">Sign in instead</a>.'); bad = true; }
      if (p1.value.length < 8) { fieldErr(p1, 'Use at least 8 characters.'); bad = true; }
      if (bad) { form.querySelector('[aria-invalid=true]').focus(); return; }
      sessionStorage.setItem(SESSION, e1.value.trim());
      location.href = 'account.html?welcome=1&name=' + encodeURIComponent(val(form, 'customer[first_name]'));
    }
  });
});
