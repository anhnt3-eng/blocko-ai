/* vm-form: validates in the browser, shows one error line or the done panel. No network in the HTML stage; Shopify posts the form in Liquid. ?state=error|success opens that state. */
document.querySelectorAll('[data-vmf]').forEach((root) => {
  const form = root.querySelector('[data-vmf-form]');
  const status = root.querySelector('[data-vmf-status]');
  const done = root.querySelector('[data-vmf-done]');
  if (!form) return;
  const set = (s) => { root.dataset.vmfState = s; if (done) done.hidden = s !== 'success'; };
  const fail = () => { if (status) status.textContent = root.dataset.vmfError || 'Check the fields above and try again.'; set('error'); };
  const want = new URLSearchParams(location.search).get('state');
  if (want === 'error') fail(); else if (want === 'success') set('success'); else set('default');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { fail(); form.reportValidity(); return; }
    if (root.dataset.vmfMatch) {
      const [a, b] = root.dataset.vmfMatch.split(',').map((s) => form.querySelector(s));
      const min = +root.dataset.vmfMin || 0;
      if (a.value !== b.value || a.value.length < min) { a.setAttribute('aria-invalid', 'true'); b.setAttribute('aria-invalid', 'true'); fail(); return; }
    }
    form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
    if (status) status.textContent = '';
    set('success');
    done?.querySelector('[tabindex="-1"]')?.focus();
  });
});
