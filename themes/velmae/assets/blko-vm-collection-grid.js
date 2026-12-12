class VelmaeCollectionFilters extends HTMLElement {
  #form;

  connectedCallback() {
    this.#form = this.querySelector('form');
    if (!this.#form?.requestSubmit) return;
    this.#form.querySelector('[type="submit"]').hidden = true;
    this.#mock = new URL(this.#form.action, location.href).pathname.endsWith('.html');
    this.#form.addEventListener('change', this.#apply);
    this.#form.querySelector('[data-filters-apply]')?.addEventListener('click', this.#submit);
    this.querySelectorAll('[data-filters-close], [data-filters-apply]').forEach(button => {
      button.hidden = false;
      if (button.matches('[data-filters-close]')) button.addEventListener('click', this.#close);
    });
    this.addEventListener('keydown', this.#key);
    document.addEventListener('click', this.#outside);
  }

  disconnectedCallback() {
    this.#form?.removeEventListener('change', this.#apply);
    this.removeEventListener('keydown', this.#key);
    document.removeEventListener('click', this.#outside);
  }

  // Desktop panel is a dropdown: a click elsewhere on the page closes it.
  #outside = event => {
    const disclosure = this.querySelector('details');
    if (!disclosure?.open || this.contains(event.target) || matchMedia('(max-width: 680px)').matches) return;
    disclosure.open = false;
  };

  #close = () => {
    const disclosure = this.querySelector('details');
    if (!disclosure?.open) return;
    disclosure.open = false;
    disclosure.querySelector('summary')?.focus();
  };

  #key = event => {
    if (event.key === 'Escape') this.#close();
  };

  // Ticking a box never reloads the page: the drawer keeps its scroll and focus, the count on the
  // "Show N products" button updates in place, and the filters are applied when that button is pressed.
  // Shopify: the button submits the form (filter.* params, state comes back from filter.values[].active).
  // Static mock (form action is an .html file, nothing to filter server side): the same state filters the cards here.
  #timer;
  #pending;
  #mock = false;

  #apply = event => {
    if (!event.target.matches('select, input[type="checkbox"], input[type="number"]')) return;
    if (!this.#form.reportValidity()) return;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.#count(), 200);
  };

  get #items() {
    return Array.from(document.querySelectorAll('.blko-vm-collection-item'));
  }

  #state() {
    const data = new FormData(this.#form);
    const price = key => (data.get(key) === '' || data.get(key) === null ? null : Number(data.get(key)));
    return {
      stock: data.getAll('filter.v.availability'),
      type: data.getAll('filter.p.product_type'),
      shade: data.getAll('filter.v.option.shade'),
      min: price('filter.v.price.gte'),
      max: price('filter.v.price.lte')
    };
  }

  #matches(item, state) {
    const chips = Array.from(item.querySelectorAll('[data-shade][data-name]'));
    const cents = chips.map(chip => Number(chip.dataset.price)).filter(Boolean);
    const price = cents.length ? Math.min(...cents) / 100 : Number(item.querySelector('.blko-vm-price')?.textContent.match(/[\d.]+/)?.[0] || 0);
    const inStock = chips.length ? chips.some(chip => chip.dataset.available !== 'false') : true;
    return (!state.stock.length || state.stock.includes(inStock ? '1' : '0')) &&
      (!state.type.length || state.type.includes(item.dataset.productType)) &&
      (!state.shade.length || chips.some(chip => state.shade.includes(chip.dataset.name))) &&
      (state.min === null || price >= state.min) && (state.max === null || price <= state.max);
  }

  #label(button, total) {
    if (!button || total === '' || total === undefined) return;
    const template = Number(String(total).replace(/\D/g, '')) === 1 ? button.dataset.one : button.dataset.other;
    button.textContent = template ? template.replace('__COUNT__', total) : button.textContent.replace(/\d[\d,.]*/, total);
  }

  async #count() {
    const done = this.#form.querySelector('[data-filters-apply]');
    if (this.#mock) {
      const state = this.#state();
      this.#label(done, this.#items.filter(item => this.#matches(item, state)).length);
      return;
    }
    this.#pending?.abort();
    this.#pending = new AbortController();
    const url = new URL(this.#form.action, location.href);
    new FormData(this.#form).forEach((value, key) => { if (value !== '') url.searchParams.append(key, value); });
    try {
      const response = await fetch(url, { signal: this.#pending.signal });
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      this.#label(done, doc.querySelector('.blko-vm-collection-count')?.textContent.match(/\d[\d,.]*/)?.[0] || '');
    } catch {
      // The count stays as it was; pressing the button still applies the filters.
    }
  }

  #submit = () => {
    if (!this.#mock) {
      this.#form.requestSubmit();
      return;
    }
    const state = this.#state();
    let shown = 0;
    this.#items.forEach(item => {
      const match = this.#matches(item, state);
      item.hidden = !match;
      if (match) shown += 1;
    });
    const count = document.querySelector('.blko-vm-collection-count');
    if (count) count.textContent = count.textContent.replace(/\d[\d,.]*/, shown);
    this.#close();
  };
}

if (!customElements.get('blko-vm-collection-filters')) {
  customElements.define('blko-vm-collection-filters', VelmaeCollectionFilters);
}

// Cards keep their shade chips out of sight until "Select shade" is pressed.
document.addEventListener('click', event => {
  const trigger = event.target.closest('.blko-vm-collection-card [data-select-shade]');
  if (trigger && event.defaultPrevented) trigger.closest('.blko-vm-collection-card').dataset.picking = '';
});

class VelmaeCollectionMore extends HTMLElement {
  connectedCallback() {
    const body = this.querySelector('.blko-vm-collection-seo-body');
    const button = this.querySelector('button');
    if (!body || !button) return;
    this.dataset.clamp = '';
    if (body.scrollHeight <= body.clientHeight + 2) {
      delete this.dataset.clamp;
      return;
    }
    button.hidden = false;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      button.textContent = open ? 'Read more' : 'Read less';
      if (open) this.dataset.clamp = '';
      else delete this.dataset.clamp;
    });
  }
}

if (!customElements.get('blko-vm-collection-more')) {
  customElements.define('blko-vm-collection-more', VelmaeCollectionMore);
}
