#!/usr/bin/env python3
"""fizzpop static builder. Assembles html/<page>.html from src/<page>.html + src/_layout.html + html/_partials/*.html.

usage: python3 build.py            build every src/*.html (not starting with _)
       python3 build.py index faq  build only these pages
No runtime includes: output is plain static HTML. Stdlib only.
"""
import html as H
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, OUT, PART = (os.path.join(ROOT, p) for p in ("src", "html", "html/_partials"))
BASE = "https://fizzpop.example"  # internal preview domain (reserved TLD)
CAT = json.load(open(os.path.join(ROOT, "catalog.json"), encoding="utf-8"))
BY = {p["slug"]: p for p in CAT["products"] + CAT["variety_packs"]}
ESC = lambda s: H.escape(str(s), quote=True)


def money(v):
    return "${:,.2f}".format(v)


def parse(text):
    """front matter: `key: value` lines; `key:` followed by indented lines = multi-line value."""
    m = re.match(r"---\n(.*?)\n---\n?", text, re.S)
    if not m:
        raise SystemExit("missing front matter")
    meta, key = {}, None
    for line in m.group(1).split("\n"):
        if line.startswith((" ", "\t")) and key:
            meta[key] += "\n" + line.strip()
        elif ":" in line:
            key, _, val = line.partition(":")
            key = key.strip()
            meta[key] = val.strip()
    return meta, text[m.end():]


def rating(p):
    """Star rating line on product cards (mock, from catalog.json; Liquid: reviews app metafield)."""
    if not p.get("rating"):
        return ""
    r, n = p["rating"], f'{p["reviews"]:,}'
    return (f'<p class="blko-pcard__rating" data-blko-mock><span class="blko-pcard__stars" style="--r:{r}" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>'
            f'<strong aria-hidden="true">{r}</strong><span aria-hidden="true">({n})</span><span class="blko-sr">Rated {r} out of 5, {n} reviews</span></p>')


def card(slug, eager=False):
    p = BY[slug]
    flavor = p["flavor_token"].replace("--flavor-", "") if p["flavor_token"] else "pack"
    w, h = p["image_size"]
    is_pack = p["type"] == "variety"
    href = ("product-bundle.html?h=" if is_pack else "product.html?h=") + p["handle"]
    unit = "12 cans" if is_pack else "12-pack"
    note = "" if p["available"] else '<span class="blko-badge blko-badge--soldout">Sold out</span>'
    if is_pack and p["available"]:
        note = '<span class="blko-badge">Variety</span>'
    lazy = "" if eager else ' loading="lazy"'
    fiber = "" if p["fiber_g"] is None else f' &middot; {p["fiber_g"]}g fiber'
    btn = (
        f'<button class="blko-btn blko-btn--sm" type="button" data-add="{ESC(p["handle"])}" data-title="{ESC(p["title"])}" '
        f'data-pack="{unit}" data-price="{p["price"]}" data-img="../assets/{p["image"]}" '
        f'data-track="atc-{p["slug"]}">Add</button>'
        if p["available"]
        else '<button class="blko-btn blko-btn--sm" type="button" disabled>Sold out</button>'
    )
    attrs = card_attrs(p, flavor)
    return (
        f'<article class="blko-pcard" data-flavor="{flavor}"{attrs}>{note}'
        f'<a class="blko-pcard__media" href="{href}" tabindex="-1" aria-hidden="true">'
        f'<img src="../assets/{p["image"]}" alt="{ESC(p["title"])} OLIPOP can" width="{w}" height="{h}"'
        f'{lazy}></a>'
        f'<div class="blko-pcard__body"><h3 class="blko-pcard__title"><a href="{href}">{ESC(p["title"])}</a></h3>'
        f'{rating(p)}'
        f'<p class="blko-pcard__blurb">{ESC(p["blurb"])}</p>'
        f'<div class="blko-pcard__row"><p class="blko-pcard__price">{money(p["price"])}<small>{unit}{fiber}</small></p>{btn}</div></div>'
        f'<button class="blko-wishlist-heart" type="button" data-wishlist="{p["slug"]}" aria-pressed="false" aria-label="Save {p["title"]} to wishlist">'
        f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg></button></article>'
    )


