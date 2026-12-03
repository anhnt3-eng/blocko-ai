/* fizzpop pdp.js: renders the product page for ?h=<handle> from catalog.json and builds the product intro panel.
   Liquid later: the panel data lives in product metafields, the table comes from the variant. Vanilla JS, no deps. */
(function (root) {
  'use strict';

  /* ---------- facts per flavor (rewritten in our words from raw/olipop/products.json) ----------
     l lede, s story, t tastes-like [icon, label] x3, j juices in the can, h serving idea, c caffeine mg (0 = none) */
  var PDP = {
    'pomegranate-sparkle': { l: 'Pomegranate, quince and passion fruit with a crisp sparkle.', s: 'Think holiday table in a can. Juicy pomegranate leads, quince adds a soft floral sweetness and passion fruit snaps it back with a tart finish. Sweet, sharp and just a little fancy.', t: [['fruit', 'Pomegranate'], ['leaf', 'Quince'], ['sun', 'Passion fruit']], j: 'pomegranate juice concentrate, quince juice concentrate, passion fruit juice concentrate', h: 'Pour it over ice with an orange peel twist and call it a mocktail.', c: 0 },
    'orange-cream': { l: 'Creamsicle mood: vanilla wrapped around clementine and mandarin.', s: 'The ice cream truck, turned fizzy. Smooth vanilla softens bright clementine and mandarin, so every sip tastes like a summer afternoon from when you were small.', t: [['citrus', 'Clementine'], ['citrus', 'Mandarin'], ['cream', 'Vanilla cream']], j: 'clementine juice concentrate, mandarin juice concentrate', h: 'Pour it over a scoop of vanilla ice cream for a two-minute float.', c: 0 },
    'crisp-apple': { l: 'Sparkling apple juice meets gummy apple rings.', s: 'Sweet, crunchy-bright apple with plenty of bubbles. It feels like a celebration even on a plain Tuesday.', t: [['fruit', 'Green apple'], ['bubbles', 'Sparkling cider'], ['drop', 'Candy sweet']], j: 'apple juice concentrate', h: 'Serve it in a wine glass with a thin apple slice for a party-ready pour.', c: 0 },
    'classic-grape': { l: 'Real Concord grape juice with a squeeze of lime.', s: 'A grown-up take on the grape soda you remember. Concord grape brings the juicy sweetness and a hint of lime keeps it tart enough to stay interesting.', t: [['grape', 'Concord grape'], ['citrus', 'Lime'], ['drop', 'Sweet-tart']], j: 'Concord grape juice concentrate, lime juice concentrate', h: 'Great with a PB&J, or poured over frozen grapes on a hot day.', c: 0 },
    'strawberry-vanilla': { l: 'A strawberry sundae in a can.', s: 'Sweet strawberry juice, smooth vanilla and a dash of lemon, so it tastes creamy and bright at the same time. It quenches thirst and still feels like dessert.', t: [['fruit', 'Strawberry'], ['cream', 'Vanilla'], ['citrus', 'Lemon zing']], j: 'strawberry juice concentrate, lemon juice concentrate', h: 'Pour it over ice with a sliced strawberry, or freeze it into pops.', c: 0 },
    'vintage-cola': { l: 'Classic cola, remixed with citrus, caramel and cinnamon.', s: 'For people who like tradition with a twist. Bright citrus sits on top of warm caramel, smooth vanilla and a little cinnamon. Each can has 50mg of caffeine from green tea.', t: [['bubbles', 'Classic cola'], ['spice', 'Cinnamon'], ['citrus', 'Citrus peel']], j: '', h: 'Pair it with pizza, burgers or a bowl of popcorn.', c: 50 },
    'ginger-ale': { l: 'Quince, apple, lime and a mild ginger kick.', s: 'Balanced and easy to like. Sweet quince and crisp apple meet tangy lime, with just enough ginger to wake you up without burning.', t: [['leaf', 'Mild ginger'], ['fruit', 'Crisp apple'], ['citrus', 'Lime']], j: 'quince juice concentrate, apple juice concentrate, lime juice concentrate', h: 'Sip it when your stomach wants something calm, or mix it into a mocktail.', c: 0 },
    'cream-soda': { l: 'Layers of vanilla, smooth as marshmallow cream.', s: 'Better than eating marshmallow fluff with a spoon. Stacked vanilla notes melt into one rich, round sip.', t: [['cream', 'Vanilla'], ['cream', 'Marshmallow'], ['bubbles', 'Soft fizz']], j: '', h: 'Make a float with vanilla ice cream, or enjoy it next to a warm cookie.', c: 0 },
    'classic-root-beer': { l: 'Vanilla, sweet birch and burdock root.', s: 'A rich, rooty trip down memory lane. Smooth vanilla rounds out sweet birch and earthy burdock for the deep flavor root beer fans want.', t: [['cream', 'Vanilla'], ['leaf', 'Sweet birch'], ['leaf', 'Burdock root']], j: '', h: 'Best poured over ice cream, or with grilled burgers.', c: 0 },
    'citrus-rush': { l: 'Apple, lemon, lime and orange with a green tea lift.', s: 'A bold citrus blast for busy days. Four juices fight for attention and 60mg of caffeine from green tea gives it some backbone.', t: [['citrus', 'Orange'], ['citrus', 'Lemon and lime'], ['spark', 'Green tea lift']], j: 'apple juice concentrate, lemon juice concentrate, lime juice concentrate, orange juice concentrate', h: 'Reach for it before a hike, a long drive or an afternoon slump.', c: 60 },
    'lemon-lime': { l: 'Key lime pie with a fresh squeeze of lemon.', s: 'Sweet like the pie, sharp like the squeeze. It is so refreshing you may catch yourself sighing after the first sip.', t: [['citrus', 'Key lime'], ['citrus', 'Lemon'], ['cream', 'Pie sweetness']], j: 'lemon juice concentrate, lime juice concentrate', h: 'Serve it with tacos, chips and salsa, or over crushed ice.', c: 0 },
    'cherry-cola': { l: 'Tart cherry and black cherry over classic cola.', s: 'Dark, sweet and a little tart. Cherry juice and black cherry notes sit on a classic cola base, with 50mg of caffeine from green tea.', t: [['cherry', 'Tart cherry'], ['cherry', 'Black cherry'], ['bubbles', 'Classic cola']], j: 'tart cherry juice concentrate', h: 'Pour it over ice with a lime wedge, or float a scoop of vanilla in it.', c: 50 },
    'raspberry-sherbet': { l: 'Bright raspberry swirled with creamy vanilla.', s: 'All the playful tang of a sherbet scoop, no spoon needed. Tart raspberry juice and soft vanilla make it taste like the first hot day of summer.', t: [['fruit', 'Raspberry'], ['cream', 'Vanilla swirl'], ['drop', 'Sherbet tang']], j: 'raspberry juice concentrate', h: 'Pour it into a tall glass with frozen raspberries as ice cubes.', c: 0 },
    'blackberry-vanilla': { l: 'Layered blackberry with crisp apple and soft vanilla.', s: 'A deep berry flavor that does not feel heavy. Blackberry, crisp apple and a splash of mandarin and lemon stack up, then vanilla smooths the edges.', t: [['fruit', 'Blackberry'], ['cream', 'Vanilla'], ['fruit', 'Crisp apple']], j: 'blackberry juice concentrate, apple juice concentrate, mandarin juice concentrate, lemon juice concentrate', h: 'Pair it with a cheese plate or sip it next to a slice of pound cake.', c: 0 },
    'shirley-temple': { l: 'Vanilla, lemon, lime and a cherry grenadine finish.', s: 'The old-school kids table favorite, all grown up. Lemon and lime stay bright, vanilla keeps it smooth and cherry juice finishes with that grenadine feel.', t: [['cherry', 'Cherry grenadine'], ['citrus', 'Lemon and lime'], ['cream', 'Vanilla']], j: 'cherry juice concentrate, lemon juice concentrate, lime juice concentrate', h: 'Serve it in a tall glass with a cherry on a pick. Pure nostalgia.', c: 0 },
    'peaches-cream': { l: 'Real peach juice swirled with full-bodied vanilla.', s: 'Sweet like a southern dessert and crisp like a summer breeze. Ripe peach and rich vanilla feel indulgent, but a can still stays light.', t: [['fruit', 'Ripe peach'], ['cream', 'Vanilla'], ['sun', 'Summer breeze']], j: 'peach juice concentrate', h: 'Pour it over ice with a mint sprig, or chill it for a picnic.', c: 0 },
    'watermelon-lime': { l: 'Candy-bright watermelon, tart cherry and lime.', s: 'That candy flavor you always loved, now in liquid form. Watermelon and tart cherry bring the sweetness and lime keeps it sparkling.', t: [['fruit', 'Watermelon'], ['cherry', 'Tart cherry'], ['citrus', 'Lime']], j: 'watermelon juice concentrate, tart cherry juice concentrate, lime juice concentrate', h: 'Serve it ice cold at a cookout, with a pinch of flaky salt on the rim.', c: 0 },
    'banana-cream': { l: 'Sweet banana and vanilla, like a pie smuggled into a can.', s: 'It sounds odd, then you taste it. Ripe banana and soft vanilla collide into something that reminds you of banana cream pie.', t: [['fruit', 'Banana'], ['cream', 'Vanilla'], ['cream', 'Cream pie']], j: '', h: 'Sip it after dinner as an easy dessert drink.', c: 0 },
    'orange-squeeze': { l: 'Clementine and mandarin with a splash of lemon.', s: 'The sunny, nostalgic orange soda you love, made crisp. Clementine and mandarin juices mingle with lemon for a bold citrus burst.', t: [['citrus', 'Clementine'], ['citrus', 'Mandarin'], ['citrus', 'Lemon']], j: 'clementine juice concentrate, mandarin juice concentrate, lemon juice concentrate', h: 'Perfect with breakfast, or poured over ice after a workout.', c: 0 },
    'doctor-goodwin': { l: 'Prune, plum and tart cherry with a whisper of vanilla.', s: 'A flavor you cannot quite place, and then crave again. Sweet prunes, rich plums and tart cherries tangle with a little vanilla. Each can has 50mg of caffeine from green tea.', t: [['fruit', 'Rich plum'], ['cherry', 'Tart cherry'], ['cream', 'Vanilla whisper']], j: 'prune juice concentrate, plum juice concentrate, tart cherry juice concentrate', h: 'Try it with barbecue, or over ice with a lemon wedge.', c: 50 },
    'tropical-punch': { l: 'Pineapple, passion fruit, apple and mandarin.', s: 'A vacation for your taste buds. Four fruit juices balance each other into the crisp, colorful punch you remember from childhood parties.', t: [['sun', 'Pineapple'], ['sun', 'Passion fruit'], ['citrus', 'Mandarin']], j: 'pineapple juice concentrate, passion fruit juice concentrate, apple juice concentrate, mandarin juice concentrate', h: 'Pour it into a hurricane glass with a paper umbrella and skip the beach.', c: 0 },
    'cherry-vanilla': { l: 'Tart cherry, crisp apple and smooth vanilla.', s: 'Bright, balanced and easy to like. Tart cherry gives the zing, apple adds a crisp sweetness and vanilla turns it creamy.', t: [['cherry', 'Tart cherry'], ['fruit', 'Crisp apple'], ['cream', 'Vanilla']], j: 'tart cherry juice concentrate, apple juice concentrate', h: 'Drop a scoop of vanilla ice cream in for a cherry cream float.', c: 0 },
    'ginger-lemon': { l: 'Ginger beer inspiration with a tangy lemon snap.', s: 'Lively ginger and tart lemon juice go head to head. It has the bite of ginger beer and the cleanness of fresh lemonade.', t: [['leaf', 'Ginger kick'], ['citrus', 'Lemon'], ['bubbles', 'Ginger beer snap']], j: 'lemon juice concentrate', h: 'Mix it with a splash of lime over ice for a mule-style mocktail.', c: 0 },
    'fruity-fun-variety-pack': { l: 'Strawberry Vanilla, Classic Grape, Cherry Cola and Lemon Lime, three of each.', s: 'Four fruity favorites in one box, three cans of each. A great way to find your flavor without committing to a whole case.', t: [['fruit', 'Berry and vanilla'], ['grape', 'Grape and lime'], ['cherry', 'Cherry cola']], box: ['strawberry-vanilla', 'classic-grape', 'cherry-cola', 'lemon-lime'], h: 'Put the box in the pantry and chill a few cans at a time.' },
    'favorites-variety-pack': { l: 'Strawberry Vanilla, Classic Grape, Cream Soda and Classic Root Beer, three of each.', s: 'The crowd pleasers together in one box, three cans of each. Great for sharing, gifting or settling the great flavor debate.', t: [['fruit', 'Strawberry'], ['cream', 'Cream soda'], ['bubbles', 'Root beer']], box: ['strawberry-vanilla', 'classic-grape', 'cream-soda', 'classic-root-beer'], h: 'Set the box out at a party and let everyone pick their favorite.' },
    'classic-soda-variety-pack': { l: 'Vintage Cola, Cream Soda, Classic Root Beer and Ginger Ale, three of each.', s: 'The old soda counter lineup, rebuilt with fiber. Cola, cream, root beer and ginger ale, three cans of each.', t: [['bubbles', 'Cola'], ['cream', 'Cream soda'], ['leaf', 'Ginger ale']], box: ['vintage-cola', 'cream-soda', 'classic-root-beer', 'ginger-ale'], h: 'Pair the lineup with pizza night or a classic diner meal.' }
  };

  var ICONS = {
    fruit: '<circle cx="12" cy="14" r="7"/><path d="M12 7c0-2 1-3 3-4"/>',
    grape: '<circle cx="8" cy="9" r="3"/><circle cx="14" cy="9" r="3"/><circle cx="11" cy="15" r="3"/><path d="M11 6c0-2 1-3 3-3"/>',
    cherry: '<circle cx="8" cy="17" r="3.5"/><circle cx="16.5" cy="16" r="3.5"/><path d="M8 13.5C8 9 11 5 15 4M16.5 12.5C16 8 15 6 15 4"/>',
    cream: '<path d="M7 20h10l-1-6H8z"/><path d="M8 14c-2-1-2-4 0-5 0-3 3-5 6-3 3 0 3 4 2 5 1 1 1 2 0 3"/>',
    citrus: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>',
    spice: '<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.4l-5.4 3 1.3-6L3.4 9.3l6-.7z"/>',
    spark: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
    bubbles: '<circle cx="9" cy="14" r="4"/><circle cx="17" cy="8" r="2.5"/><circle cx="16" cy="17" r="1.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-15 0 10-6 15-14 15z"/><path d="M5 19c3-5 6-8 10-10"/>',
    drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
    fiber: '<path d="M12 21V8M12 8c-3 0-4-2-4-4 3 0 4 2 4 4zm0 0c3 0 4-2 4-4-3 0-4 2-4 4zm0 5c-3 0-4-2-4-4 3 0 4 2 4 4zm0 0c3 0 4-2 4-4-3 0-4 2-4 4z"/>',
    sugar: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12 4 7.5M12 12v9"/>',
    calories: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 3 2 0-2-1-4 0-6z"/>',
    can: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M7 7h10M7 17h10"/>',
    pack: '<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>'
  };

  var FIBER_BLEND = {
    '9g': 'prebiotic blend (cassava root fiber, chicory root inulin, Jerusalem artichoke inulin, botanical extracts)',
    '6g': 'prebiotic blend (cassava root fiber, acacia fiber, guar fiber, botanical extracts)'
  };
  var NUTR = { '9g': { fiber: '9g' }, '6g': { fiber: '6g' } };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return '$' + Number(n).toFixed(2); }
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.fruit) + '</svg>'; }
  function flavorOf(p) { return p.flavor_token ? p.flavor_token.replace('--flavor-', '') : 'pack'; }
  function isPack(p) { return p.type === 'variety'; }
  function lineKeys(p) { return p.lines.map(function (l) { return l.line; }); }
  function fiberOf(p) { var k = lineKeys(p).filter(function (x) { return x === '9g' || x === '6g'; }); return k.length ? k : (isPack(p) ? ['6g'] : ['9g']); }
  function fiberLabel(p) { var f = fiberOf(p); return f.length > 1 ? f[0] + ' or ' + f[1] : f[0]; }
  function packLabel(p) { return isPack(p) ? '12 cans' : '12-pack'; }
  function byKey(cat) { var m = {}; cat.products.concat(cat.variety_packs).forEach(function (p) { m[p.slug] = p; }); return m; }

  function resolve(cat, h) {
    var all = cat.products.concat(cat.variety_packs), hit = null, line = null;
    all.forEach(function (p) {
      if (p.handle === h || p.slug === h) hit = hit || p;
      p.lines.forEach(function (l) { if (!hit && l.handle === h) { hit = p; line = l.handle; } });
    });
    return { p: hit || byKey(cat)['strawberry-vanilla'], line: line };
  }

  /* ---------- derived copy ---------- */
  function pageTitle(p) { return isPack(p) ? p.title + ', 12 cans | fizzpop' : p.title + ' prebiotic soda | fizzpop'; }
  function pageDesc(p) {
    var f = fiberLabel(p).replace(' or ', ' or ') + ' fiber';
    var d = (PDP[p.slug] || {}).l || p.blurb;
    var tail = ' ' + f + ', 5g sugar or less per can. ' + packLabel(p) + ' ' + money(p.price) + ', subscribe and save 15%.';
    var out = p.title + ': ' + d + tail;
    if (out.length > 160) out = p.title + ': ' + d.split(/[,.]/)[0] + '.' + tail;
    if (out.length > 160) out = p.title + ' prebiotic soda.' + tail;
    return out;
  }

  /* ---------- intro panel ---------- */
  function ingredientsHTML(p, d) {
    var keys = lineKeys(p);
    if (isPack(p)) {
      return '<p>Each can carries its own label. Inside this box:</p><ul>' + d.box.map(function (s) { return '<li><a class="blko-link" href="product.html?h=' + s + '">' + esc(NAME[s] || s) + '</a>, 3 cans</li>'; }).join('') + '</ul><p class="blko-cta-note">Every can in this box is from the 6g fiber line: ' + esc(FIBER_BLEND['6g']) + ', fruit juice, cassava root syrup, stevia leaf extract and natural flavors.</p>';
    }
    var line = fiberOf(p)[0];
    var list = ['carbonated water', FIBER_BLEND[line]];
    if (d.j) list.push(d.j);
    list.push('cassava root syrup', 'stevia leaf extract', 'natural flavors');
    if (d.c) list.push('green tea extract (caffeine)');
    var s = list.join(', ');
    s = s.charAt(0).toUpperCase() + s.slice(1) + '.';
    var out = '<p>' + esc(s) + '</p>';
    if (keys.indexOf('9g') > -1 && keys.indexOf('6g') > -1) out += '<p class="blko-cta-note">Shown for the 9g line. The 6g line swaps the two inulins for acacia and guar fiber.</p>';
    out += '<ul class="blko-pdpi__tags"><li>Vegan</li><li>Non-GMO</li><li>Gluten free</li>' + (d.c ? '<li>' + d.c + 'mg caffeine</li>' : '<li>Caffeine free</li>') + '</ul>';
    return out;
  }
  function nutritionHTML(p, d) {
    var table;
    if (isPack(p)) {
      var rows = d.box.map(function (s) {
        var q = PDP[s] || {};
        return '<tr><th scope="row"><a class="blko-link" href="product.html?h=' + s + '">' + esc(NAME[s] || s) + '</a></th><td>6g</td><td>5g or less</td><td>50 or less</td><td>' + (q.c ? q.c + 'mg' : 'None') + '</td></tr>';
      }).join('');
      table = '<table class="blko-table"><caption>Per 12 fl oz can. Three of each flavor in the box.</caption><thead><tr><th scope="col">Flavor</th><th scope="col">Fiber</th><th scope="col">Sugars</th><th scope="col">Calories</th><th scope="col">Caffeine</th></tr></thead><tbody>' + rows + '</tbody></table>';
    } else {
      var f = fiberOf(p);
      var head = '<th scope="col">Per 12 fl oz can</th>' + f.map(function (k) { return '<th scope="col">' + k + ' fiber line</th>'; }).join('');
      var row = function (label, fn) { return '<tr><th scope="row">' + label + '</th>' + f.map(function (k) { return '<td>' + fn(k) + '</td>'; }).join('') + '</tr>'; };
      table = '<table class="blko-table"><caption>Serving size 1 can (12 fl oz). Full Nutrition Facts panel is printed on every can.</caption><thead><tr>' + head + '</tr></thead><tbody>' +
        row('Calories', function () { return '50 or less'; }) +
        row('Dietary fiber', function (k) { return NUTR[k].fiber; }) +
        row('Total sugars', function () { return '5g or less'; }) +
        row('Caffeine', function () { return d.c ? d.c + 'mg' : 'None'; }) +
        '</tbody></table>';
    }
    return '<div class="blko-table-wrap" role="region" aria-label="Nutrition facts" tabindex="0">' + table + '</div>';
  }
  function howHTML(p, d) {
    var keys = lineKeys(p), cold = keys.indexOf('9g') > -1;
    var store = isPack(p) ? 'This box is shelf-stable. Keep it in the pantry and chill a few cans before you drink.' : cold ? 'Cans ship at room temperature. Keep the 9g cans in the fridge once they arrive. The 6g cans and MINIs are shelf-stable.' : 'These cans are shelf-stable. Store them anywhere cool and dry, then chill before you drink.';
    return '<ul class="blko-pdpi__list"><li><strong>Serve cold.</strong> Pour over ice or sip straight from the can.</li><li><strong>Idea.</strong> ' + esc(d.h) + '</li><li><strong>Storage.</strong> ' + esc(store) + '</li></ul>';
  }
  function shipHTML() {
    return '<ul class="blko-pdpi__list"><li><strong>Where we ship.</strong> The contiguous U.S. No international shipping yet.</li><li><strong>Free shipping.</strong> On orders over $50 and on every subscription order.</li><li><strong>Returns.</strong> We cannot take returns or exchanges on drinks. If a box arrives damaged or the order is wrong, <a class="blko-link" href="contact.html">contact us</a> right away and we will make it right.</li></ul>';
  }
  var NAME = {};

  function introHTML(p, opts) {
    opts = opts || {};
    var d = PDP[p.slug] || { l: p.blurb, s: p.blurb, t: [['fruit', 'Fruity'], ['bubbles', 'Fizzy'], ['drop', 'Sweet-tart']], h: 'Serve cold.' };
    var fl = flavorOf(p), pack = isPack(p);
    var facts = [
      ['fiber', fiberLabel(p), 'fiber per can', 'education.html'],
      ['sugar', '5g or less', 'sugar per can', 'ingredients.html'],
      ['calories', '50 or less', 'calories per can', 'ingredients.html'],
      ['can', '12 fl oz', 'each can', ''],
      ['pack', pack ? '12 cans' : '12-pack', pack ? 'four flavors' : 'per box', '']
    ];
    var tabs = [['ing', 'Ingredients', ingredientsHTML(p, d)], ['nut', 'Nutrition facts', nutritionHTML(p, d)], ['how', 'How to enjoy', howHTML(p, d)], ['ship', 'Shipping &amp; returns', shipHTML()]];
    return '<div class="blko-container"><div class="blko-pdpi" data-flavor="' + fl + '">' +
      '<figure class="blko-pdpi__pic"><img src="../assets/img/pdp-' + p.slug + '-intro.webp" alt="' + esc(p.title) + (pack ? ' variety pack with the cans' : ' can with its flavor cues') + '" width="960" height="960" loading="lazy"></figure>' +
      '<div class="blko-pdpi__body">' +
      '<p class="blko-eyebrow">' + (pack ? 'About this pack' : 'About this flavor') + '</p>' +
      '<h2 id="pdpi-title">' + esc(p.title) + '</h2>' +
      '<p class="blko-pdpi__story">' + esc(d.s) + '</p>' +
      '<h3 class="blko-pdpi__label">Tastes like</h3>' +
      '<ul class="blko-pdpi__chips">' + d.t.map(function (t) { return '<li>' + icon(t[0]) + '<span>' + esc(t[1]) + '</span></li>'; }).join('') + '</ul>' +
      '<ul class="blko-pdpi__facts" aria-label="Key facts">' + facts.map(function (f) {
        var inner = icon(f[0]) + '<strong>' + esc(f[1]) + '</strong><small>' + esc(f[2]) + '</small>';
        return '<li>' + (f[3] ? '<a href="' + f[3] + '" data-track="link-pdp-fact-' + f[0] + '">' + inner + '</a>' : '<span>' + inner + '</span>') + '</li>';
      }).join('') + '</ul>' +
      '<div class="blko-pdpi__tabs"' + (opts.staticTabs ? ' data-blko-tabs' : ' data-pdpi-tabs') + '>' +
      '<div class="blko-tabs__list" role="tablist" aria-label="About ' + esc(p.title) + '">' + tabs.map(function (t, i) {
        return '<button class="blko-tabs__btn" role="tab" id="pdpi-tab-' + t[0] + '" aria-controls="pdpi-panel-' + t[0] + '" aria-selected="' + (i === 0) + '"' + (i ? ' tabindex="-1"' : '') + ' type="button">' + t[1] + '</button>';
      }).join('') + '</div>' +
      tabs.map(function (t, i) { return '<div class="blko-tabs__panel blko-pdpi__panel" role="tabpanel" id="pdpi-panel-' + t[0] + '" aria-labelledby="pdpi-tab-' + t[0] + '"' + (i ? ' hidden' : '') + '>' + t[2] + '</div>'; }).join('') +
      '</div></div></div></div>';
  }

  /* ---------- cards (same markup as build.py card()) ---------- */
  function ratingHTML(p) { if (!p.rating) return ''; var n = Number(p.reviews).toLocaleString('en-US'); return '<p class="blko-pcard__rating" data-blko-mock><span class="blko-pcard__stars" style="--r:' + p.rating + '" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span><strong aria-hidden="true">' + p.rating + '</strong><span aria-hidden="true">(' + n + ')</span><span class="blko-sr">Rated ' + p.rating + ' out of 5, ' + n + ' reviews</span></p>'; }
  function cardHTML(p) {
    var fl = flavorOf(p), href = (p.type === 'variety' ? 'product-bundle.html?h=' : 'product.html?h=') + encodeURIComponent(p.handle), unit = isPack(p) ? '12 cans' : '12-pack';
    var fiber = p.fiber_g === null ? '' : ' &middot; ' + p.fiber_g + 'g fiber';
    var w = p.image_size[0], h = p.image_size[1];
    return '<article class="blko-pcard" data-flavor="' + fl + '" data-slug="' + p.slug + '">' + (isPack(p) ? '<span class="blko-badge">Variety</span>' : '') +
      '<a class="blko-pcard__media" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="../assets/' + p.image + '" alt="' + esc(p.title) + ' OLIPOP can" width="' + w + '" height="' + h + '" loading="lazy"></a>' +
      '<div class="blko-pcard__body"><h3 class="blko-pcard__title"><a href="' + href + '">' + esc(p.title) + '</a></h3>' + ratingHTML(p) + '<p class="blko-pcard__blurb">' + esc(p.blurb) + '</p>' +
      '<div class="blko-pcard__row"><p class="blko-pcard__price">' + money(p.price) + '<small>' + unit + fiber + '</small></p>' +
      '<button class="blko-btn blko-btn--sm" type="button" data-add="' + esc(p.handle) + '" data-title="' + esc(p.title) + '" data-pack="' + unit + '" data-price="' + p.price + '" data-img="../assets/' + p.image + '" data-track="atc-' + p.slug + '">Add</button></div></div>' +
      '<button class="blko-wishlist-heart" type="button" data-wishlist="' + p.slug + '" aria-pressed="false" aria-label="Save ' + esc(p.title) + ' to wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg></button></article>';
  }
  function pairs(cat, p, n) {
    var all = cat.products.concat(cat.variety_packs).filter(function (x) { return x.available && x.slug !== p.slug; });
    var same = all.filter(function (x) { return x.flavor_token && x.flavor_token === p.flavor_token && !isPack(x); });
    var rest = all.filter(function (x) { return same.indexOf(x) < 0 && !isPack(x) === !isPack(p); });
    var other = all.filter(function (x) { return same.indexOf(x) < 0 && rest.indexOf(x) < 0; });
    return same.concat(rest).concat(other).slice(0, n);
  }

  /* ---------- tabs (ARIA, arrow keys) ---------- */
  function bindTabs(scope) {
    var tabs = scope.querySelectorAll('[data-pdpi-tabs]');
    Array.prototype.forEach.call(tabs, function (root) {
      var btns = Array.prototype.slice.call(root.querySelectorAll('[role=tab]')), panels = Array.prototype.slice.call(root.querySelectorAll('[role=tabpanel]'));
      function pick(b) {
        btns.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); x.tabIndex = x === b ? 0 : -1; });
        panels.forEach(function (p) { p.hidden = p.id !== b.getAttribute('aria-controls'); });
      }
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () { pick(b); });
        b.addEventListener('keydown', function (e) {
          var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : -1;
          if (j < 0) return;
          e.preventDefault();
          var nb = btns[(j + btns.length) % btns.length]; nb.focus(); pick(nb);
        });
      });
    });
  }

  /* ---------- browser part ---------- */
  function browser() {
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var setText = function (sel, txt) { var n = $(sel); if (n) n.textContent = txt; };
    var intro = $('[data-pdp-intro]'), buy = $('[data-blko-buy]');
    var loadSystem = function () {
      var el = document.querySelector('script[data-pdp-system]');
      if (!el) return;
      var s = document.createElement('script'); s.src = el.getAttribute('data-src'); s.async = false; document.body.appendChild(s);
    };
    var url = new URLSearchParams(location.search);
    fetch('../catalog.json').then(function (r) { return r.json(); }).then(function (cat) {
      cat.products.concat(cat.variety_packs).forEach(function (x) { NAME[x.slug] = x.title; });
      var fixed = intro && intro.getAttribute('data-pdp-intro');
      var res = resolve(cat, fixed || url.get('h') || 'strawberry-vanilla'), p = res.p;
      if (intro) { intro.innerHTML = introHTML(p); intro.setAttribute('aria-labelledby', 'pdpi-title'); bindTabs(intro); }
      if (buy && !fixed) renderBuy(cat, p, res.line);
    }).catch(function () { /* static fallback stays */ }).then(loadSystem);

    function renderBuy(cat, p, lineHandle) {
      var d = PDP[p.slug] || { l: p.blurb }, pack = isPack(p), fl = flavorOf(p);
      var title = pageTitle(p), desc = pageDesc(p), href = 'product.html?h=' + p.handle;
      document.title = title;
      var meta = function (sel, v) { var n = $(sel); if (n) n.setAttribute('content', v); };
      meta('meta[name=description]', desc); meta('meta[property="og:title"]', title); meta('meta[property="og:description"]', desc);
      meta('meta[name="twitter:title"]', title); meta('meta[name="twitter:description"]', desc);
      var cn = $('link[rel=canonical]'); if (cn) cn.setAttribute('href', cn.getAttribute('href').split('?')[0] + '?h=' + p.handle);
      meta('meta[property="og:url"]', cn ? cn.getAttribute('href') : href);
      var img = $('meta[property="og:image"]'); if (img) { var base = img.getAttribute('content').split('/assets/')[0]; var ni = base + '/assets/' + (p.image_alt_file || p.image); meta('meta[property="og:image"]', ni); meta('meta[name="twitter:image"]', ni); meta('meta[property="og:image:alt"]', p.title + ' prebiotic soda'); }
      $$('script[type="application/ld+json"]').forEach(function (s) {
        try {
          var j = JSON.parse(s.textContent), arr = Array.isArray(j) ? j : [j], b = (img ? img.getAttribute('content').split('/assets/')[0] : '');
          arr.forEach(function (o) {
            if (o['@type'] === 'Product') { o.name = pack ? p.title : p.title + ' prebiotic soda'; o.description = desc; o.sku = p.slug; o.image = [b + '/assets/' + p.image].concat(p.image_alt_file ? [b + '/assets/' + p.image_alt_file] : []); o.offers.url = b + '/' + href; o.offers.price = String(p.price); }
            if (o['@type'] === 'BreadcrumbList') { o.itemListElement[2].name = p.title; o.itemListElement[2].item = b + '/' + href; }
          });
          s.textContent = JSON.stringify(j);
        } catch (e) { /* leave as is */ }
      });
      setText('.blko-breadcrumb [aria-current=page]', p.title);
      setText('#pdp-title', p.title);
      setText('[data-pdp=eyebrow]', pack ? 'Variety pack' : 'Prebiotic soda');
      setText('[data-pdp=lede]', d.l);
      var sw = $('[data-pdp-swatch]');
      if (sw) {
        var group = pack ? cat.variety_packs : cat.products.filter(function (x) { return !isPack(x); });
        var row = function (x, tag) {
          return '<span class="blko-swatch__thumb" data-flavor="' + flavorOf(x) + '"><img src="../assets/' + x.image + '" alt="" width="28" height="36"' + (tag ? '' : ' loading="lazy"') + '></span><span>' + esc(x.title) + '</span>';
        };
        sw.innerHTML = '<p class="blko-swatch__label" id="pdp-switch-l"><strong>' + (pack ? 'Pack' : 'Flavor') + ':</strong> ' + esc(p.title) + '</p>' +
          '<button type="button" class="blko-swatch__btn" aria-expanded="false" aria-controls="pdp-switch" aria-labelledby="pdp-switch-l">' + row(p, 1) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
          '<ul class="blko-swatch__menu" id="pdp-switch" hidden>' + group.map(function (x) {
            return '<li><a href="product.html?h=' + encodeURIComponent(x.handle) + '"' + (x.slug === p.slug ? ' aria-current="page"' : '') + '>' + row(x) + '</a></li>';
          }).join('') + '</ul>';
        var sbtn = sw.querySelector('.blko-swatch__btn'), smenu = sw.querySelector('.blko-swatch__menu');
        var sset = function (open) { sbtn.setAttribute('aria-expanded', String(open)); smenu.hidden = !open; if (open) { var c = smenu.querySelector('[aria-current]') || smenu.querySelector('a'); smenu.scrollTop = c.parentNode.offsetTop - 8; c.focus(); } };
        sbtn.addEventListener('click', function () { sset(smenu.hidden); });
        sw.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && !smenu.hidden) { sset(false); sbtn.focus(); }
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !smenu.hidden) { e.preventDefault(); var a = [].slice.call(smenu.querySelectorAll('a')), k = a.indexOf(document.activeElement); a[Math.max(0, Math.min(a.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1)))].focus(); }
        });
        document.addEventListener('click', function (e) { if (!sw.contains(e.target)) sset(false); });
      }
      var gal = $('.blko-gallery');
      if (gal) {
        var heart = function (x) {
          var on = false; try { on = JSON.parse(localStorage.getItem('blko-wishlist') || '[]').indexOf(x.slug) > -1; } catch (e) {}
          return '<button class="blko-wishlist-heart blko-gallery__heart" type="button" data-wishlist="' + x.slug + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Save ') + esc(x.title) + (on ? ' from wishlist' : ' to wishlist') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg></button>';
        };
        var slides = [{ src: p.image, w: p.image_size[0], h: p.image_size[1], alt: esc(p.title) + (pack ? ' variety pack' : ' soda can'), tone: fl }];
        if (p.image_alt_file) slides.push({ src: p.image_alt_file, w: p.image_alt_size[0], h: p.image_alt_size[1], alt: esc(p.title) + ' lifestyle photo', cover: 1 });
        slides.push({ src: 'img/group-stack.webp', w: 1000, h: 1211, alt: 'A stack of fizzpop cans', cover: 1 });
        gal.innerHTML = '<ul class="blko-gallery__thumbs" aria-label="Product images">' + slides.map(function (s, i) {
            return '<li><button type="button" class="blko-gallery__thumb" data-flavor="' + (s.tone || '') + '" aria-pressed="' + (i === 0) + '" aria-label="Show image ' + (i + 1) + ' of ' + slides.length + '" data-i="' + i + '"><img src="../assets/' + s.src + '" alt="" width="72" height="72" loading="lazy"' + (s.cover ? ' class="is-cover"' : '') + '></button></li>';
          }).join('') + '</ul><div class="blko-gallery__view">' + slides.map(function (s, i) {
            return '<div class="blko-gallery__main' + (s.cover ? ' blko-gallery__main--cover' : '') + '" data-flavor="' + (s.tone || '') + '"' + (i ? ' hidden' : '') + '><img src="../assets/' + s.src + '" alt="' + s.alt + '" width="' + s.w + '" height="' + s.h + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '></div>';
          }).join('') + heart(p) + '</div>';
        gal.classList.add('blko-gallery--rail');
        gal.addEventListener('click', function (e) {
          var b = e.target.closest('.blko-gallery__thumb'); if (!b) return;
          var i = +b.getAttribute('data-i');
          gal.querySelectorAll('.blko-gallery__thumb').forEach(function (t, k) { t.setAttribute('aria-pressed', String(k === i)); });
          gal.querySelectorAll('.blko-gallery__main').forEach(function (m, k) { m.hidden = k !== i; });
        });
      }
      var lines = $('.blko-opts');
      if (lines) {
        var L = { '9g': ['9g fiber', '12-pack', '12-pack, 9g fiber'], '6g': ['6g fiber', '12-pack', '12-pack, 6g fiber'], 'minis': ['MINIs', '6-pack', '6-pack MINIs'], 'variety': ['12 cans', 'Variety', '12 cans, 6g fiber'] };
        var sel = lineHandle || p.lines[0].handle;
        lines.innerHTML = '<legend>Pick your line</legend>' + p.lines.map(function (l) {
          var t = L[l.line] || [l.line, l.pack, l.pack];
          return '<label class="blko-opt"><input type="radio" name="line" value="' + esc(l.handle) + '" data-price="' + l.price + '" data-pack="' + esc(t[2]) + '"' + (l.handle === sel ? ' checked' : '') + '><span>' + t[0] + '<small>' + t[1] + '</small></span></label>';
        }).join('');
      }
      var add = $('[data-add]', buy);
      add.setAttribute('data-title', p.title); add.setAttribute('data-add', p.handle); add.setAttribute('data-img', '../assets/' + p.image);
      var st = $('[data-blko-sticky-cta] p'); if (st && st.firstChild) st.firstChild.textContent = p.title;
      var pr = (p.lines.filter(function (l) { return l.handle === (lineHandle || p.lines[0].handle); })[0] || p.lines[0]).price;
      setText('[data-blko-price]', money(pr));
      /* FBT: rewrite the three rows in place so blocko-apps.js keeps its handles */
      var items = [p].concat(pairs(cat, p, 2)), rows = $$('.blko-fbt__list li');
      rows.forEach(function (li, i) {
        var x = items[i]; if (!x) return;
        var cb = $('input', li), im = $('img', li), sp = $('span', li);
        cb.setAttribute('data-price', x.price); cb.setAttribute('data-add-id', x.handle); cb.setAttribute('data-title', x.title); cb.setAttribute('data-img', '../assets/' + x.image);
        im.src = '../assets/' + x.image; im.width = x.image_size[0]; im.height = x.image_size[1];
        sp.innerHTML = esc(x.title) + ' <small>' + (i ? '' : 'This item &middot; ') + money(x.price) + '</small>';
      });
      var fb = $('[data-fbt]'); if (fb) fb.dispatchEvent(new Event('change', { bubbles: true }));
      var fh = $('#fbt-title'); if (fh && fh.nextElementSibling) fh.nextElementSibling.textContent = 'Round out your order with two more picks.';
      var emp = $('[data-blko-state=empty] .blko-cta-note'); if (emp) emp.textContent = p.title + ' has no reviews yet. Tell others what you taste.';
      var pg = $('[data-pdp=pairs]'); if (pg) pg.innerHTML = pairs(cat, p, 4).map(cardHTML).join('');
      var ph = $('#rel-title'); if (ph && ph.nextElementSibling) ph.nextElementSibling.textContent = 'More fizz you might like.';
    }
  }

  var api = { PDP: PDP, introHTML: introHTML, pageTitle: pageTitle, pageDesc: pageDesc, resolve: resolve, setNames: function (c) { c.products.concat(c.variety_packs).forEach(function (x) { NAME[x.slug] = x.title; }); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else if (typeof document !== 'undefined') browser();
})(this);

/* PDP pack switch: 1 can = buy in stores (retailer links), 12-pack = online cart (user 2026-12-03 "làm thêm chức năng này, khi mà mua 1") */
(function () {
  var online = ['#app-bundle-qty', '#app-subscribe', '.blko-buyrow', '.blko-buytotal', '#app-loyalty-points', '.blko-buy__price'];
  document.addEventListener('change', function (e) {
    if (e.target.name !== 'pack') return;
    var box = e.target.closest('[data-pack]'), can = e.target.value === 'can';
    box.querySelector('[data-pack-label]').textContent = can ? '1 can' : '12-pack';
    online.forEach(function (s) { var el = document.querySelector(s); if (el) el.hidden = can; });
    document.querySelector('[data-pack-retail]').hidden = !can;
  });
})();
