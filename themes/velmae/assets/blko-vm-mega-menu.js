// Mega menu: hover intent on pointer devices, ArrowDown / Escape on keyboard, closes on leave or focus out.
class VelmaeMegaMenu extends HTMLElement {
  connectedCallback() {
    this.listeners?.abort();
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const wide = matchMedia('(min-width: 881px)');
    let openTimer = 0;
    let closeTimer = 0;
    this.current = null;

    const panelFor = trigger => trigger && this.querySelector(`[data-vm-mega-panel="${CSS.escape(trigger.dataset.vmMenuTrigger)}"]`);
    const triggers = () => document.querySelectorAll('[data-vm-menu-trigger]');
    const place = () => {
      const header = document.querySelector('[data-vm-header]');
      if (header) this.style.setProperty('--vm-mega-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
    };
    const sync = () => triggers().forEach(trigger => {
      const panel = panelFor(trigger);
      if (!panel) return;
      trigger.setAttribute('aria-controls', panel.id);
      trigger.setAttribute('aria-expanded', String(this.current === trigger));
    });
    const close = (returnFocus = false) => {
      clearTimeout(openTimer);
      const trigger = this.current;
      this.querySelectorAll('[data-vm-mega-panel]').forEach(panel => { panel.hidden = true; });
      this.current = null;
      sync();
      if (returnFocus) trigger?.focus();
    };
    const open = trigger => {
      clearTimeout(closeTimer);
      const panel = panelFor(trigger);
      if (!panel || !wide.matches) return close();
      place();
      this.querySelectorAll('[data-vm-mega-panel]').forEach(other => { other.hidden = other !== panel; });
      this.current = trigger;
      sync();
      return panel;
    };
    const later = () => { clearTimeout(openTimer); clearTimeout(closeTimer); closeTimer = setTimeout(() => close(), 180); };

    document.addEventListener('pointerover', event => {
      if (event.pointerType === 'touch') return;
      const trigger = event.target.closest?.('[data-vm-menu-trigger]');
      if (trigger && panelFor(trigger)) {
        clearTimeout(closeTimer);
        clearTimeout(openTimer);
        openTimer = setTimeout(() => open(trigger), this.current ? 0 : 90);
      } else if (this.current && !event.target.closest?.('[data-vm-mega-panel], [data-vm-header] nav')) later();
    }, { signal });
    document.addEventListener('pointerleave', later, { signal });
    this.addEventListener('pointerenter', () => clearTimeout(closeTimer), { signal });
    document.addEventListener('keydown', event => {
      const trigger = event.target.closest?.('[data-vm-menu-trigger]');
      if (trigger && event.key === 'ArrowDown') {
        const panel = open(trigger);
        if (panel) { event.preventDefault(); panel.querySelector('a[href]:not([tabindex="-1"])')?.focus(); }
      } else if (event.key === 'Escape' && this.current) {
        event.preventDefault();
        close(true);
      }
    }, { signal });
    document.addEventListener('focusin', event => {
      if (this.current && !this.contains(event.target) && event.target !== this.current) close();
    }, { signal });
    addEventListener('scroll', () => { if (this.current) place(); }, { signal, passive: true });
    wide.addEventListener('change', () => close(), { signal });
    document.addEventListener('shopify:section:load', sync, { signal });
    document.addEventListener('shopify:section:select', event => {
      if (event.target.contains(this)) open(triggers()[0]);
    }, { signal });
    document.addEventListener('shopify:section:deselect', event => {
      if (event.target.contains(this)) close();
    }, { signal });
    sync();
  }

  disconnectedCallback() {
    this.listeners?.abort();
    document.querySelectorAll('[data-vm-menu-trigger]').forEach(link => {
      for (const attr of ['aria-controls', 'aria-expanded']) link.removeAttribute(attr);
    });
  }
}

if (!customElements.get('blko-vm-mega')) customElements.define('blko-vm-mega', VelmaeMegaMenu);

// Mobile menu drawer (below 880px). <dialog> traps focus and closes on Esc; this adds aria-expanded, scroll lock and close on link or backdrop.
(() => {
  if (window.blkoVmMobileMenu) return;
  window.blkoVmMobileMenu = true;
  const openers = () => document.querySelectorAll('[data-vm-mobile-open]');
  const release = dialog => {
    document.documentElement.classList.remove('blko-vm-menu-open');
    openers().forEach(button => button.setAttribute('aria-expanded', 'false'));
    if (dialog.dataset.vmReturnFocus === '1' && !document.querySelector('dialog[open]')) openers()[0]?.focus();
    delete dialog.dataset.vmReturnFocus;
  };
  document.addEventListener('click', event => {
    const opener = event.target.closest?.('[data-vm-mobile-open]');
    if (opener) {
      const dialog = document.getElementById(opener.getAttribute('aria-controls'));
      if (dialog && !dialog.open) {
        dialog.showModal();
        dialog.dataset.vmReturnFocus = '1';
        document.documentElement.classList.add('blko-vm-menu-open');
        openers().forEach(button => button.setAttribute('aria-expanded', 'true'));
      }
      return;
    }
    const dialog = event.target.closest?.('dialog[data-vm-mobile-menu]') || (event.target.matches?.('dialog[data-vm-mobile-menu]') ? event.target : null);
    if (!dialog) return;
    if (event.target === dialog || event.target.closest('[data-vm-mobile-close]')) dialog.close();
    else if (event.target.closest('a[href]')) { dialog.dataset.vmReturnFocus = '0'; dialog.close(); }
  });
  document.addEventListener('close', event => {
    if (event.target.matches?.('dialog[data-vm-mobile-menu]')) release(event.target);
  }, true);
  matchMedia('(min-width: 881px)').addEventListener('change', event => {
    if (event.matches) document.querySelectorAll('dialog[data-vm-mobile-menu][open]').forEach(dialog => dialog.close());
  });
})();
