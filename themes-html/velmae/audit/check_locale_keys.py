#!/usr/bin/env python3
"""Locale key gate for themes/velmae: key count <= 3300 per file, en/vi same keys,
every static 'key' | t exists in en.default.json, every dynamic prefix still has keys."""
import json, re, sys, glob, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'themes', 'velmae')
LIMIT = 3300

def leaves(o, p=''):
    for k, v in o.items():
        if isinstance(v, dict):
            yield from leaves(v, p + k + '.')
        else:
            yield p + k

def load(n):
    return set(leaves(json.load(open(os.path.join(ROOT, 'locales', n)))))

en, vi = load('en.default.json'), load('vi.json')
fail = []
for n, s in (('en.default.json', en), ('vi.json', vi)):
    print(f'{n}: {len(s)} keys')
    if len(s) > LIMIT:
        fail.append(f'{n} has {len(s)} keys (> {LIMIT})')
if en != vi:
    fail.append(f'en/vi differ: {len(en - vi)} only in en, {len(vi - en)} only in vi')

static, lits = set(), set()
for f in glob.glob(os.path.join(ROOT, '**', '*'), recursive=True):
    if not os.path.isfile(f) or '/locales/' in f or f.rsplit('.', 1)[-1] not in ('liquid', 'js', 'json', 'css'):
        continue
    t = open(f, errors='ignore').read()
    static |= set(re.findall(r"""['"]((?:blko_)?vm\.[A-Za-z0-9_.]*[A-Za-z0-9_])['"]\s*\|\s*t\b""", t))
    lits |= set(re.findall(r"""['"]((?:blko_)?vm\.[A-Za-z0-9_.]*)['"]""", t))
for k in sorted(static):
    # pluralised keys store k.one / k.other
    if k not in en and not any(e.startswith(k + '.') for e in en):
        fail.append(f'missing static key: {k}')
prefixes = sorted({p for p in lits if p.endswith(('.', '_'))})
print(f'static keys checked: {len(static)}; dynamic prefixes: {len(prefixes)}')
for p in prefixes:
    n = sum(1 for e in en if e.startswith(p))
    if n == 0:
        fail.append(f'dynamic prefix has no keys: {p}')
if fail:
    print('FAIL'); [print(' -', x) for x in fail]; sys.exit(1)
print('PASS')
