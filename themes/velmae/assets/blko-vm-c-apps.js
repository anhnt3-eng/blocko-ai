/* DIVERGES from blko-vm-apps.js on purpose (HTML stage reads assets/mock.json; this file reads the Blocko proxy).
   Every [data-vma] block has data-blko-app and data-endpoint (/apps/blocko/<route>). Routes used:
   bundle-qty, bundle-fbt, cart-upsell -> GET /apps/blocko/bundles ({connected, offers:[{type: volume|fbt|upsell, tiers|products}]})
   subscribe -> GET /apps/blocko/subscriptions ({groups:[{plans:[{id,name,discountPercent}]}]})
   referral -> GET /apps/blocko/referral ({connected, programs:[{name,friend,you}], link, invited, ordered, earned})
   chat -> GET /apps/blocko/faq ({questions:[{question,answer}]})
   Product title, price and image of an offered product come from the storefront's own /products/<handle>.js.
   States: loading (skeleton, aria-busy) -> filled, or the block hides itself on empty or error.
   On *.shopifycdn.com (Canvas preview) the proxy is unreachable: skeletons stay so the layout still reads. */
(() => {
  'use strict';
  const preview = /shopifycdn\.com$/.test(location.hostname);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = (el, k) => el.dataset['t' + k.charAt(0).toUpperCase() + k.slice(1)] || '';
  const fmt = (s, o) => String(s || '').replace(/__(\w+)__/g, (m, k) => (o[k] != null ? o[k] : m));
  const plain = (s) => String(s == null ? '' : s).replace(/<[^>]*>/g, '').trim();
  const money = (el, cents) => {
    const n = (Number(cents) || 0) / 100;
    try {
      return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: el.dataset.currency || 'USD', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
    } catch (e) { return String(n); }
  };
  const root = (el) => el.dataset.root || '/';
  const getJSON = (url) => fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then((r) => { if (!r.ok) throw new Error('blocko'); return r.json(); });
  const productJSON = (el, handle) => getJSON(root(el) + 'products/' + encodeURIComponent(handle) + '.js').catch(() => null);
  const sized = (u, w) => (u ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'width=' + w : '');
  const img = (src, alt) => (src ? `<img src="${esc(src)}" alt="${esc(alt)}" width="144" height="144" loading="lazy">` : '');
  const digits = (v) => String(v == null ? '' : v).split('/').pop();
  const pickVariant = (p, wanted) => {
    const vs = (p && p.variants) || [];
    return vs.find((v) => v.available && String(v.id) === digits(wanted)) || vs.find((v) => v.available) || null;
  };
  const prod = (p, action, lead) => `<li class="vma__prod">${lead || ''}<a href="${esc(p.url)}">${img(p.image, p.name)}</a><div><b>${esc(p.name)}</b><span>${p.priceText}</span></div>${action || ''}</li>`;
  // an offered product -> {name, url, image, price (cents), variant, single}
  const detail = (el, offered) => productJSON(el, offered.handle).then((j) => {
    if (!j) return null;
    const v = pickVariant(j, offered.variantId);
    if (!v) return null;
    return { handle: offered.handle, name: j.title, url: j.url, image: sized(j.featured_image, 240), price: v.price, variant: v.id, single: j.variants.length === 1 || Boolean(offered.variantId) };
  });
  const offers = (d, type) => (d && d.connected !== false && Array.isArray(d.offers) ? d.offers.filter((o) => o.type === type) : []);

  const render = {
    'bundle-qty': async (d, el) => {
      const o = offers(d, 'volume').find((x) => Array.isArray(x.tiers) && x.tiers.some((t) => t.quantity > 0));
      if (!o) return '';
      const tiers = o.tiers.filter((t) => t.quantity > 0), P = Number(el.dataset.price) || 0, n = el.dataset.handle || el.dataset.productId;
      const def = Math.max(0, tiers.findIndex((t) => t.isDefault));
      return `<div role="radiogroup" aria-label="${esc(T(el, 'qtyLabel'))}" class="vma__list">${tiers.map((t, i) => {
        const pct = t.discountType === 'percentage' ? Number(t.discountValue) || 0 : 0;
        const label = !t.label || t.label === 'Buy ' + t.quantity ? fmt(T(el, 'buyN'), { n: t.quantity }) : t.label;
        const pill = t.badge || (pct ? fmt(T(el, 'save'), { pct }) : '');
        const price = P && (pct || !t.discountValue) ? `<small>${money(el, P * t.quantity * (1 - pct / 100))}</small>` : '';
        return `<label class="vma__choice"><input type="radio" name="qty-${esc(n)}" value="${t.quantity}"${i === def ? ' checked' : ''}>${esc(label)}${pill ? ` <span class="vma__pill">${esc(pill)}</span>` : ''}${price}</label>`;
      }).join('')}</div>`;
    },
    'bundle-fbt': async (d, el) => {
      const o = offers(d, 'fbt').find((x) => Array.isArray(x.products) && x.products.some((p) => p.handle && p.handle !== el.dataset.handle));
      if (!o) return '';
      const others = (await Promise.all(o.products.filter((p) => p.handle && p.handle !== el.dataset.handle).slice(0, 2).map((p) => detail(el, p)))).filter(Boolean);
      if (!others.length) return '';
      const cur = { name: el.dataset.title, url: el.dataset.url, image: el.dataset.image, price: Number(el.dataset.price) || 0, variant: el.dataset.variant, current: true };
      const items = [cur, ...others];
      return `<ul class="vma__list">${items.map((p) => {
        p.priceText = money(el, p.price);
        return prod(p, '', `<input type="checkbox" checked aria-label="${esc(fmt(T(el, 'include'), { name: p.name }))}" data-price="${p.price}" data-variant="${esc(p.variant)}"${p.current ? ' data-current' : ''}>`);
      }).join('')}</ul><p class="vma__total"><span>${esc(T(el, 'total'))}</span><span data-vma-total></span></p><button class="vma__btn" type="button" data-vma-add style="margin-top:12px">${esc(T(el, 'add'))}</button><p class="vma__status" role="status"></p>`;
    },
    'subscribe': async (d, el) => {
      const g = (d && d.connected !== false && Array.isArray(d.groups) ? d.groups : []).find((x) => Array.isArray(x.plans) && x.plans.length);
      if (!g) return '';
      const P = Number(el.dataset.price) || 0, n = el.dataset.handle || el.dataset.productId, pct = Number(g.plans[0].discountPercent) || 0;
      const label = (p) => { const m = /(\d+)\s*(day|week|month|year)s?/i.exec(p.name || ''); return m ? m[0] : p.name || ''; };
      return `<div role="radiogroup" aria-label="${esc(T(el, 'purchaseOptions'))}" class="vma__list"><label class="vma__choice"><input type="radio" name="sub-${esc(n)}" value="once" checked>${esc(T(el, 'once'))}<small>${money(el, P)}</small></label><label class="vma__choice"><input type="radio" name="sub-${esc(n)}" value="sub">${esc(T(el, 'deliver'))} <select class="blko-vm-input" aria-label="${esc(T(el, 'rhythm'))}" data-vma-plan>${g.plans.map((p) => `<option value="${esc(digits(p.id))}" data-pct="${Number(p.discountPercent) || 0}">${esc(label(p))}</option>`).join('')}</select>${pct ? `<span class="vma__pill" data-vma-save>${esc(fmt(T(el, 'save'), { pct }))}</span>` : ''}<small data-vma-subprice data-price="${P}">${money(el, P * (1 - pct / 100))}</small></label></div>${el.dataset.note ? `<p class="vma__muted" style="margin-top:10px">${esc(el.dataset.note)}</p>` : ''}`;
    },
    'cart-upsell': async (d, el) => {
      const inCart = (el.dataset.cartHandles || '').split(',').filter(Boolean), seen = {}, list = [];
      offers(d, 'upsell').forEach((o) => (o.products || []).forEach((p) => { if (p.handle && !seen[p.handle] && inCart.indexOf(p.handle) < 0) { seen[p.handle] = 1; list.push(p); } }));
      const items = (await Promise.all(list.slice(0, 3).map((p) => detail(el, p)))).filter(Boolean);
      if (!items.length) return '';
      return `<ul class="vma__grid">${items.map((p) => `<li class="vma__card" style="display:grid;gap:10px"><a href="${esc(p.url)}">${img(p.image, p.name)}</a><b>${esc(p.name)}</b><span class="vma__muted">${money(el, p.price)}</span>${p.single ? `<button class="vma__btn vma__btn--ghost" type="button" data-vma-add data-variant="${esc(p.variant)}">${esc(T(el, 'add'))}</button>` : `<a class="vma__btn vma__btn--ghost" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none" href="${esc(p.url)}">${esc(T(el, 'options'))}</a>`}</li>`).join('')}</ul><p class="vma__status" role="status"></p>`;
    },
    'referral': async (d, el) => {
      const prog = d && d.connected !== false && Array.isArray(d.programs) ? d.programs.find((p) => p && (p.friend || p.you)) : null;
      if (!d || d.connected === false || (!prog && !d.link)) return '';
      if (el.dataset.vmaDefault !== 'member') {
        return `<div class="vma__card"><h3 class="vma__title">${esc(T(el, 'guestTitle'))}</h3><p class="vma__muted">${esc(T(el, 'guestText'))}</p><div class="vma__row" style="margin-top:14px"><a class="vma__btn" href="${esc(el.dataset.registerUrl)}">${esc(T(el, 'register'))}</a><a class="vma__btn vma__btn--ghost" href="${esc(el.dataset.loginUrl)}">${esc(T(el, 'login'))}</a></div></div>`;
      }
      const lines = [prog && prog.friend ? fmt(T(el, 'friend'), { reward: prog.friend }) : '', prog && prog.you ? fmt(T(el, 'you'), { reward: prog.you }) : ''].filter(Boolean).join(' ');
      const stats = [['invited', d.invited], ['ordered', d.ordered], ['credit', d.earned]].filter((s) => s[1] != null && s[1] !== '');
      return `<div class="vma__card"><h3 class="vma__title">${esc(T(el, 'memberTitle'))}</h3>${lines ? `<p class="vma__muted">${esc(lines)}</p>` : ''}${d.link ? `<div class="vma__share" style="margin-top:14px"><code>${esc(d.link)}</code><button class="vma__btn vma__btn--ghost" type="button" data-vma-copy="${esc(d.link)}">${esc(T(el, 'copy'))}</button></div>` : ''}${stats.length ? `<dl class="vma__stats">${stats.map((s) => `<div><dt>${esc(T(el, s[0]))}</dt><dd>${esc(s[1])}</dd></div>`).join('')}</dl>` : ''}</div>`;
    },
    'chat': async (d, el) => {
      const qs = (d && d.connected !== false ? d.questions || d.items || [] : []).map((f) => ({ q: plain(f.question || f.q), a: plain(f.answer || f.a) })).filter((f) => f.q && f.a).slice(0, 6);
      if (!qs.length) return '';
      return `<p class="vma__muted" style="margin-bottom:12px">${esc(T(el, 'greeting'))}</p><ul class="vma__list">${qs.map((f, i) => `<li><button class="vma-q" type="button" data-vma-q="${i}">${esc(f.q)}</button><p class="vma__muted" hidden style="padding:8px 4px 0">${esc(f.a)}</p></li>`).join('')}</ul>${el.dataset.contactUrl ? `<a class="vma__btn" style="margin-top:14px;display:inline-flex;align-items:center;text-decoration:none" href="${esc(el.dataset.contactUrl)}">${esc(T(el, 'talk'))}</a>` : ''}`;
    }
  };

  // wrappers that only exist for app blocks: they hide when every app block inside them hid
  const WRAP = '.vma-offers, .vma__cols, .vma__gap, .vma-dock, [data-blko-block="vm-cart-apps"]';
  const off = (n) => { n.hidden = true; n.style.display = 'none'; };
  const collapse = (el) => {
    let w = el.parentElement && el.parentElement.closest(WRAP);
    while (w) {
      if ([...w.querySelectorAll('[data-vma]')].every((k) => k.hasAttribute('data-vma-failed'))) off(w);
      w = w.parentElement && w.parentElement.closest(WRAP);
    }
  };
  const fail = (el) => {
    el.setAttribute('data-vma-failed', '');
    el.removeAttribute('aria-busy');
    if (!el.classList.contains('vma-panel')) off(el);
    collapse(el);
  };
  const form = () => document.querySelector('form[data-vm-cart-add]');
  const field = (name) => {
    const f = form();
    if (!f) return null;
    let i = f.querySelector('[name="' + name + '"]');
    if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = name; f.appendChild(i); }
    return i;
  };
  const total = (el) => {
    const t = el.querySelector('[data-vma-total]');
    if (t) t.textContent = money(el, [...el.querySelectorAll('input[data-price]:checked')].reduce((a, i) => a + Number(i.dataset.price), 0));
  };
  const setQty = (el) => { const r = el.querySelector('input[type=radio]:checked'), f = field('quantity'); if (r && f) f.value = r.value; };
  const url = (el) => {
    const q = [];
    if (el.dataset.productId) q.push('product_id=' + encodeURIComponent(el.dataset.productId));
    if (el.dataset.handle) q.push('handle=' + encodeURIComponent(el.dataset.handle));
    if (el.dataset.collectionIds) q.push('collection_ids=' + encodeURIComponent(el.dataset.collectionIds));
    return el.dataset.endpoint + (q.length ? (el.dataset.endpoint.indexOf('?') < 0 ? '?' : '&') + q.join('&') : '');
  };
  const init = (el) => {
    const fn = render[el.dataset.blkoApp];
    if (!fn || !el.dataset.endpoint) return;
    el.removeAttribute('data-vma-failed');
    el.setAttribute('data-state', 'loading');
    el.setAttribute('aria-busy', 'true');
    getJSON(url(el)).then(
      (d) => fn(d, el).then((html) => {
        if (!html) { fail(el); return; }
        el.querySelector('[data-vma-view]').innerHTML = html;
        el.setAttribute('data-state', 'filled');
        el.removeAttribute('aria-busy');
        total(el);
        if (el.dataset.blkoApp === 'bundle-qty') setQty(el);
      }).catch(() => fail(el)),
      () => { if (!preview) fail(el); }
    );
  };

  const status = (el, text) => { const s = el.querySelector('.vma__status'); if (s) s.textContent = text; };
  const addToBag = (el, items, btn) => {
    const store = document.querySelector('blko-vm-store');
    const body = { items };
    const done = store && typeof store.add === 'function'
      ? store.add(body, { trigger: btn, open: !document.querySelector('[data-bag-mode="page"]') })
      : fetch(root(el) + 'cart/add.js', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => { if (!r.ok) throw new Error('add'); return r.json(); });
    btn.setAttribute('aria-disabled', 'true');
    status(el, '');
    return done.then(() => status(el, T(el, 'added'))).catch((e) => status(el, (e && e.customerMessage) || T(el, 'failed'))).then(() => btn.removeAttribute('aria-disabled'));
  };

  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-vma]');
    if (!el) return;
    total(el);
    const kind = el.dataset.blkoApp;
    if (kind === 'bundle-qty') setQty(el);
    if (kind === 'subscribe') {
      const sel = el.querySelector('select[data-vma-plan]'), sub = el.querySelector('input[value=sub]');
      if (e.target === sel) {
        const pct = Number(sel.selectedOptions[0].dataset.pct) || 0, p = el.querySelector('[data-vma-subprice]'), sv = el.querySelector('[data-vma-save]');
        p.textContent = money(el, Number(p.dataset.price) * (1 - pct / 100));
        if (sv) sv.textContent = pct ? fmt(T(el, 'save'), { pct }) : '';
      }
      const f = field('selling_plan');
      if (f) f.value = sub && sub.checked && sel ? sel.value : '';
    }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const el = b.closest('[data-vma]');
    if (!el) return;
    if (b.hasAttribute('data-vma-add') && b.getAttribute('aria-disabled') !== 'true') {
      let items;
      if (b.dataset.variant) items = [{ id: Number(b.dataset.variant), quantity: 1 }];
      else {
        const cur = document.querySelector('form[data-vm-cart-add] [name="id"]');
        items = [...el.querySelectorAll('input[data-price]:checked')].map((i) => ({ id: Number(i.hasAttribute('data-current') && cur && cur.value ? cur.value : i.dataset.variant), quantity: 1 }));
      }
      if (items.length) addToBag(el, items, b);
    }
    if (b.dataset.vmaCopy) {
      const label = b.textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.vmaCopy).catch(() => {});
      b.textContent = T(el, 'copied');
      setTimeout(() => { b.textContent = label; }, 1800);
    }
    if (b.dataset.vmaQ !== undefined) { const a = b.nextElementSibling; a.hidden = !a.hidden; }
    if (b.classList.contains('vma__retry')) init(el);
  });

  // dock: launchers open one panel at a time
  const panels = () => [...document.querySelectorAll('.vma-panel')];
  const closeAll = (but) => panels().forEach((p) => { if (p !== but) { p.hidden = true; const l = document.querySelector('[aria-controls="' + p.id + '"]'); if (l) l.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('click', (e) => {
    const l = e.target.closest('.vma-launch'), c = e.target.closest('.vma-panel__close');
    if (l) {
      const p = document.getElementById(l.getAttribute('aria-controls'));
      closeAll(p);
      p.hidden = !p.hidden;
      l.setAttribute('aria-expanded', String(!p.hidden));
      if (!p.hidden) p.querySelector('.vma-panel__close').focus();
    }
    if (c) {
      const p = c.closest('.vma-panel'), l2 = document.querySelector('[aria-controls="' + p.id + '"]');
      p.hidden = true;
      if (l2) { l2.setAttribute('aria-expanded', 'false'); l2.focus(); }
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(null); });

  const boot = () => document.querySelectorAll('[data-vma]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
