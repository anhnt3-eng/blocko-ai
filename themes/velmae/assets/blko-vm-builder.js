/* vm-builder: pick up to N products into the box. Discount and count are mock values read from data attributes. */
document.querySelectorAll('[data-vmb]').forEach((root) => {
  const max = +root.dataset.max || 3;
  const pct = +root.dataset.discount || 0;
  const cards = [...root.querySelectorAll('[data-vmb-card]')];
  const slots = [...root.querySelectorAll('[data-vmb-slot]')];
  const meter = root.querySelector('[data-vmb-meter]');
  const hint = root.querySelector('[data-vmb-hint]');
  const total = root.querySelector('[data-vmb-total]');
  const cta = root.querySelector('[data-vmb-cta]');
  const money = (n) => '$' + n.toFixed(0);
  const picked = () => cards.filter((c) => c.dataset.picked === 'true');
  const render = () => {
    const p = picked();
    slots.forEach((s, i) => {
      const c = p[i];
      s.dataset.filled = c ? 'true' : 'false';
      s.querySelector('[data-vmb-slot-body]').innerHTML = c
        ? `<img src="${c.dataset.img}" alt="" width="48" height="64"><span>${c.dataset.name}</span><button type="button" class="vmb__remove" data-vmb-remove="${cards.indexOf(c)}" aria-label="Remove ${c.dataset.name}">Remove</button>`
        : `<span class="vmb__slot-ic">${s.dataset.icon}</span><span>Choose product ${i + 1}</span><span></span>`;
    });
    cards.forEach((c) => {
      const on = c.dataset.picked === 'true';
      const b = c.querySelector('button');
      b.textContent = on ? 'Remove' : 'Add to box';
      b.setAttribute('aria-pressed', on);
      b.disabled = !on && p.length >= max;
    });
    const sum = p.reduce((a, c) => a + +c.dataset.price, 0);
    const full = p.length === max;
    meter.style.width = (p.length / max * 100) + '%';
    hint.textContent = full ? `Your box is full. ${pct}% off is applied.` : `Add ${max - p.length} more to unlock ${pct}% off.`;
    total.innerHTML = full ? `<span>Total</span><span><s>${money(sum)}</s>${money(sum * (1 - pct / 100))}</span>` : `<span>Total</span><span>${money(sum)}</span>`;
    cta.disabled = !full;
  };
  root.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-vmb-remove]');
    if (rm) { cards[+rm.dataset.vmbRemove].dataset.picked = 'false'; render(); return; }
    const btn = e.target.closest('[data-vmb-card] button');
    if (!btn) return;
    const c = btn.closest('[data-vmb-card]');
    c.dataset.picked = c.dataset.picked === 'true' ? 'false' : 'true';
    render();
  });
  render();
});
