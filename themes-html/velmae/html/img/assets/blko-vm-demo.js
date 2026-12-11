// Mock only: canonical points at the example host in the file; on a served copy make it this origin so it validates.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', location.origin + location.pathname);
});
/* Velmae static demo runtime (copied to website/theme-demos/velmae/img/assets/blko-vm-demo.js by vm-web-demo.mjs).
   The demo has no Shopify server, so the theme's own requests are answered here from blko-vm-demo-data.json (answers
   recorded from the theme preview): the cart API (a demo bag kept in sessionStorage), the bag sections, product JSON,
   quick view, search suggestions, recommendations and recently viewed cards. Nothing else changes in the theme.
   Bag sections are rebuilt from the recordings: one recorded line per variant, the bag around them recorded at each
   spend step (under free shipping, under the gift, gift unlocked) with the amounts filled in.
   ?nopop (website preview): no sign-up popup or cookie bar. Checkout and other store forms stay on the page. */
(() => {
  const KEY = 'blko-vm-demo-bag';
  const base = new URL('.', document.currentScript.src);
  const realFetch = window.fetch.bind(window);
  let data;
  const load = () => (data ||= realFetch(new URL('blko-vm-demo-data.json', base)).then(r => r.json()));

  if (/[?&]nopop/.test(location.search)) {
    try { localStorage.setItem('blko-vm-demo-nopop', '1'); } catch {}
    document.documentElement.setAttribute('data-vm-nopop', '');
    const s = document.createElement('style');
    s.textContent = 'blko-vm-popup,blko-vm-cookie,.blko-vm-cookie{display:none!important}';
    document.head.append(s);
  }

  const money = c => '$' + (c % 100 ? (c / 100).toFixed(2) : String(c / 100));
  const state = d => {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY));
      if (Array.isArray(s)) return s;
    } catch {}
    return d.seed.map(([id, quantity]) => ({ key: `${id}:preview`, id, quantity, gift: false }));
  };
  const save = s => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const item = (d, l) => {
    const src = d.variants[l.id].item;
    const price = l.price ?? src.final_price ?? src.price;
    return { ...src, properties: l.gift ? { _blko_vm_sample: '1' } : {}, key: l.key, quantity: l.quantity, line_price: price * l.quantity, final_line_price: price * l.quantity,
      original_line_price: (src.original_price ?? price) * l.quantity };
  };
  const cart = (d, s) => {
    const items = s.map(l => item(d, l));
    const total = items.reduce((a, i) => a + i.final_line_price, 0);
    return { ...d.cartBase, items, item_count: items.reduce((a, i) => a + i.quantity, 0), total_price: total,
      items_subtotal_price: total, original_total_price: total, discount_codes: [] };
  };

  function bagHTML(d, s, id) {
    const mode = /page/.test(id) ? 'cart-page' : 'cart-drawer';
    if (!s.length) return d.empty[mode].replace(/data-section="[\w-]+"/, `data-section="${id}"`);
    const c = cart(d, s);
    const sub = c.items_subtotal_price;
    const step = sub >= 6000 ? 'b2' : sub >= 4500 ? 'b1' : 'b0';
    const lines = s.map((l, i) => {
      let h = d.lines[mode][l.id];
      h = h.split(`${l.id}:preview`).join(l.key).replace(/data-index="\d+"/, `data-index="${i + 1}"`)
        .replace(/(id|for)="(Bag(?:Shade|Qty|Plan)[\w-]*?)-\d+"/g, `$1="$2-${i + 1}"`)
        .replace(/(name="updates\[\]" value=")\d+/, `$1${l.quantity}`)
        .replace(/(<div class="blko-vm-bag-line-price">\s*<span class="blko-vm-price">)\s*[^<]*/, `$1${money(c.items[i].final_line_price)}`);
      return h;
    }).join('');
    const doc = new DOMParser().parseFromString(d.chrome[step][mode].replace('<!--LINES-->', lines), 'text/html');
    const root = doc.body;
    const bagEl = root.querySelector('blko-vm-bag');
    if (bagEl) bagEl.dataset.section = id;
    root.querySelectorAll('[data-cart-count]').forEach(n => { n.textContent = c.item_count; });
    const over = root.querySelector('.blko-vm-bag-overview > span');
    if (over) over.textContent = c.item_count + (c.item_count === 1 ? ' item' : ' items');
    const goal = root.querySelector('.blko-vm-bag-goal strong');
    if (goal && step !== 'b2') goal.textContent = money((step === 'b0' ? 4500 : 6000) - sub);
    const meter = root.querySelector('.blko-vm-bag-meter');
    if (meter) meter.style.setProperty('--blko-vm-bag-progress', Math.min(100, sub / 60) + '%');
    const prog = root.querySelector('.blko-vm-bag-meter progress');
    if (prog) prog.setAttribute('value', String(Math.min(sub, 6000)));
    root.querySelectorAll('.blko-vm-bag-milestones li').forEach((li, i) => { li.dataset.reached = String(sub >= [4500, 6000][i]); });
    root.querySelectorAll('.blko-vm-bag-gift p').forEach(p => {
      if (/Spend \$/.test(p.textContent)) p.textContent = p.textContent.replace(/\$[\d.]+/, money(6000 - sub));
    });
    const rows = root.querySelector('.blko-vm-bag-rows dd');
    if (rows) rows.textContent = `${money(sub)} USD`;
    const total = root.querySelectorAll('.blko-vm-bag-total strong');
    if (total.length > 1) total[total.length - 1].textContent = `${money(sub)} USD`;
    return root.innerHTML;
  }

  const ok = (body, type = 'application/json') =>
    new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: 200, headers: { 'Content-Type': type } });
  const fail = (status, description) => new Response(JSON.stringify({ status, message: description, description }),
    { status, headers: { 'Content-Type': 'application/json' } });

  function readBody(body) {
    if (!body) return {};
    if (body instanceof FormData) {
      const o = { properties: {} };
      for (const [k, v] of body) {
        const m = k.match(/^properties\[(.+)\]$/);
        if (m) o.properties[m[1]] = v; else o[k] = v;
      }
      return o;
    }
    try { return JSON.parse(body); } catch { return {}; }
  }

  function add(d, s, body) {
    const items = body.items || [{ id: body.id, quantity: body.quantity, properties: body.properties }];
    const added = [];
    for (const it of items) {
      const fix = d.alias[it.id];  // a product page's own variant id (see vm-web-demo.mjs): the store variant, at the page's price
      const id = fix ? fix.id : Number(it.id);
      const qty = Math.max(1, Number(it.quantity) || 1);
      const gift = it.properties?._blko_vm_sample === '1';
      const v = d.variants[id];
      if (!v || !v.available || !v.item) return { error: fail(422, 'This shade is sold out.') };
      const key = gift ? `${id}:sample` : `${id}:preview`;
      const line = s.find(l => l.key === key);
      if (line) line.quantity += gift ? 0 : qty;
      else s.push({ key, id, quantity: gift ? 1 : qty, gift, ...(fix ? { price: fix.price } : {}) });
      added.push(item(d, s.find(l => l.key === key)));
    }
    return { added };
  }

  function change(s, body) {
    const id = String(body.id ?? body.line);
    const i = /^\d+$/.test(id) && !s.some(l => l.key === id) ? Number(id) - 1 : s.findIndex(l => l.key === id || String(l.id) === id);
    if (i < 0 || !s[i]) return false;
    const q = Number(body.quantity);
    if (q <= 0) s.splice(i, 1); else s[i].quantity = q;
    return true;
  }

  function withSections(d, s, payload, body, url) {
    const ids = String(body.sections || url.searchParams.get('sections') || '').split(',').filter(Boolean);
    if (ids.length) payload.sections = Object.fromEntries(ids.map(id => [id, /cart/.test(id) ? bagHTML(d, s, id) : null]));
    return payload;
  }

  async function answer(url, init) {
    const d = await load();
    const p = url.pathname;
    const s = state(d);
    const body = readBody(init?.body);
    const cartApi = p.match(/\/cart(?:\/(add|change|update|clear))?(?:\.js(?:on)?)?$/);
    if (cartApi && (cartApi[1] || /\.js(on)?$/.test(p))) {
      const op = cartApi[1];
      if (op === 'add') {
        const r = add(d, s, body);
        if (r.error) return r.error;
        save(s);
        return ok(withSections(d, s, body.items ? { items: r.added } : { ...r.added[0] }, body, url));
      }
      if (op === 'change') { change(s, body); save(s); }
      if (op === 'clear') { s.length = 0; save(s); }
      if (op === 'update') {
        for (const [k, q] of Object.entries(body.updates || {})) change(s, { id: k, quantity: q });
        if (Array.isArray(body.updates)) body.updates.forEach((q, i) => { if (s[i]) s[i].quantity = Number(q); });
        for (let i = s.length - 1; i >= 0; i--) if (s[i].quantity <= 0) s.splice(i, 1);
        save(s);
        const c = cart(d, s);
        if (body.discount) c.discount_codes = String(body.discount).split(',').filter(Boolean).map(code => ({ code, applicable: false }));
        return ok(withSections(d, s, c, body, url));
      }
      return ok(withSections(d, s, cart(d, s), body, url));
    }
    if (url.searchParams.has('sections')) return ok(withSections(d, s, {}, {}, url).sections || {});
    const sid = url.searchParams.get('section_id') || '';
    const file = p.split('/').pop();
    const handle = (p.match(/\/products\/([\w-]+?)(?:\.js)?$/) || [])[1] || d.files[file];
    if (/\.js$/.test(p) && handle && d.products[handle]) return ok(d.products[handle]);
    if (/quick-view/.test(sid) && handle) return ok(d.quick[handle] || '', 'text/html');
    if (sid === 'product-recs') return ok('', 'text/html');  // the shelf is not in the demo
    if (sid === 'blko-vm-wish-item') {
      // Saved shades card. A shade saved on a demo product page carries the page's fixture id: answer with the store
      // variant of the same shade and keep the saved id on the card, so the page does not forget the shade.
      const v = url.searchParams.get('variant') || '';
      const real = d.alias?.[v]?.id ?? v;
      const html = d.wish?.[handle]?.[real] ?? (real ? d.wish?.[handle]?.[''] : undefined);
      if (html === undefined) return new Response('Not found', { status: 404 });
      return ok(real !== v ? html.replaceAll(`data-variant="${real}"`, `data-variant="${v}"`) : html, 'text/html');
    }
    if (/search/.test(sid)) {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      const keys = Object.keys(d.search);
      const k = d.search[q] !== undefined ? q
        : keys.filter(x => x.startsWith(q) && q).sort((a, b) => a.length - b.length)[0]
        || keys.filter(x => q.startsWith(x)).sort((a, b) => b.length - a.length)[0] || 'zzqx';
      return ok(d.search[k], 'text/html');
    }
    if (handle && d.recent[handle] && !sid) return ok(`<!doctype html><html><body>${d.recent[handle]}</body></html>`, 'text/html');
    return null;
  }

  const shopify = url => url.origin === location.origin && (
    /\/(cart(\/(add|change|update|clear))?(\.js(on)?)?|products\/[\w-]+(\.js)?|search\/suggest|recommendations\/products)$/.test(url.pathname)
    || url.searchParams.has('section_id') || url.searchParams.has('sections'));

  window.fetch = async (input, init) => {
    const req = input instanceof Request ? input : null;
    const url = new URL(req ? req.url : String(input), location.href);
    if (!shopify(url)) return realFetch(input, init);
    const r = await answer(url, req && !init ? { method: req.method, body: await req.clone().text() } : init);
    return r || realFetch(input, init);
  };

  // Every page is rendered with the demo bag (data.seed). Once the visitor changed it, bring the header count and the
  // drawer up to date on load, as a server would render them.
  let changed = false;
  try { changed = sessionStorage.getItem(KEY) !== null; } catch {}
  if (changed) {
    document.addEventListener('DOMContentLoaded', () => load().then(d => {
      const s = state(d);
      const c = cart(d, s);
      document.querySelectorAll('blko-vm-bag').forEach(bag => {
        const fresh = new DOMParser().parseFromString(bagHTML(d, s, bag.dataset.section), 'text/html').querySelector('[data-bag-content]');
        const old = bag.querySelector('[data-bag-content]');
        if (fresh && old) { fresh.querySelectorAll('[data-vm-reveal]').forEach(n => n.classList.add('vm-in')); old.replaceWith(fresh); }
        bag.querySelectorAll('[data-cart-count]').forEach(n => { n.textContent = c.item_count; });
      });
      document.dispatchEvent(new CustomEvent('blko:cart:updated', { detail: c }));
    }));
  }

  // Store forms (checkout, sign-up, account, contact) have no server here: keep the visitor on the page.
  document.addEventListener('submit', e => {
    const f = e.target;
    const action = f.getAttribute('action') || '';
    if (f.method?.toLowerCase() !== 'post' || /cart\/add/.test(action)) return;
    e.preventDefault();
    const status = f.closest('blko-vm-bag')?.querySelector('[data-bag-status]');
    if (status && e.submitter?.name === 'checkout') status.textContent = 'Checkout is off in this demo.';
  }, true);
})();
