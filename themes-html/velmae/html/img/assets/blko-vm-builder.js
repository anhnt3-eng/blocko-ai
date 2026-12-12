/* vm-builder: pick up to N products into the box, then add the box to the bag through the store's cart JS (blko-vm-store.add, same call the product forms use).
   Per card: data-id (variant id), data-name, data-price (major units), data-img, optional <select data-vmb-variant> whose options carry value (variant id), data-price, data-img.
   Root: data-max, data-discount (percent, blank = none), data-currency, data-t-* strings (English defaults below). The HTML stage has no data-id, so the button only shows the full state. */
document.querySelectorAll('[data-vmb]').forEach((root) => {
  const d = root.dataset;
  const max = +d.max || 3;
  const pct = +d.discount || 0;
  const lang = document.documentElement.lang || 'en';
  const defaults = {
    Add: 'Add to box', Remove: 'Remove', Choose: 'Choose product {n}', RemoveName: 'Remove {name}',
    More: 'Add {n} more to fill the box.', MoreOff: 'Add {n} more to unlock {pct}% off.',
    Full: 'Your box is full.', FullOff: 'Your box is full. {pct}% off is applied.',
    Total: 'Total', Added: 'Added to your bag.', Error: 'The box could not be added. Please try again.'
  };
  const t = (k, o = {}) => (d['t' + k] || defaults[k]).replace(/\{(\w+)\}/g, (m, n) => (o[n] != null ? o[n] : m));
  const money = (n) => {
    const digits = Number.isInteger(n) ? 0 : 2;
    try { return new Intl.NumberFormat(lang, { style: 'currency', currency: d.currency || 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n); } catch (e) { return n.toFixed(digits); }
  };
  const cards = [...root.querySelectorAll('[data-vmb-card]')];
  const slots = [...root.querySelectorAll('[data-vmb-slot]')];
  const meter = root.querySelector('[data-vmb-meter]');
  const hint = root.querySelector('[data-vmb-hint]');
  const total = root.querySelector('[data-vmb-total]');
  const cta = root.querySelector('[data-vmb-cta]');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const picked = () => cards.filter((c) => c.dataset.picked === 'true');
  const info = (c) => {
    const sel = c.querySelector('[data-vmb-variant]');
    const opt = sel && sel.selectedOptions[0];
    const label = opt && sel.options.length > 1 ? c.dataset.name + ', ' + opt.textContent : c.dataset.name;
    return { id: (opt && opt.value) || c.dataset.id || '', price: +((opt && opt.dataset.price) || c.dataset.price) || 0, img: (opt && opt.dataset.img) || c.dataset.img || '', name: label };
  };
  let note = '';
  const render = () => {
    const p = picked();
    slots.forEach((s, i) => {
      const c = p[i];
      const body = s.querySelector('[data-vmb-slot-body]');
      s.dataset.filled = c ? 'true' : 'false';
      body.textContent = '';
      if (c) {
        const x = info(c);
        if (x.img) { const im = el('img'); im.src = x.img; im.alt = ''; im.width = 48; im.height = 64; body.appendChild(im); }
        body.appendChild(el('span', null, x.name));
        const rm = el('button', 'vmb__remove', t('Remove'));
        rm.type = 'button'; rm.dataset.vmbRemove = cards.indexOf(c); rm.setAttribute('aria-label', t('RemoveName', { name: x.name }));
        body.appendChild(rm);
      } else {
        const ic = el('span', 'vmb__slot-ic'); ic.innerHTML = s.dataset.icon || '';
        body.appendChild(ic); body.appendChild(el('span', null, t('Choose', { n: i + 1 }))); body.appendChild(el('span'));
      }
    });
    cards.forEach((c) => {
      const on = c.dataset.picked === 'true';
      const b = c.querySelector('button');
      b.textContent = on ? t('Remove') : t('Add');
      b.setAttribute('aria-pressed', on);
      b.disabled = !on && p.length >= max;
    });
    const sum = p.reduce((a, c) => a + info(c).price, 0);
    const full = p.length === max;
    meter.style.width = (p.length / max * 100) + '%';
    const left = max - p.length;
    hint.textContent = note || (full ? (pct ? t('FullOff', { pct }) : t('Full')) : (pct ? t('MoreOff', { n: left, pct }) : t('More', { n: left })));
    total.textContent = '';
    const val = el('span');
    if (full && pct) { val.appendChild(el('s', null, money(sum))); val.appendChild(document.createTextNode(money(sum * (1 - pct / 100)))); } else { val.textContent = money(sum); }
    total.appendChild(el('span', null, t('Total'))); total.appendChild(val);
    cta.disabled = !full;
  };
  root.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-vmb-remove]');
    if (rm) { cards[+rm.dataset.vmbRemove].dataset.picked = 'false'; note = ''; render(); return; }
    const btn = e.target.closest('[data-vmb-card] button');
    if (!btn) return;
    const c = btn.closest('[data-vmb-card]');
    c.dataset.picked = c.dataset.picked === 'true' ? 'false' : 'true';
    note = '';
    render();
  });
  root.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-vmb-variant]');
    if (!sel) return;
    const c = sel.closest('[data-vmb-card]');
    const price = c.querySelector('[data-vmb-price]');
    if (price && sel.selectedOptions[0].dataset.money) price.textContent = sel.selectedOptions[0].dataset.money;
    note = '';
    render();
  });
  cta.addEventListener('click', async () => {
    const store = document.querySelector('blko-vm-store');
    const p = picked().map(info).filter((x) => x.id);
    if (!store || typeof store.add !== 'function' || p.length !== max) return;
    const box = 'box-' + Date.now();
    cta.disabled = true;
    try {
      await store.add({ items: p.map((x) => ({ id: +x.id, quantity: 1, properties: { _box: box } })) }, { trigger: cta });
      note = t('Added');
    } catch (err) {
      note = (err && err.customerMessage) || t('Error');
    }
    render();
  });
  render();
});
