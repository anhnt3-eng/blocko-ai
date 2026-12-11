/* vm-order: HTML-stage mock. ?order=1048 or ?order=992 picks the order; Liquid renders the real order (order.customer_url). */
const MOCK = { '1048': ['Placed on 29 November. We are packing your order.'], '992': ['Placed on 17 October. Delivered on 22 October.'] };
const no = new URLSearchParams(location.search).get('order');
if (no && MOCK[no]) {
  document.querySelectorAll('[data-vmo-order]').forEach((n) => { n.hidden = n.dataset.vmoOrder !== no; });
  document.querySelector('[data-vmo-title]').textContent = `Order #${no}`;
  document.querySelector('[data-vmo-lede]').textContent = MOCK[no][0];
  const c = document.querySelector('[data-vmo-crumb]'); if (c) c.textContent = `Order #${no}`;
  document.title = `Order #${no} | Velmae makeup and skin prep`;
}
