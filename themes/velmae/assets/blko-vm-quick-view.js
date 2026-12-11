class VelmaeQuickView extends HTMLElement {
  #listeners;
  #request;
  #trigger;
  #dialog;
  #body;
  #status;
  #link;

  connectedCallback() {
    this.#dialog = this.querySelector('dialog');
    this.#body = this.querySelector('[data-quick-content]');
    this.#status = this.querySelector('[role="status"]');
    this.#link = this.querySelector('[data-quick-pdp]');
    this.#listeners = new AbortController();
    const options = { signal: this.#listeners.signal };
    document.addEventListener('click', this.#open, options);
    this.#dialog.addEventListener('click', event => {
      if (event.target === this.#dialog || event.target.closest('[data-quick-close]')) this.#dialog.close();
    }, options);
    this.#dialog.addEventListener('close', () => {
      this.#request?.abort();
      if (!document.querySelector('[data-blko-vm-cart-drawer][open], [data-blko-vm-cart-drawer] dialog[open]')) {
        this.#trigger?.focus();
      }
    }, options);
    document.addEventListener('blko:cart:add', event => {
      if (!this.#dialog.open || !this.#dialog.contains(event.detail?.trigger)) return;
      queueMicrotask(() => {
        const drawer = document.querySelector('[data-blko-vm-cart-drawer][open], [data-blko-vm-cart-drawer] dialog[open]');
        if (!drawer || !this.#dialog.open) return;
        const trigger = this.#trigger;
        this.#dialog.close();
        drawer.addEventListener('close', () => trigger?.focus(), { once: true });
      });
    }, options);
    this.#body.addEventListener('blko:shade', event => {
      const url = new URL(this.#link.href);
      url.searchParams.set('variant', event.detail.variantId);
      this.#link.href = url.href;
      const notify = this.#body.querySelector('[data-quick-notify]');
      if (notify) notify.hidden = event.detail.available;
    }, options);
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#request?.abort();
  }

  #open = async event => {
    const trigger = event.target.closest('a[data-vm-quick-trigger]');
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!this.#dialog.showModal || !this.dataset.section || this.#dialog.open) return;
    event.preventDefault();
    this.#trigger = trigger;
    this.#link.href = trigger.href;
    this.#body.replaceChildren();
    this.#status.textContent = 'Loading product…';
    this.#dialog.showModal();
    this.#request?.abort();
    const controller = new AbortController();
    this.#request = controller;
    try {
      // No Section Rendering API: read the plain product page and lift image, title, price and the add form.
      const response = await fetch(trigger.href, { signal: controller.signal });
      if (!response.ok) throw new Error('Product unavailable');
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const form = html.querySelector('form[data-vm-cart-add]');
      const title = html.querySelector('.blko-vm-product-title h1, h1');
      if (!form || !title) throw new Error('Missing product response');
      if (controller.signal.aborted) return;
      const card = document.createElement('div');
      card.className = 'blko-vm-quick-card';
      const src = html.querySelector('meta[property="og:image"]')?.content;
      if (src) {
        const media = document.createElement('div');
        media.className = 'blko-vm-quick-media';
        const img = document.createElement('img');
        img.src = src;
        img.alt = title.textContent.trim();
        media.append(img);
        card.append(media);
      }
      const info = document.createElement('div');
      info.className = 'blko-vm-quick-info';
      const name = document.createElement('h3');
      name.className = 'blko-vm-quick-name';
      name.textContent = title.textContent.trim();
      info.append(name);
      const price = html.querySelector('[data-vm-price]');
      if (price) info.append(document.importNode(price, true));
      info.append(document.importNode(form, true));
      card.append(info);
      this.#body.replaceChildren(card);
      this.#status.textContent = '';
      // Quick view exists to choose: open the shade swatches straight away (the card's own picker, no extra tap).
      this.#body.querySelector('blko-vm-shades')?.expand?.();
    } catch {
      if (!controller.signal.aborted) this.#status.textContent = 'Quick view is unavailable. Open the product page to continue.';
    }
  };
}

if (!customElements.get('blko-vm-quick-view')) {
  customElements.define('blko-vm-quick-view', VelmaeQuickView);
}
