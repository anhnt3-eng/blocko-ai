/* vm-preview: Desktop / Mobile toggle for every thumbnail. */
const board = document.querySelector('[data-vmp]');
board?.querySelectorAll('[data-vmp-view]').forEach((b) => b.addEventListener('click', () => {
  board.dataset.view = b.dataset.vmpView;
  board.querySelectorAll('[data-vmp-view]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const w = b.dataset.vmpView === 'mobile' ? 390 : 1440;
  board.querySelectorAll('.vmp__thumb iframe').forEach((f) => { f.style.transform = `scale(${(w === 390 ? 100 : 240) / w})`; });
}));
