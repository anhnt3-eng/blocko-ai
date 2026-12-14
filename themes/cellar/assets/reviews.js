/* reviews: product reviews, home band and the write-a-review dialog. All data comes from the Blocko proxy (/apps/blocko/reviews).
   Sections stay hidden until the proxy answers; any failure keeps them hidden. Built with DOM nodes only. */
(function () {
  var pdp = document.querySelector('[data-blko-block="reviews"]');
  var band = document.querySelector('[data-blko-block="reviews-band"]');
  var dlg = document.getElementById('review-dialog');
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function stars(rating, label) {
    var s = el('span', 'blko-stars');
    s.style.setProperty('--rating', rating);
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', label);
    s.appendChild(document.createElement('span'));
    return s;
  }
  function norm(d) {
    var s = d.summary || { average: d.average || 0, count: d.count || 0, histogram: {} };
    return { average: s.average || 0, count: s.count || 0, histogram: s.histogram || {}, reviews: d.reviews || [], more: !!d.has_more };
  }
  function get(endpoint, query) {
    return fetch(endpoint + '?' + query, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error('reviews');
      return r.json();
    }).then(norm);
  }
  function dateText(iso) {
    var d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString(document.documentElement.lang || undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  }
  function msg(root, key) { return root.getAttribute('data-msg-' + key) || ''; }

  /* product page */
  if (pdp) {
    var endpoint = pdp.getAttribute('data-endpoint');
    var pid = pdp.getAttribute('data-product-id');
    var list = pdp.querySelector('[data-review-list]');
    var sort = pdp.querySelector('[data-review-sort]');
    var more = pdp.querySelector('[data-rev-more]');
    var page = 1;
    var shown = 0;
    function summary(s) {
      var avg = pdp.querySelector('[data-rev-avg]');
      var st = pdp.querySelector('[data-rev-stars]');
      var cnt = pdp.querySelector('[data-rev-count]');
      var bars = pdp.querySelector('[data-rev-bars]');
      bars.textContent = '';
      if (!s.count) { avg.textContent = ''; st.hidden = true; cnt.textContent = msg(pdp, 'none'); return; }
      avg.textContent = s.average;
      st.hidden = false;
      st.style.setProperty('--rating', s.average);
      st.setAttribute('aria-label', msg(pdp, 'rated').replace('__R__', s.average));
      cnt.textContent = msg(pdp, s.count === 1 ? 'count-one' : 'count-other').replace('__N__', s.count);
      [5, 4, 3, 2, 1].forEach(function (n) {
        var c = s.histogram[n] || 0;
        var li = el('li');
        li.appendChild(el('span', null, msg(pdp, 'star').replace('__N__', n)));
        var i = el('i');
        var b = el('b');
        b.style.setProperty('--share', Math.round(c * 100 / s.count));
        i.appendChild(b);
        li.appendChild(i);
        li.appendChild(el('span', null, c));
        bars.appendChild(li);
      });
    }
    function item(r) {
      var li = el('li', 'blko-review');
      li.appendChild(stars(r.rating, msg(pdp, 'rated').replace('__R__', r.rating)));
      if (r.title) li.appendChild(el('h3', null, r.title));
      if (r.body) li.appendChild(el('p', null, r.body));
      var by = el('p', 'blko-review__by');
      by.appendChild(el('strong', null, r.author || ''));
      var t = [];
      if (r.verified) t.push(msg(pdp, 'verified'));
      var d = dateText(r.created_at || r.date);
      by.appendChild(document.createTextNode(' ' + t.concat(d ? [d] : []).join(', ')));
      li.appendChild(by);
      return li;
    }
    function load(reset) {
      if (reset) { page = 1; shown = 0; list.textContent = ''; }
      return get(endpoint, 'product_id=' + encodeURIComponent(pid) + '&per_page=5&page=' + page + '&sort=' + encodeURIComponent(sort.value)).then(function (s) {
        summary(s);
        s.reviews.forEach(function (r) { list.appendChild(item(r)); });
        shown += s.reviews.length;
        pdp.querySelector('[data-rev-showing]').textContent = s.count ? msg(pdp, 'showing').replace('__A__', shown).replace('__B__', s.count) : '';
        more.hidden = !s.more;
        pdp.hidden = false;
        pdp.removeAttribute('aria-busy');
        var head = document.querySelector('[data-product-rating]');
        if (head && head.hidden && s.count) {
          head.textContent = '';
          head.appendChild(stars(s.average, msg(pdp, 'rated').replace('__R__', s.average)));
          var a = el('a', null, msg(pdp, 'summary').replace('__R__', s.average).replace('__N__', s.count));
          a.href = '#reviews';
          head.appendChild(a);
          head.hidden = false;
        }
      }).catch(function () {});
    }
    sort.addEventListener('change', function () { load(true); });
    more.addEventListener('click', function () { page += 1; load(false); });
    load(true);
  }

  /* home band */
  if (band) {
    var bandEmpty = function () {
      var ul = band.querySelector('[data-rband-list]');
      ul.textContent = '';
      ul.appendChild(el('li', 'blko-rcard blko-rcard--empty', msg(band, 'empty')));
      band.classList.add('blko-dim');
    };
    get(band.getAttribute('data-endpoint'), 'per_page=3&sort=highest').then(function (s) {
      if (!s.count || !s.reviews.length) return bandEmpty();
      var sum = band.querySelector('[data-rband-sum]');
      band.querySelector('[data-rband-score]').textContent = s.average;
      var st = band.querySelector('[data-rband-stars]');
      st.style.setProperty('--rating', s.average);
      st.setAttribute('aria-label', msg(band, 'rated').replace('__R__', s.average));
      band.querySelector('[data-rband-count]').textContent = msg(band, s.count === 1 ? 'based-one' : 'based-other').replace('__N__', s.count);
      sum.hidden = false;
      var ul = band.querySelector('[data-rband-list]');
      ul.textContent = '';
      band.classList.remove('blko-dim');
      s.reviews.forEach(function (r) {
        var li = el('li', 'blko-rcard');
        li.appendChild(stars(r.rating, msg(band, 'rated').replace('__R__', r.rating)));
        if (r.title) li.appendChild(el('h3', null, r.title));
        li.appendChild(el('p', null, r.body || ''));
        var by = el('p', 'blko-rcard__by');
        by.appendChild(el('strong', null, r.author || ''));
        if (r.product_title) by.appendChild(el('span', null, r.product_title));
        li.appendChild(by);
        ul.appendChild(li);
      });
      band.hidden = false;
    }).catch(bandEmpty);
  }

  /* write-a-review dialog */
  if (dlg) {
    var form = dlg.querySelector('form');
    var done = dlg.querySelector('[data-review-done]');
    var setErr = function (field, m) {
      var e = form.querySelector('[data-err="' + field + '"]');
      if (e) e.textContent = m || '';
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      var rating = form.querySelector('input[name="rating"]:checked');
      setErr('rating', rating ? '' : msg(dlg, 'rating'));
      if (!rating) bad = form.querySelector('input[name="rating"]');
      ['name', 'email', 'body'].forEach(function (n) {
        var f = form.elements[n];
        var v = f.value.trim();
        var m = '';
        if (!v) m = msg(dlg, n === 'email' ? 'email_required' : n === 'name' ? 'name' : 'body');
        else if (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) m = msg(dlg, 'email_invalid');
        setErr(n, m);
        f.setAttribute('aria-invalid', m ? 'true' : 'false');
        if (m && !bad) bad = f;
      });
      if (bad) { bad.focus(); return; }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      fetch(dlg.getAttribute('data-endpoint'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          product_id: dlg.getAttribute('data-product-id'),
          handle: dlg.getAttribute('data-product-handle'),
          rating: parseInt(rating.value, 10),
          title: form.elements.title.value.trim(),
          body: form.elements.body.value.trim(),
          name: form.elements.name.value.trim(),
          email: form.elements.email.value.trim()
        })
      }).then(function (r) {
        if (!r.ok) throw new Error('review');
        form.hidden = true;
        done.hidden = false;
        done.focus();
      }).catch(function () {
        setErr('body', msg(dlg, 'failed'));
      }).then(function () { btn.disabled = false; });
    });
    dlg.addEventListener('close', function () {
      form.reset();
      form.hidden = false;
      done.hidden = true;
      form.querySelectorAll('[data-err]').forEach(function (n) { n.textContent = ''; });
    });
  }
})();
