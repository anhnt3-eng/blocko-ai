/* Home reviews from the Blocko proxy (data-endpoint = {root}apps/blocko/reviews). Theme-only file, no HTML twin (the HTML page shows mock cards).
   Skeleton in the Liquid; cleared on every outcome: cards (3 at most, rating 4 or more, with text), or top-rated products (data-vm-rated) show on empty and on error, else the dimmed preview (never hidden; the section only hides if the Liquid carries no preview). */
(() => {
  const root = document.querySelector('[data-blko-block="vm-home-reviews"][data-endpoint]');
  if (!root) return;
  const list = root.querySelector('[data-vm-reviews]');
  const done = () => { root.removeAttribute('aria-busy'); list.querySelectorAll('[data-vm-skeleton]').forEach((n) => n.remove()); };
  const dim = () => {
    const demo = root.querySelector('template[data-vm-dim-demo]');
    if (!demo) return false;
    list.appendChild(demo.content.cloneNode(true));
    const inner = root.querySelector('.blko-vm-home-reviews-inner');
    const photo = root.querySelector('template[data-vm-dim-photo]');
    if (inner && photo && !inner.querySelector('.blko-vm-home-reviews-photo')) { inner.appendChild(photo.content.cloneNode(true)); inner.classList.remove('blko-vm-home-reviews-inner--text'); }
    root.classList.add('blko-vm-dim'); root.setAttribute('aria-hidden', 'true'); root.setAttribute('inert', '');
    return true;
  };
  const rated = () => {
    const t = root.querySelector('template[data-vm-rated]');
    if (!t) return false;
    list.appendChild(t.content.cloneNode(true));
    return true;
  };
  const hide = () => { done(); if (!rated() && !dim()) root.hidden = true; };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  fetch(root.dataset.endpoint + '?per_page=24', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .then((r) => { if (!r.ok) throw new Error('reviews'); return r.json(); })
    .then((d) => {
      const rows = ((d && d.connected !== false && d.reviews) || []).filter((r) => Number(r.rating) >= 4 && r.body && String(r.body).trim());
      if (!rows.length) { hide(); return; }
      done();
      rows.slice(0, 3).forEach((r) => {
        const rating = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
        const li = el('li', 'blko-vm-home-reviews-item');
        const q = el('blockquote', 'blko-vm-home-reviews-quote');
        const body = String(r.body).trim();
        q.appendChild(el('p', null, body.length > 220 ? body.slice(0, 219).trimEnd() + '…' : body));
        li.appendChild(q);
        const meta = el('div', 'blko-vm-home-reviews-meta');
        if (r.verified_buyer || r.verified) { const v = el('span', 'blko-vm-home-reviews-shade'); v.appendChild(el('span', null, root.dataset.verified)); meta.appendChild(v); }
        if (r.author || r.reviewer_name) meta.appendChild(el('span', 'blko-vm-home-reviews-skin', r.author || r.reviewer_name));
        const stars = el('span', 'blko-vm-home-reviews-stars');
        stars.setAttribute('role', 'img'); stars.setAttribute('aria-label', (root.dataset.starsLabel || '').replace('__N__', String(rating)));
        for (let i = 1; i <= 5; i++) { const s = el('span', null, root.dataset.star); s.setAttribute('aria-hidden', 'true'); if (i > rating) s.setAttribute('data-off', ''); stars.appendChild(s); }
        meta.appendChild(stars); li.appendChild(meta);
        const title = r.product_title; const url = r.product_url;
        if (title && url && /^\//.test(url)) {
          const foot = el('p', 'blko-vm-home-reviews-foot'); const a = el('a'); a.href = url;
          a.appendChild(document.createTextNode(title + ' ')); const ar = el('span', null, root.dataset.arrow); ar.setAttribute('aria-hidden', 'true'); a.appendChild(ar);
          foot.appendChild(a); li.appendChild(foot);
        }
        list.appendChild(li);
      });
    })
    .catch(hide);
})();