FAMILY = {
    "grape": "berry", "berry": "berry", "cherry": "berry",
    "citrus": "citrus", "lime": "citrus", "orange": "citrus", "apple": "citrus",
    "cream": "creamy", "peach": "creamy", "banana": "creamy",
    "cola": "cola", "ginger": "cola", "tropical": "tropical",
}
FAMILY_LABEL = {"berry": "Berry and grape", "citrus": "Citrus and orchard", "creamy": "Creamy and dessert", "cola": "Cola and spice", "tropical": "Tropical"}
LINE_LABEL = {"9g": "9g fiber", "6g": "6g fiber", "minis": "MINIs", "variety": "Variety packs"}
PACK_LABEL = {"p12": "12-pack", "p6": "6-pack MINIs", "v12": "12-can variety pack"}
PRICE_LABEL = {"u20": "Under $20", "20-40": "$20 to $40"}
AVAIL_LABEL = {"in": "In stock", "out": "Sold out"}


def card_attrs(p, flavor):
    lines = [l["line"] for l in p["lines"]]
    packs = [("p6" if l["line"] == "minis" else "v12" if l["line"] == "variety" else "p12") for l in p["lines"]]
    prices = sorted({l["price"] for l in p["lines"]})
    fam = FAMILY.get(flavor, "")
    return (f' data-slug="{p["slug"]}" data-type="{p["type"]}" data-lines="{" ".join(lines)}" data-family="{fam}"'
            f' data-packs="{" ".join(sorted(set(packs)))}" data-prices="{" ".join(str(x) for x in prices)}"'
            f' data-avail="{"in" if p["available"] else "out"}"')


def price_keys(prices):
    return {"u20"} if False else ({"u20"} if any(x < 20 for x in prices) else set()) | ({"20-40"} if any(20 <= x <= 40 for x in prices) else set())


COLL_NAV = [
    ("all", "All flavors"), ("shop-9g-fiber", "9g fiber"), ("shop-6g-fiber", "6g fiber"), ("olipop-minis", "MINIs"),
    ("variety-packs", "Variety packs"), ("bestsellers", "Bestsellers"), ("shop-limited-edition", "Limited edition"),
]


def coll_members():
    d = {c["handle"]: c["members"] for c in CAT["collections"]}
    out = {"all": [p["slug"] for p in CAT["products"]], "bestsellers": d["order-tracking-best-sellers"]}
    for h in ("shop-9g-fiber", "shop-6g-fiber", "olipop-minis", "variety-packs", "shop-limited-edition"):
        out[h] = d[h]
    return out


def collection_nav(tabs=False):
    mem = coll_members()
    items = []
    for h, name in COLL_NAV:
        cur = ' aria-current="page"' if h == "all" else ""
        href = "collection.html" + ("" if h == "all" else "?c=" + h)
        items.append(f'<li><a href="{href}" data-cnav="{h}"{cur}>{name}<span class="blko-cnav__n">{len(mem[h])}</span></a></li>')
    extra = '<li><a href="bundle-builder.html">Build a box</a></li><li><a href="gift-card.html">Gift cards</a></li>'
    cls = "blko-ctabs" if tabs else "blko-cnav"
    return f'<nav class="{cls}" aria-label="Collections"><ul>' + "".join(items) + extra + "</ul></nav>"


def collection_json():
    return json.dumps(coll_members(), separators=(",", ":"))


def collection_filters():
    prods = CAT["products"] + CAT["variety_packs"]
    flav = [p for p in CAT["products"]]  # default view = flavors
    def count(key, val):
        n = 0
        for p in flav:
            lines = [l["line"] for l in p["lines"]]
            flv = p["flavor_token"].replace("--flavor-", "")
            if key == "avail": n += (("in" if p["available"] else "out") == val)
            elif key == "line": n += val in lines
            elif key == "family": n += FAMILY.get(flv) == val
            elif key == "pack": n += val in [("p6" if l == "minis" else "v12" if l == "variety" else "p12") for l in lines]
            elif key == "price": n += val in price_keys([l["price"] for l in p["lines"]])
        return n
    groups = [("avail", "Availability", AVAIL_LABEL), ("line", "Product line", {k: v for k, v in LINE_LABEL.items()}),
              ("family", "Flavor family", FAMILY_LABEL), ("pack", "Pack size", PACK_LABEL), ("price", "Price", PRICE_LABEL)]
    out = []
    for key, title, labels in groups:
        li = []
        for val, lab in labels.items():
            n = count(key, val)
            dis = ' disabled' if n == 0 and key == "avail" else ""
            li.append(f'<li><label class="blko-fopt"><input type="checkbox" data-f="{key}" value="{val}"{dis}><span>{lab}</span><em data-fcount>{n}</em></label></li>')
        out.append(f'<details class="blko-fgroup" open><summary>{title}</summary><ul>{"".join(li)}</ul></details>')
    return "".join(out)


