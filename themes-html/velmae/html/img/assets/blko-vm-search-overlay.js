// Velmae predictive search (FIX3 04/12): a full-width panel that drops from under the header.
// Combobox pattern: focus stays in the field, arrow keys move the active option, Enter opens it.
class VelmaeSearchOverlay extends HTMLElement {
  #listeners;
  #request;
  #timer;
  #trigger;
  #dialog;
  #input;
  #clear;
  #status;
  #results;
  #idle;
  #active = -1;

  connectedCallback() {
    this.#dialog = this.querySelector('dialog');
    this.#input = this.querySelector('input[type="search"]');
    this.#clear = this.querySelector('[data-search-clear]');
    this.#status = this.querySelector('[role="status"]');
    this.#results = this.querySelector('[data-search-results]');
    this.#idle = this.querySelector('.blko-vm-search-idle');
    this.#listeners = new AbortController();
    const options = { signal: this.#listeners.signal };
    document.addEventListener('click', this.#open, options);
    // Search links keep href="/search" for no-JS. With JS they act as buttons that open this panel; the href is
    // removed because some hosts (the Canvas preview) turn every link click into a page visit before we see it.
    this.#arm(document);
    document.addEventListener('keydown', this.#armKeys, options);
    document.addEventListener('shopify:section:load', event => this.#arm(event.target), options);
    this.#dialog.addEventListener('click', event => {
      if (event.target === this.#dialog || event.target.closest('[data-search-close]')) this.#dialog.close();
    }, options);
    this.#dialog.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.isComposing) return;
      event.preventDefault();
      this.#dialog.close();
    }, options);
    this.#dialog.addEventListener('close', () => {
      this.#reset();
      this.#trigger?.focus();
    }, options);
    this.#input.addEventListener('input', this.#queue, options);
    this.#input.addEventListener('compositionend', this.#queue, options);
    this.#input.addEventListener('keydown', this.#keys, options);
    this.#clear?.addEventListener('click', () => {
      this.#input.value = '';
      this.#queue();
      this.#input.focus();
    }, options);
    this.#dialog.addEventListener('pointermove', event => {
      const option = event.target.closest('[data-search-option]');
      if (option) this.#select(this.#options().indexOf(option), false);
    }, options);
    addEventListener('resize', () => this.#dialog.open && this.#place(), options);
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#reset();
  }

  #arm(scope) {
    scope.querySelectorAll('a[data-vm-search-trigger][href], a[data-blko-predictive-open][href]').forEach(link => {
      link.setAttribute('data-search-href', link.getAttribute('href'));
      link.removeAttribute('href');
      link.setAttribute('role', 'button');
      link.setAttribute('tabindex', '0');
    });
  }

  #armKeys = event => {
    if ((event.key !== 'Enter' && event.key !== ' ') || event.isComposing) return;
    const trigger = event.target.closest?.('a[data-search-href]');
    if (!trigger) return;
    event.preventDefault();
    trigger.click();
  };

  #open = event => {
    const trigger = event.target.closest('[data-vm-search-trigger], [data-blko-predictive-open]');
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!this.#dialog.showModal) return;
    event.preventDefault();
    if (this.#dialog.open) return;
    this.#trigger = trigger;
    this.#place();
    this.#dialog.showModal();
    this.#input.select();
    this.#queue();
  };

  // Sit directly under the header while it is on screen; otherwise drop from the top edge.
  #place() {
    const header = document.querySelector('[data-vm-header]');
    const bottom = header ? Math.round(header.getBoundingClientRect().bottom) : 0;
    const top = bottom > 0 && bottom < innerHeight / 2 ? bottom : 0;
    this.#dialog.style.setProperty('--vm-search-top', top + 'px');
  }

  #options() {
    const found = [...this.#results.querySelectorAll('[data-search-option]')];
    if (found.length || !this.#idle || this.#idle.hidden) return found;
    return [...this.#idle.querySelectorAll('[data-search-option]')];
  }

  #select(index, scroll = true) {
    const options = this.#options();
    options.forEach(option => option.setAttribute('aria-selected', 'false'));
    this.#active = index;
    const option = options[index];
    if (!option) {
      this.#input.removeAttribute('aria-activedescendant');
      return;
    }
    option.setAttribute('aria-selected', 'true');
    this.#input.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest' });
  }

  #keys = event => {
    if (event.isComposing) return;
    const options = this.#options();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!options.length) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = this.#active < 0 ? (step > 0 ? 0 : options.length - 1) : (this.#active + step + options.length) % options.length;
      this.#select(next);
    } else if (event.key === 'Enter') {
      const link = options[this.#active]?.querySelector('a');
      if (!link) return;
      event.preventDefault();
      link.click();
    }
  };

  // Stop any pending request; the panel keeps what it shows.
  #cancel() {
    clearTimeout(this.#timer);
    this.#request?.abort();
    this.#results.removeAttribute('aria-busy');
  }

  // Back to the idle panel (popular searches). Only for an empty query, clear, close or a failed request.
  #reset() {
    this.#cancel();
    this.#status.textContent = '';
    this.#results.replaceChildren();
    this.#idle?.removeAttribute('hidden');
    this.#sync();
  }

  // The combobox points at the listboxes on screen, and the active option is cleared.
  #sync() {
    this.#select(-1);
    const scope = this.#results.querySelector('[data-search-option]') || !this.#idle || this.#idle.hidden ? this.#results : this.#idle;
    const ids = [...scope.querySelectorAll('[role="listbox"]')].map(list => list.id).filter(Boolean);
    if (ids.length) this.#input.setAttribute('aria-controls', ids.join(' '));
    else this.#input.removeAttribute('aria-controls');
    this.#input.setAttribute('aria-expanded', String(this.#options().length > 0));
  }

  #queue = event => {
    const query = this.#input.value.trim();
    if (this.#clear) this.#clear.hidden = this.#input.value === '';
    if (event?.isComposing) return;
    if (!query || !this.dataset.suggest) {
      this.#reset();
      return;
    }
    // R2 #7: keep the current results while typing; they are replaced when the new fragment arrives.
    this.#cancel();
    this.#select(-1);
    this.#timer = setTimeout(() => this.#suggest(query), 200);
  };

  // Plain predictive-search JSON (no Section Rendering API): build the product cards in the page.
  #render(products) {
    const money = value => {
      const amount = Number(value);
      if (!Number.isFinite(amount)) return '';
      try {
        return new Intl.NumberFormat(document.documentElement.lang || undefined, { style: 'currency', currency: this.dataset.currency || 'USD' }).format(amount);
      } catch {
        return amount.toFixed(2);
      }
    };
    const group = document.createElement('div');
    group.className = 'blko-vm-search-results';
    const inner = document.createElement('div');
    inner.className = 'blko-vm-search-group blko-vm-search-group--products';
    const heading = document.createElement('h3');
    heading.textContent = this.dataset.heading || '';
    heading.hidden = !heading.textContent;
    const list = document.createElement('ul');
    list.className = 'blko-vm-search-cards';
    list.id = 'SearchSuggestList-' + (this.dataset.section || 'search');
    list.setAttribute('role', 'listbox');
    products.forEach((product, index) => {
      const item = document.createElement('li');
      item.className = 'blko-vm-search-card';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      item.id = `${list.id}-${index + 1}`;
      item.setAttribute('data-search-option', '');
      const link = document.createElement('a');
      link.href = product.url;
      link.tabIndex = -1;
      const thumb = document.createElement('span');
      thumb.className = 'blko-vm-search-thumb';
      const src = product.featured_image?.url || product.image;
      if (src) {
        const img = document.createElement('img');
        img.src = src + (src.includes('?') ? '&' : '?') + 'width=240';
        img.width = 240;
        img.height = 240;
        img.alt = '';
        img.loading = 'lazy';
        thumb.append(img);
      }
      const text = document.createElement('span');
      text.className = 'blko-vm-search-card-text';
      const title = document.createElement('span');
      title.className = 'blko-vm-search-card-title';
      title.textContent = product.title;
      const price = document.createElement('span');
      price.className = 'blko-vm-price';
      price.textContent = product.priceText || money(product.price);
      text.append(title, price);
      link.append(thumb, text);
      item.append(link);
      list.append(item);
    });
    inner.append(heading, list);
    group.append(inner);
    return group;
  }

  // Hosts without /search/suggest.json (the Canvas preview): read the product cards from the results page instead.
  async #fromResults(query, signal) {
    const root = (this.dataset.suggest || '').replace(/search\/suggest(\.json)?$/, '');
    const response = await fetch(new URL(root + 'search?' + new URLSearchParams({ q: query, 'options[prefix]': 'last' }), location.origin), { signal });
    if (!response.ok) throw new Error('Suggestions unavailable');
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const seen = new Set();
    const found = [];
    page.querySelectorAll('.blko-vm-card').forEach(card => {
      const link = card.querySelector('.blko-vm-card-name a');
      const url = link && new URL(link.getAttribute('href'), location.origin).pathname;
      if (!url || seen.has(url) || found.length >= 4) return;
      seen.add(url);
      found.push({
        title: link.textContent.trim(),
        url,
        image: card.querySelector('img.blko-vm-card-image')?.getAttribute('src') || '',
        priceText: card.querySelector('[data-card-price]')?.textContent.replace(/\s+/g, ' ').trim() || ''
      });
    });
    return found;
  }

  async #suggest(query) {
    const controller = new AbortController();
    this.#request = controller;
    this.#status.textContent = 'Searching…';
    this.#results.setAttribute('aria-busy', 'true');
    const url = new URL(this.dataset.suggest, location.origin);
    url.search = new URLSearchParams({
      q: query,
      'resources[type]': 'product',
      'resources[limit]': '4',
      'resources[options][unavailable_products]': 'last'
    });
    try {
      const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } }).catch(error => {
        if (controller.signal.aborted) throw error;
        return null;
      });
      let products = [];
      if (response?.ok) {
        const data = await response.json();
        products = data?.resources?.results?.products ?? [];
      } else {
        products = await this.#fromResults(query, controller.signal);
      }
      if (controller.signal.aborted) return;
      this.#sync();
      if (!products.length) {
        this.#status.textContent = 'No suggestions';
        this.#results.replaceChildren();
        this.#idle?.removeAttribute('hidden');
        this.#sync();
        return;
      }
      this.#results.replaceChildren(this.#render(products));
      this.#status.textContent = `${products.length} ${products.length === 1 ? 'product' : 'products'} suggested`;
      this.#idle?.setAttribute('hidden', '');
      this.#sync();
    } catch {
      if (!controller.signal.aborted) {
        this.#status.textContent = '';
        const note = document.createElement('p');
        note.className = 'blko-vm-search-none';
        note.textContent = 'Suggestions did not load. Press Enter to see all results.';
        this.#results.replaceChildren(note);
        this.#idle?.removeAttribute('hidden');
        this.#sync();
      }
    } finally {
      if (!controller.signal.aborted) this.#results.removeAttribute('aria-busy');
    }
  }
}

if (!customElements.get('blko-vm-search-overlay')) {
  customElements.define('blko-vm-search-overlay', VelmaeSearchOverlay);
}
