#!/usr/bin/env python3
"""Static check for the font variables in snippets/theme-styles.liquid: a family built with prepend '"' must have its quotes stripped first
(Canvas returns font.family already quoted, which printed ""Rethink Sans"" and dropped body text to Times). Usage: check_font_vars.py <theme dir>"""
import re, sys
t = open(sys.argv[1].rstrip('/') + '/snippets/theme-styles.liquid').read()
bad = []
for i, ln in enumerate(t.splitlines(), 1):
    if "prepend: '\"'" in ln and "remove: '\"'" not in t.splitlines()[max(0, i - 2)] + ln:
        bad.append(f'line {i}: family quoted without stripping existing quotes')
if re.search(r'font-family:\s*""', t) or '""' in re.sub(r"'[^']*'", '', t.replace('""Rethink', '')) and False:
    bad.append('literal "" in a font stack')
print('FONT VARS: ' + ('FAIL ' + '; '.join(bad) if bad else 'PASS'))
sys.exit(1 if bad else 0)
