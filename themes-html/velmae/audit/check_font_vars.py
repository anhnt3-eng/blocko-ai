#!/usr/bin/env python3
"""Static check for the font variables in snippets/theme-styles.liquid: a family built with prepend '"' must have its quotes stripped first
(Canvas returns font.family already quoted, which printed ""Rethink Sans"" and dropped body text to Times). Usage: check_font_vars.py <theme dir>"""
import re, sys
lines = open(sys.argv[1].rstrip('/') + '/snippets/theme-styles.liquid').read().splitlines()
bad = []
for i, ln in enumerate(lines, 1):
    code = ln.strip()
    if code.startswith('#'):
        continue
    if "prepend: '\"'" in code and "remove: '\"'" not in lines[i - 2]:
        bad.append(f'line {i}: family quoted without stripping existing quotes')
    if re.search(r'font-family:\s*""', code):
        bad.append(f'line {i}: empty font-family')
print('FONT VARS: ' + ('FAIL ' + '; '.join(bad) if bad else 'PASS'))
sys.exit(1 if bad else 0)
