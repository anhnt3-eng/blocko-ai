#!/usr/bin/env python3
"""Fail when a string literal inside a Liquid {{ }} or {% %} tag contains { or } (Canvas lint rejects it).
Use a brace-free placeholder such as __COUNT__ and build the string with capture outside output tags."""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[3] / "themes" / "velmae"
tag = re.compile(r"\{\{-?(.*?)-?\}\}|\{%-?(.*?)-?%\}", re.S)
lit = re.compile(r"'([^']*)'|\"([^\"]*)\"")
bad = []
for f in sorted(root.rglob("*.liquid")):
    text = f.read_text(encoding="utf-8")
    for m in tag.finditer(text):
        body = m.group(1) if m.group(1) is not None else m.group(2)
        for l in lit.finditer(body):
            s = l.group(1) if l.group(1) is not None else l.group(2)
            if "{" in s or "}" in s:
                bad.append("%s:%d: %r" % (f.relative_to(root), text.count("\n", 0, m.start()) + 1, s))
print("\n".join(bad) if bad else "TAG BRACES: PASS")
sys.exit(1 if bad else 0)
