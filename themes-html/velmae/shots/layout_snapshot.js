() => {
  const CAP = 1500, SKIP = /announce|rotator|ticker|marquee/;
  window.scrollTo(0, 0); // sticky headers must sit at their natural spot
  const r = Math.round, sx = 0, sy = 0;
  const base = (el) => {
    const c = [...el.classList].filter((x) => x.startsWith('blko-'));
    return c.find((x) => !x.includes('--')) || c[0] || null;
  };
  const excluded = (el) => {
    if (el.closest('[data-blko-mock-only]')) return true;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      if ([...p.classList].some((x) => SKIP.test(x))) return true;
      if (getComputedStyle(p).position === 'fixed') return true; // drawers, cookie, chat
    }
    return false;
  };
  const topOf = (el) => { // top-level section: child of <main>, or body-level header/footer
    let p = el;
    while (p && p.parentElement && !['MAIN', 'BODY'].includes(p.parentElement.tagName)) p = p.parentElement;
    return p;
  };
  const keyed = new Map(), counters = new Map(), lastBottom = new Map(), items = [];
  let truncated = false;
  for (const el of document.body.querySelectorAll('[class*="blko-"]')) { // html/body classes (a11y, theme) differ by platform: not part of keys
    const cls = base(el);
    if (!cls || excluded(el)) continue;
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || rect.width < 1 || rect.height < 1 ||
        rect.bottom <= 0 || rect.right <= 0) continue; // also skips offscreen skip-links
    let parent = el.parentElement;
    while (parent && !keyed.has(parent)) parent = parent.parentElement;
    const pk = parent ? keyed.get(parent) : '';
    const cnt = counters.get(pk) || new Map();
    counters.set(pk, cnt);
    const n = (cnt.get(cls) || 0) + 1;
    cnt.set(cls, n);
    const key = (pk ? pk + '>' : '') + cls + '[' + n + ']';
    keyed.set(el, key);
    if (items.length >= CAP) { truncated = true; continue; }
    const top = topOf(el), isSec = top === el;
    const secTop = top.getBoundingClientRect().top;
    const prev = lastBottom.get(pk);
    lastBottom.set(pk, rect.bottom);
    items.push({
      key, sec: isSec ? 1 : 0,
      x: r(rect.left + sx), y: r(isSec ? rect.top + sy : rect.top - secTop),
      w: r(rect.width), h: r(rect.height),
      gapPrev: prev === undefined ? null : r(rect.top - prev),
      display: cs.display, gap: cs.gap, mt: r(parseFloat(cs.marginTop) || 0),
      pt: r(parseFloat(cs.paddingTop) || 0), fs: r(parseFloat(cs.fontSize) || 0),
    });
  }
  return {
    vw: window.innerWidth, docW: r(document.documentElement.scrollWidth),
    docH: r(document.documentElement.scrollHeight), truncated, items,
  };
}
