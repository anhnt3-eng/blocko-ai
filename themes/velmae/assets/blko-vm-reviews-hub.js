/* vm-reviews-hub: store-wide reviews with a product filter and a write-a-review dialog (Esc, backdrop and X close; focus returns to the opener).
   Two modes. HTML stage (no data-endpoint): mock cards already in the page, filter and dialog only.
   Theme (data-endpoint = {root}apps/blocko/reviews, the Blocko proxy): fetches the shop-wide reviews, rebuilds summary, bars, filter and cards,
   and posts the dialog form as JSON to the same endpoint. Empty or error: server-rendered cards stay, no cards = the block hides. aria-busy clears on every outcome. */
document.querySelectorAll('[data-vmrv]').forEach((root) => {
  const sel = root.querySelector('[data-vmrv-filter]');
  const list = root.querySelector('.vmrv__list');
  const empty = root.querySelector('[data-vmrv-empty]');
  const dlg = root.querySelector('dialog');
  const pick = dlg && dlg.querySelector('select');
  const status = root.querySelector('[data-vmrv-status]');
  const endpoint = root.dataset.endpoint;
  let str = {};
  try { str = JSON.parse(root.querySelector('[data-vmrv-strings]').textContent); } catch (e) { /* HTML stage keeps English */ }
  const fmt = (v, o) => String(v || '').replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const cards = () => [...root.querySelectorAll('[data-vmrv-card]')];
  const apply = () => {
    let n = 0;
    cards().forEach((c) => { const on = !sel.value || c.dataset.product === sel.value; c.hidden = !on; if (on) n++; });
    if (empty) empty.hidden = n > 0;
  };
  sel.addEventListener('change', apply);
  let opener = null;
  root.querySelectorAll('[data-vmrv-open]').forEach((b) => b.addEventListener('click', () => {
    opener = b;
    const want = sel.value || new URLSearchParams(location.search).get('product');
    const opt = [...pick.options].find((o) => o.dataset.handle === want || o.value === want);
    if (opt) pick.value = opt.value;
    dlg.showModal();
  }));
  const close = () => { dlg.close(); if (opener) opener.focus(); };
  dlg.querySelectorAll('[data-vmrv-close]').forEach((b) => b.addEventListener('click', close));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  const form = dlg.querySelector('form');
  const formStatus = dlg.querySelector('[data-vmrv-form-status]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!endpoint) { close(); status.textContent = 'Thank you. Your review will show once we have read it.'; return; }
    const f = new FormData(form);
    const opt = pick.selectedOptions[0];
    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    if (formStatus) formStatus.textContent = '';
    try {
      const r = await fetch(endpoint, {
        method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: pick.value, handle: opt ? opt.dataset.handle || '' : '', rating: +f.get('rv-stars'), title: f.get('rv-title'), body: f.get('rv-body'), name: f.get('rv-name'), email: f.get('rv-email') })
      });
      if (!r.ok) { const d = await r.json().catch(() => ({})); const err = new Error('review'); err.fields = d && d.error && d.error.fields; throw err; }
      form.reset(); close(); status.textContent = str.thanks || '';
    } catch (err) {
      const f2 = err.fields ? Object.values(err.fields).join(' ') : '';
      if (formStatus) formStatus.textContent = f2 || str.failed || '';
    } finally { btn.disabled = false; }
  });
  const q = new URLSearchParams(location.search).get('product');
  if (q && [...sel.options].some((o) => o.value === q)) { sel.value = q; apply(); }
  if (!endpoint) return;

  const done = () => { root.removeAttribute('aria-busy'); root.querySelectorAll('[data-vmrv-skeleton]').forEach((n) => n.remove()); };
  const known = {};
  [...pick.options].forEach((o) => { if (o.dataset.handle) known[o.dataset.handle] = { title: o.textContent, url: o.dataset.url, img: o.dataset.img }; });
  fetch(endpoint + '?per_page=50', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .then((r) => { if (!r.ok) throw new Error('reviews'); return r.json(); })
    .then((d) => {
      const rows = (d && d.connected !== false && d.reviews) || [];
      done();
      if (!rows.length) { if (!cards().length) root.hidden = true; return; }
      const sum = d.summary || {};
      const avg = Number(sum.average) || 0;
      const total = Number(sum.count) || rows.length;
      const score = root.querySelector('.vmrv__score');
      const stars = root.querySelector('.vmrv__sum .blko-vm-stars');
      const count = root.querySelector('.vmrv__count');
      const bars = root.querySelector('.vmrv__bars');
      if (score && avg) { score.textContent = avg.toFixed(1); score.hidden = false; }
      if (stars && avg) { stars.style.setProperty('--vm-stars', (avg * 20) + '%'); stars.hidden = false; }
      if (count) { count.textContent = fmt(total === 1 ? str.basedOne : str.basedOther, { n: total }); count.hidden = false; }
      if (bars && sum.histogram) {
        bars.textContent = '';
        [5, 4, 3, 2, 1].forEach((n) => {
          const p = total ? Math.round((Number(sum.histogram[n]) || 0) / total * 100) : 0;
          const li = el('li'); li.appendChild(el('span', null, String(n)));
          const bar = el('span', 'vmrv__bar'); const fill = el('span'); fill.style.setProperty('--w', p + '%'); bar.appendChild(fill);
          li.appendChild(bar); li.appendChild(el('span', null, p + '%')); bars.appendChild(li);
        });
        bars.hidden = false;
      }
      list.textContent = '';
      const seen = {};
      rows.forEach((r) => {
        const rating = Math.max(0, Math.min(5, Number(r.rating) || 0));
        const handle = r.product_handle || '';
        const card = el('li', 'vmrv__card'); card.setAttribute('data-vmrv-card', ''); card.dataset.product = handle;
        const meta = el('div', 'vmrv__meta');
        const st = el('span', 'blko-vm-stars'); st.style.setProperty('--vm-stars', (rating * 20) + '%'); st.setAttribute('aria-hidden', 'true');
        meta.appendChild(st); meta.appendChild(el('span', 'blko-vm-visually-hidden', fmt(str.rated, { stars: rating, max: 5 })));
        if (r.author) meta.appendChild(el('span', null, r.author));
        if (r.date) { const t = el('time', null, (() => { try { return new Date(r.date).toLocaleDateString(document.documentElement.lang || 'en', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return r.date; } })()); t.setAttribute('datetime', r.date); meta.appendChild(t); }
        card.appendChild(meta);
        if (r.title) card.appendChild(el('h3', 'vmrv__title', r.title));
        card.appendChild(el('p', 'vmrv__text', r.body || ''));
        const p = known[handle];
        const title = (p && p.title) || r.product_title;
        if (title) {
          const a = el('a', 'vmrv__prod'); a.href = (p && p.url) || r.product_url || '#';
          if (p && p.img) { const im = el('img'); im.src = p.img; im.alt = ''; im.width = 32; im.height = 43; im.loading = 'lazy'; a.appendChild(im); }
          a.appendChild(document.createTextNode(title)); card.appendChild(a);
          if (handle && !seen[handle]) seen[handle] = title;
        }
        list.appendChild(card);
      });
      const handles = Object.keys(seen);
      if (handles.length > 1) {
        sel.textContent = '';
        const all = el('option', null, str.allProducts || ''); all.value = ''; sel.appendChild(all);
        handles.forEach((h) => { const o = el('option', null, seen[h]); o.value = h; sel.appendChild(o); });
        sel.closest('label').hidden = false;
      }
      apply();
    })
    .catch(() => { done(); if (!cards().length) root.hidden = true; });
});
