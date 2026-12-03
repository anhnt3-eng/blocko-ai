"""Generate the 5 policy pages (one shared design) from a policies JSON.
Usage: python3 tools/gen_policies.py <policies.json>
Shopify keeps each policy on its own URL; in Liquid these map to the policy template.
"""
import json, sys, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = [  # key, file, nav label, icon path
    ('privacy', 'policy.html', 'Privacy policy', '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    ('terms', 'policy-terms.html', 'Terms of service', '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>'),
    ('refund', 'policy-refund.html', 'Refund policy', '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4M12 8v4l3 2"/>'),
    ('shipping', 'policy-shipping.html', 'Shipping policy', '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    ('subscription', 'policy-subscription.html', 'Subscription policy', '<path d="M20 12a8 8 0 0 1-14.3 4.9M4 12A8 8 0 0 1 18.3 7.1"/><path d="M18 3v4h-4M6 21v-4h4"/>'),
    ('contact', 'policy-contact.html', 'Contact information', '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.5 1.7-2 3-2s2.4.5 3 2M14 10h4M14 13h3"/>'),
    ('legal', 'policy-legal.html', 'Legal notice', '<path d="M12 3v18M5 21h14M6 7h12"/><path d="M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>'),
    ('accessibility', 'accessibility.html', 'Accessibility', '<circle cx="12" cy="4.5" r="1.5"/><path d="M5 8l7 1.5L19 8M12 9.5V15l-3 6M12 15l3 6"/>'),
    ('supply', 'policy-supply-chain.html', 'Supply chain disclosure', '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><path d="M7 3v4M10 3v4"/>'),
]
DESC = {
    'contact': 'Contact information for fizzpop: company address, email, phone, business registration and where to send privacy or legal requests.',
    'legal': 'Legal notice for the fizzpop online store: site operator, responsible person, content liability, links and trademarks.',
    'privacy': 'How fizzpop collects, uses and protects your personal info, and the privacy choices you have.',
    'terms': 'The terms for browsing and buying on fizzpop: orders, pricing, promotions, rewards and more.',
    'refund': 'What happens if your fizzpop order arrives damaged, wrong or missing, and how refunds work.',
    'shipping': 'Where fizzpop ships, how long delivery takes, shipping costs and how cans travel.',
    'subscription': 'How fizzpop subscriptions work: billing, skipping, swapping flavors and cancelling.',
    'accessibility': 'How fizzpop makes its online store usable for everyone, what we test, known limits and how to report a barrier.',
    'supply': 'How fizzpop checks its suppliers for forced labor and trafficking, under the California Transparency in Supply Chains Act.',
}
SVG = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>'
CHK = SVG('<path d="M5 12l4 4 10-10"/>')

def page(data, key, fname, label, icon):
    p = data[key]
    words = sum(len(s['html'].split()) for s in p['sections'])
    mins = max(1, round(words / 220))
    nav = ''.join(
        f'<li><a href="{f}"{" aria-current=\"page\"" if k == key else ""}>{SVG(ic)}<span>{l}</span></a></li>'
        for k, f, l, ic in PAGES)
    body = ''.join('\n            <h2>' + html.escape(s['h']) + '</h2>' + s['html'] for s in p['sections'])
    return f'''---
title: {p["title"]} | fizzpop prebiotic soda
description: {DESC[key]}
canonical: {fname}
newsletter: false
---
<link rel="stylesheet" href="../assets/policy.css">
<script src="../assets/policy.js" defer></script>
<script src="../assets/info.js" defer></script>

<section class="blko-pol-head" aria-labelledby="ph-title">
  <div class="blko-container">
    <nav aria-label="Breadcrumb"><ol class="blko-breadcrumb"><li><a href="index.html">Home</a></li>{'' if key == 'accessibility' else '<li><a href="policy.html">Policies</a></li>'}<li aria-current="page">{p["title"]}</li></ol></nav>
    <h1 id="ph-title">{p["title"]}</h1>
    <p>{html.escape(p["intro"])}</p>
    <p class="blko-pol-head__meta"><span>{mins} min read</span></p>
  </div>
</section>

<section class="blko-section blko-pol">
  <div class="blko-container blko-pol__grid">
    <aside class="blko-pol__side">
      <nav class="blko-pol__nav" aria-label="Legal pages">
        <p class="blko-pol__label">Legal and help</p>
        <ul>{nav}</ul>
      </nav>
      <div class="blko-pol__help">
        <p><strong>Questions about this policy?</strong></p>
        <p>We reply within one business day.</p>
        <a class="blko-link" href="contact.html" data-track="link-policy-contact">Contact us <span aria-hidden="true">&rarr;</span></a>
        {'<a class="blko-link" href="privacy-request.html" data-track="link-policy-privacy-request">Make a privacy request <span aria-hidden="true">&rarr;</span></a>' if key == 'privacy' else ''}
        {'<button class="blko-link" type="button" data-open-a11y data-track="cta-accessibility-menu">Open the accessibility menu <span aria-hidden="true">&rarr;</span></button>' if key == 'accessibility' else ''}
      </div>
    </aside>
    <div class="blko-pol__main">
      <nav class="blko-pol__toc" aria-label="On this page" data-pol-toc hidden>
        <p class="blko-pol__label">On this page</p>
        <ol></ol>
      </nav>
      <!-- Liquid: policies = Shopify prints this container on /policies/* (layout wraps it); accessibility/supply chain = page template printing page.content in the same markup. Sample copy below. -->
      <div class="shopify-policy__container blko-pol__doc" data-blko-mock>
        <div class="shopify-policy__body">
          <div class="rte">{body}
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
'''

if __name__ == '__main__':
    data = json.load(open(sys.argv[1]))
    import re
    for v in data.values():
        for sec in v['sections']:
            sec['html'] = re.sub(r"href='([^']*)'", r'href="\1"', sec['html'])
    for key, fname, label, icon in PAGES:
        open(os.path.join(ROOT, 'src', fname), 'w').write(page(data, key, fname, label, icon))
        print('wrote', fname)
