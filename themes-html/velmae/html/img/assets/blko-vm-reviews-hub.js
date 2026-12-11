/* vm-reviews-hub: product filter, write-a-review dialog (Esc, backdrop and X close; focus returns to the opener). Mock data only. */
document.querySelectorAll('[data-vmrv]').forEach((root) => {
  const sel = root.querySelector('[data-vmrv-filter]');
  const cards = [...root.querySelectorAll('[data-vmrv-card]')];
  const empty = root.querySelector('[data-vmrv-empty]');
  const dlg = root.querySelector('dialog');
  const pick = dlg.querySelector('select');
  const status = root.querySelector('[data-vmrv-status]');
  const apply = () => {
    let n = 0;
    cards.forEach((c) => { const on = !sel.value || c.dataset.product === sel.value; c.hidden = !on; if (on) n++; });
    empty.hidden = n > 0;
  };
  sel.addEventListener('change', apply);
  let opener = null;
  root.querySelectorAll('[data-vmrv-open]').forEach((b) => b.addEventListener('click', () => {
    opener = b; pick.value = sel.value || new URLSearchParams(location.search).get('product') || pick.value; dlg.showModal();
  }));
  const close = () => { dlg.close(); opener?.focus(); };
  dlg.querySelectorAll('[data-vmrv-close]').forEach((b) => b.addEventListener('click', close));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!e.target.checkValidity()) { e.target.reportValidity(); return; }
    close(); status.textContent = 'Thank you. Your review will show once we have read it.';
  });
  const q = new URLSearchParams(location.search).get('product');
  if (q && [...sel.options].some((o) => o.value === q)) { sel.value = q; apply(); }
});
