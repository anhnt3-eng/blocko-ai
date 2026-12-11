/* vm-address-book: HTML-stage mock kept in sessionStorage. Add, edit, delete with confirm, set default; one error line per field.
   Liquid: classic accounts render {% form 'customer_address' %} per address; new customer accounts are Shopify-hosted, so the theme links to routes.account_url. */
const KEY = 'vm-addresses';
const root = document.querySelector('[data-vab]');
if (root) {
  const list = root.querySelector('[data-vab-list]'), empty = root.querySelector('[data-vab-empty]'), form = root.querySelector('[data-vab-form]');
  const status = root.querySelector('[data-vab-status]'), dlg = root.querySelector('dialog'), formTitle = root.querySelector('[data-vab-form-title]');
  const f = (n) => form.elements[n];
  let items = JSON.parse(sessionStorage.getItem(KEY) || 'null') || JSON.parse(root.dataset.vabSeed);
  let editing = null, pendingDelete = null;
  const save = () => sessionStorage.setItem(KEY, JSON.stringify(items));
  const say = (t) => { status.textContent = t; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const render = () => {
    empty.hidden = items.length > 0;
    list.innerHTML = items.map((a) => `<li class="vab__item" data-id="${a.id}" data-default="${a.def}"><h3 class="vab__name">${esc(a.first)} ${esc(a.last)}${a.def ? ' <span class="vab__badge">Default</span>' : ''}</h3>
      <p class="vab__line">${esc(a.line)}${a.line2 ? ', ' + esc(a.line2) : ''}</p><p class="vab__line">${esc(a.city)} ${esc(a.zip)}, ${esc(a.country)}</p>${a.phone ? `<p class="vab__line">${esc(a.phone)}</p>` : ''}
      <div class="vab__acts"><button class="vab__btn" type="button" data-vab-edit="${a.id}">Edit</button>${a.def ? '' : `<button class="vab__btn" type="button" data-vab-default="${a.id}">Make default</button>`}<button class="vab__btn vab__btn--danger" type="button" data-vab-del="${a.id}">Delete</button></div></li>`).join('');
  };
  const clearErr = () => { form.querySelectorAll('.vab__err').forEach((n) => { n.textContent = ''; }); form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid')); };
  const reset = () => { form.reset(); editing = null; formTitle.textContent = 'Add a new address'; form.querySelector('[data-vab-submit]').textContent = 'Save address'; form.querySelector('[data-vab-cancel]').hidden = true; clearErr(); };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.vabEdit) {
      const a = items.find((x) => x.id === b.dataset.vabEdit); editing = a.id; clearErr();
      ['first', 'last', 'line', 'line2', 'city', 'zip', 'country', 'phone'].forEach((k) => { f(k).value = a[k] || ''; }); f('def').checked = a.def;
      formTitle.textContent = 'Edit address'; form.querySelector('[data-vab-submit]').textContent = 'Save changes'; form.querySelector('[data-vab-cancel]').hidden = false; f('first').focus(); say('');
    } else if (b.dataset.vabDefault) {
      items = items.map((x) => ({ ...x, def: x.id === b.dataset.vabDefault })); save(); render(); say('Default address changed.');
    } else if (b.dataset.vabDel) {
      pendingDelete = b.dataset.vabDel; dlg.showModal();
    }
  });
  dlg.querySelector('[data-vab-confirm]').addEventListener('click', () => {
    const was = items.find((x) => x.id === pendingDelete);
    items = items.filter((x) => x.id !== pendingDelete);
    if (was?.def && items[0]) items[0].def = true;
    if (editing === pendingDelete) reset();
    save(); render(); dlg.close(); say('Address deleted.');
  });
  dlg.querySelector('[data-vab-keep]').addEventListener('click', () => dlg.close());
  form.querySelector('[data-vab-cancel]').addEventListener('click', () => { reset(); say(''); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); clearErr(); say('');
    const need = { first: 'Enter a first name.', last: 'Enter a last name.', line: 'Enter the street address.', city: 'Enter a city.', zip: 'Enter a postal code.' };
    let first = null;
    for (const [k, msg] of Object.entries(need)) {
      const v = f(k).value.trim(); let m = '';
      if (!v) m = msg; else if (k === 'zip' && !/^[A-Za-z0-9 -]{3,10}$/.test(v)) m = 'Use 3 to 10 letters or numbers.';
      if (m) { f(k).setAttribute('aria-invalid', 'true'); form.querySelector(`[data-vab-err="${k}"]`).textContent = m; first ||= f(k); }
    }
    if (first) { first.focus(); return; }
    const a = { id: editing || 'a' + Date.now(), def: f('def').checked || items.length === 0 };
    ['first', 'last', 'line', 'line2', 'city', 'zip', 'country', 'phone'].forEach((k) => { a[k] = f(k).value.trim(); });
    if (a.def) items = items.map((x) => ({ ...x, def: false }));
    items = editing ? items.map((x) => (x.id === editing ? a : x)) : [...items, a];
    if (!items.some((x) => x.def) && items[0]) items[0].def = true;
    const msg = editing ? 'Address updated.' : 'Address saved.';
    save(); render(); reset(); say(msg);
  });
  render();
}
