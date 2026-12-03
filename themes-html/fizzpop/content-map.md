# Content map: fizzpop (ideas from drinkolipop.com structure; no copied sentences)

Source of facts: `raw/olipop/products.json` (44 products, 23 unique flavors + 3 variety packs after dedupe), `collections.json` (27, many internal), `pages/*` (106). Theme catalog: `catalog.json`.
Shared on every page: announcement, header, mobile menu, cart drawer, newsletter (15% off first order), footer, cookie bar.

Real facts to reuse: subscribe saves 15% every order + free shipping (contiguous US) + swap/skip/cancel; free ship on single orders $50+; ships room temp; no international; Rewards = 50 points per $1 online, 50 per $1 with receipt upload, 2 points/day daily action, 50 per social follow, 150 pts email / 300 pts SMS; fiber lines 9g (20 flavors), 6g (13), MINIs 6-pack $12.79 (6 flavors); 12-pack $35.99; sugar 5g or less.

| Group | Page | Reference | Sections in order (items) |
|---|---|---|---|
| A | index | home | hero (1), facts strip (4), flavor grid (8), mood tiles (4), variety packs (3), subscribe split (3 steps), fiber tabs (3), what's inside split, rewards band, FAQ (4), newsletter |
| A | collection | collections/shop-9g-fiber | page head + breadcrumb, filter pills (fiber line, vibe), sort, product grid (12-24), pagination, newsletter |
| A | list-collections | collections list | page head, collection tiles (6-8: 9g, 6g, MINIs, variety, limited, holiday) |
| A | product | products/* | breadcrumb, gallery (can + alt photo), title, price, pack/line selector, subscribe toggle, qty, ATC, trust row, tabs (flavor, fiber, ingredients), accordion FAQ, related (4) |
| A | cart | cart | line list, qty, free-ship bar, subtotal, checkout CTA, upsell (3) |
| A | search / search-empty | search | search field, results grid, empty state with suggestions (4) |
| A | blog / article | blogs/news (57 articles) | head, featured, article grid (9), pagination / article: breadcrumb, body, share, related (3) |
| A | page | generic | page head, prose |
| A | 404 / password | 404 / password | message, CTA home, popular flavors (4) / password form |
| A | gift-card | products/gift-card | amounts 25/50/75/100, recipient form, CTA |
| A2 | account-* (7) | customers/* | form card or order list/table/address cards |
| B | subscription | pages/subscription | hero, 3 steps, savings table, flavor picker teaser, FAQ (5) |
| B | rewards | olipop-rewards | hero, earn ways (6), redeem steps (3), FAQ |
| B | referral | referral-offer | hero, 3 steps, share box, terms |
| B | store-locator | store-locator | search, retailer list (6-8), CTA online |
| B | track-order | track-your-order | order form, status steps |
| B | gift-offer | gift-offer | offer hero, how it works, CTA |
| B | bundle-builder | no reference: designed from scratch (build-a-box) | picker grid (23), progress bar (12 cans), summary rail, CTA |
| C | about | our-story | hero, story blocks (3), values (4), CTA |
| C | why-us | why-olipop | hero, comparison table, 4 benefits |
| C | ingredients | ingredients | hero, ingredient cards (6), sugar note, CTA |
| C | education | fiber-education | hero, 9g vs 6g compare, explainer (3), FAQ |
| C | quality | product-quality-and-safety | hero, checks (4), contact |
| C | sustainability | sustainability | hero, commitments (4) |
| C | press | press | hero, press list (6) |
| C | careers | careers / olipop-jobs | hero, perks (4), openings list |
| C | faq | faq | head, grouped accordions (General, Storage, Fiber lines, Shipping, Subscription, Payment, Ingredients), FAQPage JSON-LD |
| C | contact | contact-us | form (name, email, topic, message), help cards (3), success + error states |
| C | guarantee | satisfactionguarantee | hero, 3 promises, CTA |
| C | accessibility | accessibility | prose |
| C | reviews | tiktok-reviews / dev-reviews | only real data: none yet, show invite to review, not fake quotes |
| D | policy | privacy / terms / refund / shipping / subscription-cancellation | head, TOC, prose |
| D | privacy-request | ccpa-privacy-request-form | form |
| E | landing | variety-pack LP | hero, benefits (3), pack cards (3), FAQ |
| E | giveaway-rules | olipop-*-giveaway-official-rules | head, numbered rules prose |
| E | signup | email-sign-up / sms | form, success + error states |
| E | coming-soon | coming-soon | hero, teaser, signup |
| F | cart-empty, search-empty, product-sold-out | states | message + suggestions + notify form |
| Hub | pages | none | grouped links to all 49 |
