# Velmae (HTML theme)

Version: see `VERSION` (0.9.0). Beauty storefront: home, collections, product, set, cart, account, programs, content and 404 pages. Source for the Liquid theme in `themes/velmae`.

## Install (HTML preview)
`cd html && python3 -m http.server 8000`, then open http://localhost:8000/index.html. No build step.

## Structure
- `html/*.html`: one file per page. Pages only compose components.
- `html/img/assets/blko-vm-<component>.css|js`: one CSS (and JS) per component. A component root carries `data-blko-block="<id>"`.
- `html/img/assets/blko-vm-tokens.css`: the only place with colours and fonts. Everything else reads `--blko-*`.
- `html/states.html`: every card and PDP state. `html/components.html`: component index.
- `brand-kit.json`: the brand kit the tokens are generated from.
- `images.json`, `LICENSES.md`: image list and licenses. `../../themes-data/velmae`: `data-contract.json` (data each component needs and what it does when data is missing), `optional.json`, `links.json`.

## Change the brand
Edit `brand-kit.json`, regenerate `blko-vm-tokens.css` with the Blocko app's `kitVars` (see the header comment of the tokens file), reload. Colours, fonts and radii all come from the tokens.

## Components
See `html/components.html` (generated list of every `data-blko-block`).

## Liquid
`themes/velmae` is the Canvas-dialect Liquid port. Rule: HTML first, assets byte-equal; Liquid only adds Shopify data.
