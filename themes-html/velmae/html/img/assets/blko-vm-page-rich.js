/* vm-page-rich: demo states only (?state=short|long|images|noimage). The page is complete without this file; Liquid renders page.content. */
const state = new URLSearchParams(location.search).get('state');
if (state) {
  const prose = document.querySelector('[data-vm-prose]');
  const tpl = document.querySelector(`template[data-vm-state="${state}"]`);
  if (prose && tpl) prose.innerHTML = tpl.innerHTML;
  if (state === 'noimage') {
    const hero = document.querySelector('[data-blko-block="vm-page-hero"]');
    if (hero) {
      hero.querySelector('.vm-ph__img')?.remove();
      hero.classList.add('vm-ph--noimage');
      const panel = hero.querySelector('.vm-ph__panel');
      panel.insertAdjacentHTML('afterbegin', '<span class="vm-ph__badge"><svg class="vm-ic" aria-hidden="true" focusable="false"><use href="img/assets/blko-vm-icons.svg#i-book"/></svg></span>');
    }
  }
}