def apps_table():
    """App checklist from APPS.md: App, Block, Page, States, Status."""
    rows = []
    for line in open(os.path.join(ROOT, "APPS.md"), encoding="utf-8"):
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if line.startswith("|") and len(c) >= 7 and c[0] not in ("App", "---"):
            rows.append(c)
    body = "".join(
        f"<tr><td>{ESC(c[0])}</td><td>{ESC(c[1])}</td><td>{ESC(c[3])}</td><td>{ESC(c[4])}</td><td>{ESC(c[6])}</td></tr>" for c in rows
    )
    return ('<table class="blko-pv"><caption class="blko-sr">App checklist</caption><thead><tr><th scope="col">App</th><th scope="col">Block</th>'
            '<th scope="col">Page</th><th scope="col">States</th><th scope="col">Status</th></tr></thead><tbody>' + body + "</tbody></table>")


def macros(s, meta):
    def sub(m):
        if m.group(1).startswith(" "):  # Liquid output tag inside a comment: leave as is
            return m.group(0)
        kind, _, arg = m.group(1).partition(":")
        if kind == "partial":
            return open(os.path.join(PART, arg + ".html"), encoding="utf-8").read().rstrip("\n")
        if kind == "card":
            slug, _, flag = arg.partition(":")
            return card(slug, flag == "eager")
        if kind == "cards":
            return "\n".join(card(x.strip()) for x in arg.split(","))
        if kind == "asset":
            return "../assets/" + arg
        if kind == "u":  # unsplash: {{u:ID:W}}  ID without the photo- prefix
            pid, _, w = arg.partition(":")
            return f"https://images.unsplash.com/photo-{pid}?w={w or 800}&q=70&auto=format&fit=crop"
        if kind == "collection_nav":
            return collection_nav()
        if kind == "collection_tabs":
            return collection_nav(True)
        if kind == "collection_json":
            return collection_json()
        if kind == "collection_filters":
            return collection_filters()
        if kind == "apps_table":
            return apps_table()
        if kind == "price":
            return money(BY[arg]["price"])
        if kind == "base":
            return BASE
        if kind in meta:
            return meta[kind]
        raise SystemExit(f"unknown macro {{{{{m.group(1)}}}}}")

    prev = None
    while prev != s:  # partials may contain macros
        prev, s = s, re.sub(r"\{\{([^{}]+)\}\}", sub, s)
    return s


def build(name):
    meta, body = parse(open(os.path.join(SRC, name + ".html"), encoding="utf-8").read())
    meta.setdefault("canonical", name + ".html")
    meta.setdefault("og_type", "website")
    meta.setdefault("og_image", "img/hero-cans-armful.webp")
    meta.setdefault("og_alt", "A hand holding colorful OLIPOP cans")
    meta["file"] = name + ".html"
    ld = ""
    if meta.get("jsonld"):
        raw = macros(meta["jsonld"], meta)
        json.loads(raw)  # validate
        ld = f'<script type="application/ld+json">{raw}</script>'
    layout = open(os.path.join(SRC, "_layout.html"), encoding="utf-8").read()
    page = layout.replace("<!--BODY-->", body)
    page = page.replace("<!--LD-->", ld)
    for k in ("title", "description"):  # escape attribute-bound front matter
        meta[k] = ESC(meta[k]) if k in meta else ""
    page = macros(page, meta)
    # mark current page in nav
    page = re.sub(
        r'(<nav class="blko-nav"[\s\S]*?</nav>|<aside class="blko-drawer blko-drawer--left"[\s\S]*?</aside>)',
        lambda m: m.group(0).replace(f'<a href="{name}.html"', f'<a href="{name}.html" aria-current="page"'),
        page,
    )
    mock = json.dumps(json.load(open(os.path.join(ROOT, "assets", "mock.json"), encoding="utf-8")), separators=(",", ":"), ensure_ascii=False)
    page = page.replace("<!--MOCK-->", f'<script type="application/json" id="blko-mock">{mock.replace("</", "<\\/")}</script>')
    # cache-bust local CSS/JS: ?v=<file mtime> so a reload always picks up the latest build
    page = re.sub(r'(href|src)="(\.\./assets/[^"?]+\.(?:css|js))"', lambda m: f'{m.group(1)}="{m.group(2)}?v={int(os.path.getmtime(os.path.join(OUT, m.group(2))))}"', page)
    open(os.path.join(OUT, name + ".html"), "w", encoding="utf-8").write(page)
    return name


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    names = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith(".html") and not f.startswith("_"))
    for n in names:
        print("built", build(n))
