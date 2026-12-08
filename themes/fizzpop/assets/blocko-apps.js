/* fizzpop blocko-apps.js: Blocko app blocks that live on every page (chat, launcher offsets). Vanilla.
   Data comes only from the Blocko app proxy (/apps/blocko/*); nothing is mocked. */
(function () {
  'use strict';
  var bfetch = function () { return (window.blkoFetch || fetch).apply(window, arguments); }; /* GET proxy calls: one retry on 5xx (theme.js blkoFetch) */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cfg = {};
  try { cfg = JSON.parse(document.getElementById('blko-config').textContent); } catch (x) {}
  var str = cfg.strings || {};

  /* launchers sit above the cookie bar and any mobile sticky CTA (bundle rail, PDP sticky add to cart) */
  (function () {
    var ck = $('.blko-cookie'), docEl = document.documentElement;
    var place = function () {
      var h = ck && !ck.hidden ? ck.offsetHeight + 16 : 0, cta = 0;
      if (window.innerWidth <= 900) $$('.blko-bb__rail,[data-blko-sticky-cta]').forEach(function (x) { if (!x.hidden && x.getClientRects().length) cta = Math.max(cta, x.offsetHeight); });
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
    $$('[data-blko-sticky-cta]').forEach(function (x) { if (window.ResizeObserver) new ResizeObserver(place).observe(x); if (window.MutationObserver) new MutationObserver(place).observe(x, { attributes: true, attributeFilter: ['hidden'] }); });
  })();

  /* chat (Blocko block "chat"): FAQ list from /apps/blocko/faq, matched answers in the agent view, live chat hands off to the Chatty widget, contact form (Shopify) is the fallback */
  var chat = $('[data-blko-app="chat"]');
  if (chat) {
    var cbtn = $('.blko-chat__btn', chat), cpanel = $('.blko-chat__panel', chat);
    var views = { faq: $('[data-chat-view="faq"]', chat), agent: $('[data-chat-view="agent"]', chat), convo: $('[data-chat-view="convo"]', chat) };
    var show = function (v) { Object.keys(views).forEach(function (k) { views[k].hidden = k !== v; }); if (v === 'agent') emptyChips(); var f = $('input', views[v]); if (f && !cpanel.hidden) f.focus(); };
    var cset = function (open, refocus) {
      cpanel.hidden = !open; cbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { loadFaq(); var f = $('input', cpanel.querySelector('[data-chat-view]:not([hidden])')); if (f) f.focus(); } else if (refocus) cbtn.focus();
    };
    cbtn.addEventListener('click', function () { cset(cpanel.hidden); });
    $('[data-chat-close]', chat).addEventListener('click', function () { cset(false, true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpanel.hidden) cset(false, true); });
    chat.addEventListener('click', function (e) { var g = e.target.closest('[data-chat-go]'); if (!g) return; var v = g.getAttribute('data-chat-go'); if (v === 'convo') handoff(); else show(v); });

    /* live chat: Chatty's widget is only driven here, never loaded by the theme. window.$chatty exists when the merchant enabled the Chatty app embed.
       No widget (at once if no Chatty embed on the page, else after 3 s) = the /contact form (view convo) with the AI transcript in the message. */
    var team = $$('[data-chat-team-label]', chat), trans = [], online = false, chattyP = null;
    var cget = function (k) { return chat.getAttribute('data-' + k) || ''; };
    var cpush = function (a) { window.$chatty.push(a); };
    /* embed present = a Chatty script tag or element is on the page; absent = no wait at all */
    var embedHere = function () { return !!document.querySelector('script[src*="chatty" i],[id*="chatty" i],[class*="chatty" i]'); };
    var whenChatty = function (ms) {
      if (window.$chatty) return Promise.resolve(true);
      if (!embedHere()) return Promise.resolve(false);
      if (chattyP) return chattyP;
      chattyP = new Promise(function (res) {
        var t0 = Date.now(), iv = setInterval(function () {
          if (window.$chatty) { clearInterval(iv); res(true); } else if (Date.now() - t0 >= ms) { clearInterval(iv); chattyP = null; res(false); }
        }, 200);
      });
      return chattyP;
    };
    var relabel = function () { team.forEach(function (n) { n.textContent = online && cget('team-online') ? cget('team-online') : n.getAttribute('data-label'); }); };
    var tail = function (max) {
      var out = '', i = trans.length;
      while (i-- > 0) { var line = (trans[i].r === 'you' ? cget('you') : cget('ai')) + ': ' + trans[i].t; if (out.split('\n')[0] === line) continue; if ((line + '\n' + out).length > max) break; out = line + '\n' + out; }
      return out.trim();
    };
    var lastQ = function () { for (var i = trans.length - 1; i >= 0; i--) if (trans[i].r === 'you') return trans[i].t; return ''; };
    var openChatty = function () {
      var em = cget('customer-email'), nm = cget('customer-name');
      if (em || nm) { var who = {}; if (em) who.email = em; if (nm) who.name = nm; cpush(['do', 'identify', who]); }
      var q = lastQ(), tr = tail(600);
      if (q || tr) cpush(['set', 'message:text', (tr || q).slice(0, 800)]);
      cpush(['do', 'chat:open']);
      cset(false); chat.hidden = true;
    };
    var openForm = function () {
      show('convo');
      var msg = $('#chat-msg', chat), nm = $('#chat-name', chat), em = $('#chat-email', chat);
      if (nm && !nm.value) nm.value = cget('customer-name');
      if (em && !em.value) em.value = cget('customer-email');
      if (msg && !msg.value.trim()) msg.value = tail(1800);
    };
    function handoff() {
      cbtn.setAttribute('aria-busy', 'true');
      whenChatty(3000).then(function (ok) { cbtn.removeAttribute('aria-busy'); if (ok) openChatty(); else openForm(); });
    }
    whenChatty(3000).then(function (ok) {
      if (!ok) return;
      cpush(['on', 'agent:available', function () { online = true; relabel(); }]);
      cpush(['on', 'agent:unavailable', function () { online = false; relabel(); }]);
    });

    var list = $('[data-chat-list]', chat), cnt = $('[data-chat-count]', chat), none = $('[data-chat-none]', chat), faqs = [], loaded = false;
    var norm = function (d) {
      var rows = Array.isArray(d) ? d : (d && (d.questions || d.faqs || d.items || d.faq)) || [];
      return rows.map(function (r) { return { q: r.question || r.q || r.title || '', a: r.answer || r.a || r.body || '', cat: r.category || r.cat || '' }; }).filter(function (r) { return r.q && r.a; });
    };
    var plural = function (n) { return (n === 1 ? str.chatAnswer : str.chatAnswers || '').replace('%COUNT%', n); };
    var draw = function () {
      list.textContent = '';
      var groups = {};
      faqs.forEach(function (f) { (groups[f.cat || ''] = groups[f.cat || ''] || []).push(f); });
      Object.keys(groups).forEach(function (c) {
        var sec = document.createElement('section'); sec.setAttribute('data-chat-cat', c);
        if (c) { var h = document.createElement('h3'); h.className = 'blko-chat__cat'; h.textContent = c; sec.appendChild(h); }
        groups[c].forEach(function (f) {
          var d = document.createElement('details'), s = document.createElement('summary'), p = document.createElement('p');
          s.textContent = f.q; p.textContent = f.a; d.appendChild(s); d.appendChild(p); sec.appendChild(d);
          s.addEventListener('click', function (e) { e.preventDefault(); show('agent'); ask(f.q); });
        });
        list.appendChild(sec);
      });
      cnt.textContent = plural(faqs.length); none.hidden = faqs.length > 0; cnt.hidden = !faqs.length;
    };
    function loadFaq() {
      if (loaded) return; loaded = true;
      if (!chat.getAttribute('data-endpoint')) { faqs = []; draw(); return; }
      bfetch(chat.getAttribute('data-endpoint'), { credentials: 'same-origin', headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('faq'); return r.json(); })
        .then(function (d) { faqs = norm(d); draw(); if (!views.agent.hidden) emptyChips(); })
        .catch(function () { faqs = []; draw(); });
    }

    var ath = $('[data-chat-agent-thread]', chat), aq = $('[data-chat-agent-q]', chat);
    var bubble = function (cls, text) { var b = document.createElement('div'); b.className = 'blko-msg' + cls; b.textContent = text; ath.appendChild(b); ath.scrollTop = ath.scrollHeight; return b; };
    /* reply: greeting / thanks / best FAQ match (typo tolerant); no match = 3 suggested questions instead of a dead end */
    var fold = function (t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0111/g, 'd'); };
    var GREET = /^(hi+|hey+|hello+|helo+|hallo|yo|hiya|good (morning|afternoon|evening)|xin chao|chao|alo|el+o?)\b[\s!.?]*$/;
    var THANKS = /^(thanks?|thank you|thx|ty|cam on|cảm ơn)\b/;
    var score = function (text) {
      var stop = ' you your the and can does what how are with for any get need there this that have when will ', words = (fold(text).match(/[a-z0-9]{3,}/g) || []).filter(function (w) { return stop.indexOf(' ' + w + ' ') < 0; });
      return faqs.map(function (f) {
        var q = fold(f.q), hay = q + ' ' + fold(f.a), sc = 0, all = words.length > 0;
        words.forEach(function (w) { var hit = hay.indexOf(w) > -1 ? w : (w.length >= 5 && hay.indexOf(w.slice(0, 4)) > -1 ? w.slice(0, 4) : ''); if (hit) sc += q.indexOf(hit) > -1 ? 2 : 1; else all = false; });
        return { f: f, sc: sc, all: all };
      }).sort(function (x, y) { return y.sc - x.sc; });
    };
    var chips = function (list) {
      if (!list.length) return null;
      var box = document.createElement('div'); box.className = 'blko-chat__chips';
      list.slice(0, 3).forEach(function (f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'blko-chat__chip'; b.textContent = f.q; b.addEventListener('click', function () { box.remove(); ask(f.q); }); box.appendChild(b); });
      ath.appendChild(box); ath.scrollTop = ath.scrollHeight; return box;
    };
    /* empty state of the agent view: 3 questions from the shop's own FAQ data, never invented */
    var emptyChips = function () {
      if (!faqs.length || ath.querySelector('.blko-msg--you,[data-chat-empty-chips]')) return;
      chips(faqs); var box = ath.lastElementChild; if (box && box.className === 'blko-chat__chips') box.setAttribute('data-chat-empty-chips', '');
    };
    var reply = function (text, done) {
      done = done || function () {};
      var t = fold(text).trim();
      if (GREET.test(t)) { bubble(' blko-msg--ai', str.chatGreet || ''); chips(faqs); done(); return; }
      if (THANKS.test(t)) { bubble(' blko-msg--ai', str.chatThanks || ''); done(); return; }
      var ranked = score(text);
      /* answer locally only when every content word of the question is in that FAQ (same rule as the backend matchFaq); else /ask */
      var best = ranked.filter(function (r) { return r.all && r.sc >= 2; })[0];
      if (best) { bubble(' blko-msg--ai', best.f.a); done(); return; }
      var fallback = function () {
        bubble(' blko-msg--ai', faqs.length ? (str.chatSuggest || str.chatFallback || '') : (str.chatFallback || ''));
        chips(ranked.filter(function (r) { return r.sc > 0; }).map(function (r) { return r.f; }).concat(faqs).filter(function (f, i, arr) { return arr.indexOf(f) === i; }));
      };
      /* one question at a time: a new one waits until the previous answer (or fallback) is shown */
      queue = queue.then(function () { return new Promise(function (res) { askLlm(text, fallback, false, function () { res(); done(); }); }); });
    };
    var queue = window.Promise ? Promise.resolve() : { then: function (f) { f(); return this; } };
    /* AI answer for free-form questions: same-origin /ask (Blocko relays to Chatty AI) beside /faq; conversationId kept per tab so follow-ups have context; any error = the FAQ fallback, 45 s timeout = error line with handoff */
    var convKey = 'blko:chat:conv';
    /* Chatty answers are markdown: paragraphs, - / 1. lists, # headings, **bold**, *italic*, `code`, [text](url). Built with DOM nodes only (never innerHTML); links only to this store */
    var mdLink = function (href) {
      try { var u = new URL(href, location.origin); if ((u.origin === location.origin || /\.myshopify\.com$/.test(u.hostname)) && u.pathname.charAt(0) === '/') return u.pathname + u.search + u.hash; } catch (e) {}
      return null;
    };
    var mdInline = function (el, txt) {
      var re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*\s][^*]*)\*|(\/products\/[a-z0-9][a-z0-9-]*)/gi, last = 0, m, n;
      while ((m = re.exec(txt))) {
        if (m.index > last) el.appendChild(document.createTextNode(txt.slice(last, m.index)));
        last = re.lastIndex;
        if (m[1]) { var href = mdLink(m[2]); if (href) { n = document.createElement('a'); n.href = href; mdInline(n, m[1]); } else { n = document.createElement('span'); mdInline(n, m[1]); } }
        else if (m[3] || m[4]) { n = document.createElement('strong'); mdInline(n, m[3] || m[4]); }
        else if (m[5]) { n = document.createElement('code'); n.textContent = m[5]; }
        else if (m[6]) { n = document.createElement('em'); mdInline(n, m[6]); }
        else { n = document.createElement('a'); n.href = m[7]; n.textContent = m[7]; }
        el.appendChild(n);
      }
      if (last < txt.length) el.appendChild(document.createTextNode(txt.slice(last)));
    };
    var linkify = function (el, txt) {
      el.classList.add('blko-msg--md');
      var list = null, para = null;
      String(txt).replace(/\r/g, '').split('\n').forEach(function (line) {
        var t = line.trim(), li = t.match(/^(?:[-*•]|(\d+)[.)])\s+(.*)$/), h = t.match(/^#{1,6}\s+(.*)$/);
        if (!t) { list = null; para = null; return; }
        if (li) {
          var tag = li[1] ? 'OL' : 'UL';
          if (!list || list.tagName !== tag) { list = document.createElement(tag); el.appendChild(list); }
          var item = document.createElement('li'); mdInline(item, li[2]); list.appendChild(item); para = null; return;
        }
        list = null;
        if (h) { var hp = document.createElement('p'), b = document.createElement('strong'); mdInline(b, h[1]); hp.appendChild(b); el.appendChild(hp); para = null; return; }
        if (para) para.appendChild(document.createElement('br')); else { para = document.createElement('p'); el.appendChild(para); }
        mdInline(para, t);
      });
    };
    /* Product cards from Chatty's sources (image, title, price) under the answer */
    var money = function (v, cur) { try { return new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: cur || 'USD' }).format(+v); } catch (e) { return '$' + v; } };
    var prodCards = function (list) {
      if (!list || !list.length) return;
      var wrap = document.createElement('div'); wrap.className = 'blko-chat__prods';
      var seen = {};
      list.forEach(function (p) {
        if (!p || !p.path || p.path.indexOf('/products/') !== 0) return;
        var key = String(p.id || p.path.split('?')[0].replace(/\/+$/, '')); if (seen[key] || wrap.children.length >= 4) return; seen[key] = 1;
        var a = document.createElement('a'); a.className = 'blko-chat__prod'; a.href = p.path;
        if (p.image && p.image.indexOf('https://cdn.shopify.com/') === 0) { var im = document.createElement('img'); im.src = p.image + (p.image.indexOf('?') > -1 ? '&' : '?') + 'width=160'; im.alt = ''; im.loading = 'lazy'; im.width = 56; im.height = 56; a.appendChild(im); }
        var tx = document.createElement('span'), ti = document.createElement('b'); ti.textContent = p.title; tx.appendChild(ti);
        if (p.price) { var pr = document.createElement('small'); pr.textContent = money(p.price, p.currency) + (p.available === false ? ', ' + (str.soldOut || 'Sold out') : ''); tx.appendChild(pr); }
        a.appendChild(tx); wrap.appendChild(a);
      });
      if (wrap.children.length) { ath.appendChild(wrap); ath.scrollTop = ath.scrollHeight; }
    };
    /* 45 s without an answer: say so and offer the existing handoff */
    var timedOut = function () {
      var b = bubble(' blko-msg--ai', (str.chatTimeout || '') + ' ');
      var go = document.createElement('button'); go.type = 'button'; go.className = 'blko-link blko-linkbtn'; go.textContent = str.chatTalk || ''; go.addEventListener('click', handoff); b.appendChild(go);
    };
    /* Send stays locked while an AI answer is pending; the typed text is kept */
    var sendBtn = $('.blko-chat__send', chat), busy = 0;
    var setBusy = function (n) { busy = Math.max(0, busy + n); sendBtn.disabled = busy > 0; sendBtn.setAttribute('aria-disabled', busy > 0 ? 'true' : 'false'); };
    var askLlm = function (text, fallback, retried, cb) {
      cb = cb || function () {};
      var ep = (chat.getAttribute('data-endpoint') || '').replace(/\/faq(?=($|[?#]))/, '/ask');
      if (!ep || ep.indexOf('/ask') < 0 || !window.fetch) { fallback(); cb(); return; }
      var conv = null; try { conv = sessionStorage.getItem(convKey); } catch (e) {}
      var typing = bubble(' blko-msg--ai blko-msg--typing', ''); typing.innerHTML = '<i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>'; var sr = document.createElement('span'); sr.className = 'blko-sr'; sr.textContent = str.chatTyping || ''; typing.appendChild(sr);
      /* Chatty product answers take up to ~30 s: say so in words under the dots, keep the FAQ chips in reach, lock Send meanwhile */
      var note = document.createElement('small'); note.className = 'blko-msg__wait'; typing.appendChild(note);
      var waitChips = chips(faqs); setBusy(1);
      var w1 = setTimeout(function () { note.textContent = str.chatWait1 || ''; ath.scrollTop = ath.scrollHeight; }, 8000);
      var ctl = window.AbortController ? new AbortController() : null, done = false;
      var finish = function (fn, keep) { if (done) return; done = true; clearTimeout(tm); clearTimeout(w1); typing.remove(); if (waitChips) waitChips.remove(); setBusy(-1); fn(); if (!keep) cb(); };
      var tm = setTimeout(function () { if (ctl) ctl.abort(); finish(timedOut); }, 45000);
      var body = { question: text.slice(0, 500) }; if (conv) body.conversationId = conv;
      fetch(ep, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return { st: r.status, d: d }; }); })
        .then(function (res) {
          var d = res.d;
          if (res.st === 404 && d && d.reason === 'conversation_not_found' && !retried) {
            try { sessionStorage.removeItem(convKey); } catch (e) {}
            finish(function () {}, true); askLlm(text, fallback, true, cb); return;
          }
          if (!d || !d.ok || !d.answer) throw new Error('ask');
          if (d.conversationId) { try { sessionStorage.setItem(convKey, String(d.conversationId)); } catch (e) {} }
          finish(function () { var b = bubble(' blko-msg--ai', ''); linkify(b, String(d.answer)); trans.push({ r: 'ai', t: String(d.answer).slice(0, 400) }); prodCards(d.products); ath.scrollTop = ath.scrollHeight; if (d.handoff === true) handoff(); });
        })
        .catch(function () { finish(fallback); });
    };
    function ask(text) {
      if (!text) return;
      bubble(' blko-msg--you', text); trans.push({ r: 'you', t: text });
      var typing = bubble(' blko-msg--ai blko-msg--typing', ''); typing.setAttribute('aria-label', str.chatTyping || ''); typing.innerHTML = '<i></i><i></i><i></i>';
      setTimeout(function () { typing.remove(); reply(text); }, 500);
    }
    $('[data-chat-agent-form]', chat).addEventListener('submit', function (e) { e.preventDefault(); if (busy > 0) return; var v = aq.value.trim(); aq.value = ''; ask(v); });

    var q = $('[data-chat-search]', chat);
    var filter = function () {
      var t = q.value.trim().toLowerCase(), n = 0;
      $$('[data-chat-cat]', chat).forEach(function (c) {
        var any = 0;
        $$('details', c).forEach(function (d) { var okk = !t || d.textContent.toLowerCase().indexOf(t) > -1; d.hidden = !okk; if (okk) any++; });
        c.hidden = !any; n += any;
      });
      cnt.textContent = plural(n); none.hidden = n > 0;
    };
    q.addEventListener('input', filter);
    $('[data-chat-search-form]', chat).addEventListener('submit', function (e) { e.preventDefault(); filter(); });
  }
})();
