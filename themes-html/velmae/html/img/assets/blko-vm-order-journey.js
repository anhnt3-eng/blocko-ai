/* vm-order-journey: HTML-stage mock. The state select (mock) and ?journey= pick which prepared view shows; the copy button copies the tracking number.
   Liquid: only the real steps render (see themes-html/velmae/../themes-data/velmae/data-contract.json "order_journey"). */
document.querySelectorAll('[data-vmj]').forEach((root) => {
  const sel = root.querySelector('[data-vmj-select]');
  const views = [...root.querySelectorAll('[data-vmj-view]')];
  const show = (k) => { views.forEach((v) => { v.hidden = v.dataset.vmjView !== k; }); if (sel) sel.value = k; };
  const want = new URLSearchParams(location.search).get('journey');
  if (sel) {
    sel.addEventListener('change', () => show(sel.value));
    if (want && views.some((v) => v.dataset.vmjView === want)) show(want);
  }
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-vmj-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.vmjCopy); } catch {}
  const t = b.textContent; b.textContent = 'Copied'; setTimeout(() => { b.textContent = t; }, 1800);
});
