/* fizzpop blocko-apps.js: demo behavior for Blocko app blocks (launcher, frequently bought together, cookie offset). Vanilla. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + n.toFixed(2); };

  /* loyalty-launcher is managed by loyalty.js; retain the reference to coordinate it with chat. */
  var lau = $('[data-blko-app="loyalty-launcher"]');

  /* launchers sit above the cookie bar and any mobile sticky CTA (bundle rail, PDP sticky add to cart) */
  (function () {
    var ck = $('.blko-cookie'), docEl = document.documentElement;
    var place = function () {
      var h = ck && !ck.hidden ? ck.offsetHeight + 16 : 0, cta = 0;
      if (window.innerWidth <= 900) $$('.blko-bb__rail,[data-blko-sticky-cta]').forEach(function (x) { if (!x.hidden && x.offsetParent !== null) cta = Math.max(cta, x.offsetHeight); });
      docEl.style.setProperty('--blko-cookie-h', h + 'px');
      docEl.style.setProperty('--blko-cta-h', cta ? cta + 'px' : '0px');
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
    if (ck) {
      if (window.MutationObserver) new MutationObserver(place).observe(ck, { attributes: true, attributeFilter: ['hidden'] });
      ck.addEventListener('click', function () { setTimeout(place, 0); });
    }
    $$('[data-blko-sticky-cta]').forEach(function (x) { if (window.MutationObserver) new MutationObserver(place).observe(x, { attributes: true, attributeFilter: ['hidden'] }); });
  })();

  /* chat (Avada Chatty): launcher + panel, FAQ search, "Chat with us" form. ?state=faq|conversation opens it. */
  var chat = $('[data-blko-app="chat"]');
  if (chat) {
    var cbtn = $('.blko-chat__btn', chat), cpanel = $('.blko-chat__panel', chat);
    var views = { faq: $('[data-chat-view="faq"]', chat), agent: $('[data-chat-view="agent"]', chat), convo: $('[data-chat-view="convo"]', chat) };
    var show = function (v) { Object.keys(views).forEach(function (k) { views[k].hidden = k !== v; }); var f = $('input', views[v]); if (f && !auto && !cpanel.hidden) f.focus(); };
    var auto = false;
    var cset = function (open, refocus) {
      cpanel.hidden = !open; cbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && !auto) { var f = $('input', cpanel.querySelector('[data-chat-view]:not([hidden])')); if (f) f.focus(); } else if (!open && refocus) cbtn.focus();
    };
    cbtn.addEventListener('click', function () { cset(cpanel.hidden); });
    $('[data-chat-close]', chat).addEventListener('click', function () { cset(false, true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden) cset(false, true); });
    chat.addEventListener('click', function (e) { var g = e.target.closest('[data-chat-go]'); if (g) show(g.getAttribute('data-chat-go')); });
    /* AI agent (Chatty AI in Liquid): demo answers come from the FAQ entries in this panel */
    var ath = $('[data-chat-agent-thread]', chat), aq = $('[data-chat-agent-q]', chat);
    var faqs = $$('[data-chat-list] details', chat).map(function (d) { return { q: $('summary', d).textContent, a: $('p', d).textContent }; });
    var bubble = function (cls, text) { var b = document.createElement('div'); b.className = 'blko-msg' + cls; b.textContent = text; ath.appendChild(b); ath.scrollTop = ath.scrollHeight; return b; };
    var answer = function (text) {
      var stop = ' you your the and can does what how are with for any get need there this that have when will ', words = (text.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter(function (w) { return stop.indexOf(' ' + w + ' ') < 0; }), best = null, top = 0;
      faqs.forEach(function (f) { var hay = (f.q + ' ' + f.a).toLowerCase(), sc = 0; words.forEach(function (w) { if (hay.indexOf(w) > -1) sc += f.q.toLowerCase().indexOf(w) > -1 ? 2 : 1; }); if (sc > top) { top = sc; best = f; } });
      return best && top >= 2 ? best.a : 'I am not sure about that one. Tap "Talk to our team" below and a person will pick it up.';
    };
    var ask = function (text) {
      if (!text) return;
      bubble(' blko-msg--you', text);
      var typing = bubble(' blko-msg--ai blko-msg--typing', ''); typing.setAttribute('aria-label', 'fizzpop AI is typing'); typing.innerHTML = '<i></i><i></i><i></i>';
      setTimeout(function () { typing.remove(); bubble(' blko-msg--ai', answer(text)); }, 700);
    };
    $('[data-chat-agent-form]', chat).addEventListener('submit', function (e) { e.preventDefault(); var v = aq.value.trim(); aq.value = ''; ask(v); });
    /* each popular question is sent to the agent, which answers it in the thread */
    $$('[data-chat-list] summary', chat).forEach(function (sm) {
      sm.addEventListener('click', function (e) { e.preventDefault(); show('agent'); ask(sm.textContent); });
    });
    var q = $('[data-chat-search]', chat), cats = $$('[data-chat-cat]', chat), none = $('[data-chat-none]', chat), cnt = $('[data-chat-count]', chat);
    var filter = function () {
      var t = q.value.trim().toLowerCase(), n = 0;
      cats.forEach(function (c) {
        var any = 0;
        $$('details', c).forEach(function (d) { var ok = !t || d.textContent.toLowerCase().indexOf(t) > -1; d.hidden = !ok; if (ok) any++; });
        c.hidden = !any; n += any;
      });
      cnt.textContent = n + (n === 1 ? ' answer' : ' answers'); none.hidden = n > 0;
    };
    q.addEventListener('input', filter);
    $('[data-chat-search-form]', chat).addEventListener('submit', function (e) { e.preventDefault(); filter(); });
    var cs = document.documentElement.getAttribute('data-blko-chat-state');
    if (cs === 'faq' || cs === 'conversation' || cs === 'agent') { auto = true; show(cs === 'conversation' ? 'convo' : cs); cset(true); auto = false; }
  }

  /* bundle-fbt: total of ticked items, one "Add all" button feeds the normal cart via [data-add] */
  var fbt = $('[data-fbt]');
  if (fbt) {
    var boxes = $$('input[type=checkbox]', fbt), total = $('[data-fbt-total]', fbt), note = $('[data-fbt-note]', fbt), go = $('[data-fbt-add]', fbt);
    var calc = function () {
      var on = boxes.filter(function (b) { return b.checked; });
      var sum = on.reduce(function (a, b) { return a + parseFloat(b.getAttribute('data-price')); }, 0);
      total.textContent = money(sum);
      note.textContent = on.length + (on.length === 1 ? ' twelve-pack' : ' twelve-packs') + (sum >= 50 ? ', ships free' : ', ships free over $50');
      go.textContent = on.length > 1 ? 'Add all to cart' : 'Add to cart';
    };
    fbt.addEventListener('change', calc);
    go.addEventListener('click', function () {
      boxes.filter(function (b) { return b.checked; }).forEach(function (b) {
        var h = document.createElement('button');
        h.type = 'button'; h.hidden = true;
        h.setAttribute('data-add', b.getAttribute('data-add-id'));
        h.setAttribute('data-title', b.getAttribute('data-title'));
        h.setAttribute('data-pack', '12-pack');
        h.setAttribute('data-price', b.getAttribute('data-price'));
        h.setAttribute('data-img', b.getAttribute('data-img'));
        document.body.appendChild(h); h.click(); document.body.removeChild(h);
      });
    });
    calc();
  }
})();
