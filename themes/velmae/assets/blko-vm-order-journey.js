/* Preview-only controls (data-vm-preview-only, the state select) show only with ?states in the URL, so the shopper page stays clean. */
if (new URLSearchParams(location.search).has('states')) document.documentElement.setAttribute('data-vm-states', '');
/* vm-order-journey: HTML-stage mock. The state select (mock) and ?journey= pick which prepared view shows; the copy button copies the tracking number.
   Liquid: only the real steps render (see themes-html/velmae/../themes-data/velmae/data-contract.json "order_journey"). */
document.querySelectorAll('[data-vmj]').forEach((root) => {
  const sel = root.querySelector('[data-vmj-select]');
  const views = [...root.querySelectorAll('[data-vmj-view]')];
  const show = (k) => {
    views.forEach((v) => { v.hidden = v.dataset.vmjView !== k; }); if (sel) sel.value = k;
    // the hero line under the h1 follows the shown state (order pages only)
    const v = views.find((x) => !x.hidden), lede = document.querySelector('[data-vmo-lede]');
    if (v?.dataset.lede && lede && !root.closest('[data-vmo-order][hidden]')) lede.textContent = v.dataset.lede;
  };
  const want = new URLSearchParams(location.search).get('journey');
  if (sel) {
    sel.addEventListener('change', () => show(sel.value));
    if (want && views.some((v) => v.dataset.vmjView === want)) show(want);
  }
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-vmj-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.vmjCopy); } catch {}
  const t = b.textContent; b.textContent = b.dataset.copied || 'Copied'; setTimeout(() => { b.textContent = t; }, 1800);
});
