/* vm-apps: HTML-stage renderer for the Blocko app blocks. Each [data-vma] block carries data-blko-app and data-endpoint (/apps/blocko/...).
   In the HTML stage the data comes from assets/mock.json (marked data-blko-mock); in Liquid the same block fetches its data-endpoint through the
   Blocko proxy and mock.json is dropped. Calls go only to Blocko endpoints. States: loading (skeleton), filled, empty, error.
   Preview: ?state=loading|empty|error|guest|member applies to every block; ?states adds a state picker per block. */
(() => {
  const qs = new URLSearchParams(location.search), root = document.documentElement;
  if (qs.has('states')) root.setAttribute('data-vm-states', '');
  if (qs.has('nopop')) root.setAttribute('data-vm-nopop', '');
  const MOCK = new URL('../../../assets/mock.json', document.currentScript.src).href;
  let mock = null;
  const load = () => (mock ? Promise.resolve(mock) : fetch(MOCK).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => (mock = j)));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(Number.isInteger(n) ? 0 : 2);
  const byslug = (d, s) => d.products.find((p) => p.slug === s);
  const img = (i) => `<img src="${i.src}" alt="${esc(i.alt)}" width="${i.w}" height="${i.h}" loading="lazy">`;
  const prod = (p, action, lead) => `<li class="vma__prod">${lead || ''}<a href="${p.url}">${img(p.image)}</a><div><b>${esc(p.name)}</b><span>${money(p.price)}</span></div>${action || ''}</li>`;

  const R = {
    'bundle-qty': (d, v, el) => { const P = +el.dataset.price, n = el.dataset.product; return `<div role="radiogroup" aria-label="Quantity" class="vma__list">${d.qty.tiers.map((t, i) => `<label class="vma__choice"><input type="radio" name="qty-${n}" value="${t.qty}"${i === 0 ? ' checked' : ''}>${esc(t.label)}${t.percent ? ` <span class="vma__pill">Save ${t.percent}%</span>` : ''}<small>${money(P * t.qty * (1 - t.percent / 100))}</small></label>`).join('')}</div>`; },
    'bundle-fbt': (d, v, el) => { const cur = el.dataset.product, items = [byslug(d, cur), ...d.fbt.slugs.filter((s) => s !== cur).map((s) => byslug(d, s))].filter(Boolean).slice(0, 3); return `<ul class="vma__list">${items.map((p) => prod(p, '', `<input type="checkbox" checked aria-label="Include ${esc(p.name)}" data-price="${p.price}">`)).join('')}</ul><p class="vma__total"><span>Total</span><span data-vma-total></span></p><button class="vma__btn" type="button" data-vma-add style="margin-top:12px">Add selected to bag</button><p class="vma__status" role="status"></p>`; },
    'subscribe': (d, v, el) => { const n = el.dataset.product, P = +el.dataset.price, pl = d.subscribe.plans, pct = pl[0].percent; return `<div role="radiogroup" aria-label="Purchase options" class="vma__list"><label class="vma__choice"><input type="radio" name="sub-${n}" value="once" checked>One time purchase<small>${money(P)}</small></label><label class="vma__choice"><input type="radio" name="sub-${n}" value="sub">Deliver every <select class="blko-vm-input" aria-label="Delivery rhythm" data-vma-plan>${pl.map((x) => `<option value="${x.percent}">${x.weeks} weeks</option>`).join('')}</select>${pct ? `<span class="vma__pill" data-vma-save>Save ${pct}%</span>` : ''}<small data-vma-subprice data-price="${P}">${money(P * (1 - pct / 100))}</small></label></div><p class="vma__muted" style="margin-top:10px">${esc(d.subscribe.note)}</p>`; },
    'cart-upsell': (d) => `<ul class="vma__grid">${d.upsell.slugs.map((s) => byslug(d, s)).filter(Boolean).map((p) => `<li class="vma__card" style="display:grid;gap:10px"><a href="${p.url}">${img(p.image)}</a><b>${esc(p.name)}</b><span class="vma__muted">${money(p.price)}</span><button class="vma__btn vma__btn--ghost" type="button" data-vma-add>Add to bag</button></li>`).join('')}</ul><p class="vma__status" role="status"></p>`,
    'referral': (d, view) => { const r = d.referral; if (view === 'guest') return `<div class="vma__card"><h3 class="vma__title">Get your invite link</h3><p class="vma__muted">Sign in or create an account. Your link is ready straight away.</p><div class="vma__row" style="margin-top:14px"><a class="vma__btn" href="register.html">Create an account</a><a class="vma__btn vma__btn--ghost" href="login.html">Sign in</a></div></div>`; return `<div class="vma__card"><h3 class="vma__title">Your invite link</h3><p class="vma__muted">Your friend gets ${esc(r.friend)}. You get ${esc(r.you)}.</p><div class="vma__share" style="margin-top:14px"><code>${esc(r.link)}</code><button class="vma__btn vma__btn--ghost" type="button" data-vma-copy="${esc(r.link)}">Copy link</button></div><dl class="vma__stats"><div><dt>Invited</dt><dd>${r.stats.invited}</dd></div><div><dt>Ordered</dt><dd>${r.stats.ordered}</dd></div><div><dt>Credit</dt><dd>${esc(r.stats.credit)}</dd></div></dl></div>`; },
    'blog': (d) => `<ul class="vma__grid">${d.blog.posts.map((p) => `<li><a class="vma__post" href="${p.url}">${img(p.image)}<span class="vma__muted">${esc(p.date)}</span><b>${esc(p.title)}</b></a></li>`).join('')}</ul>`,
    'chat': (d, view) => view === 'conversation'
      ? `<div class="vma__list">${d.chat.conversation.map((m) => `<p class="vma-msg vma-msg--${m.from}">${esc(m.text)}</p>`).join('')}</div><form class="vma-chatform" data-vma-chatform><input type="text" aria-label="Your message" placeholder="Write a message" required><button class="vma__btn" type="submit">Send</button></form><p class="vma__status" role="status"></p>`
      : `<p class="vma__muted" style="margin-bottom:12px">${esc(d.chat.greeting)}</p><ul class="vma__list">${d.chat.faq.map((f, i) => `<li><button class="vma-q" type="button" data-vma-q="${i}">${esc(f.q)}</button><p class="vma__muted" hidden style="padding:8px 4px 0">${esc(f.a)}</p></li>`).join('')}</ul><button class="vma__btn" type="button" data-vma-talk style="margin-top:14px">Talk to us</button>`,
  };
  const fill = (el, d, state) => {
    const f = el.dataset.vmaRender || el.dataset.blkoApp;
    el.querySelectorAll('[data-vma-view]').forEach((v) => { v.innerHTML = R[f](d, v.dataset.vmaView, el); });
    el.setAttribute('data-state', state); el.removeAttribute('aria-busy');
    total(el);
  };
  const total = (el) => { const t = el.querySelector('[data-vma-total]'); if (t) t.textContent = money([...el.querySelectorAll('input[data-price]:checked')].reduce((a, i) => a + +i.dataset.price, 0)); };
  const views = (el) => [...el.querySelectorAll('[data-vma-view]')];
  const setView = (el, name) => views(el).forEach((v) => { v.hidden = v.dataset.vmaView !== name; });
  const init = (el) => {
    const vs = views(el).map((v) => v.dataset.vmaView), want = qs.get('state');
    const forced = ['loading', 'empty', 'error'].includes(want) ? want : null;
    let view = vs.includes(want) ? want : el.dataset.vmaDefault || vs[0];
    const apply = (state, picked) => {
      if (picked && vs.includes(picked)) { view = picked; setView(el, view); }
      if (state === 'loading') { el.setAttribute('data-state', 'loading'); return; }
      if (state === 'error') { el.setAttribute('data-state', 'error'); return; }
      load().then((d) => { fill(el, d, state === 'empty' ? 'empty' : 'filled'); setView(el, view); }).catch(() => el.setAttribute('data-state', 'error'));
    };
    setView(el, view);
    if (qs.has('states')) {
      const opts = [...vs, 'loading', 'empty', 'error'];
      const lab = document.createElement('label'); lab.className = 'vma__pick'; lab.textContent = 'State (mock)';
      const sel = document.createElement('select'); sel.innerHTML = opts.map((o) => `<option${o === view ? ' selected' : ''}>${o}</option>`).join(''); lab.append(sel);
      (el.querySelector('.vma__head') || el.firstElementChild).after(lab);
      sel.addEventListener('change', () => (vs.includes(sel.value) ? apply('filled', sel.value) : apply(sel.value)));
    }
    el.querySelector('.vma__retry')?.addEventListener('click', () => { el.setAttribute('data-state', 'loading'); apply('filled'); });
    apply(forced || 'filled');
  };
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-vma]'); if (el) total(el);
    const s = e.target.closest('select[data-vma-plan]'); if (s) { const pct = +s.value, c = s.closest('.vma__choice'), p = c.querySelector('[data-vma-subprice]'); p.textContent = money(+p.dataset.price * (1 - pct / 100)); const sv = c.querySelector('[data-vma-save]'); if (sv) sv.textContent = pct ? `Save ${pct}%` : ''; }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const el = b.closest('[data-vma]'), st = el?.querySelector('.vma__status');
    if (b.hasAttribute('data-vma-add')) { if (st) st.textContent = 'Added to your bag (mock).'; }
    if (b.hasAttribute('data-vma-redeem')) { if (st) st.textContent = 'Reward applied (mock).'; }
    if (b.dataset.vmaCopy) { navigator.clipboard?.writeText(b.dataset.vmaCopy).catch(() => {}); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy link'; }, 1800); }
    if (b.dataset.vmaQ !== undefined) { const a = b.nextElementSibling; a.hidden = !a.hidden; }
    if (b.hasAttribute('data-vma-talk')) { setView(el, 'conversation'); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-vma-chatform]'); if (!f) return; e.preventDefault();
    const i = f.querySelector('input'), list = f.previousElementSibling; list.insertAdjacentHTML('beforeend', `<p class="vma-msg vma-msg--you">${esc(i.value)}</p>`); i.value = ''; f.parentElement.querySelector('.vma__status').textContent = 'Sent. We reply by email too (mock).';
  });
  // dock: launchers open one panel at a time
  const panels = () => [...document.querySelectorAll('.vma-panel')];
  const closeAll = (but) => panels().forEach((p) => { if (p !== but) { p.hidden = true; document.querySelector(`[aria-controls="${p.id}"]`)?.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('click', (e) => {
    const l = e.target.closest('.vma-launch'), c = e.target.closest('.vma-panel__close');
    if (l) { const p = document.getElementById(l.getAttribute('aria-controls')); closeAll(p); p.hidden = !p.hidden; l.setAttribute('aria-expanded', String(!p.hidden)); if (!p.hidden) p.querySelector('.vma-panel__close').focus(); }
    if (c) { const p = c.closest('.vma-panel'); p.hidden = true; document.querySelector(`[aria-controls="${p.id}"]`).setAttribute('aria-expanded', 'false'); document.querySelector(`[aria-controls="${p.id}"]`).focus(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(null); });
  const boot = () => { document.querySelectorAll('[data-vma]').forEach(init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
