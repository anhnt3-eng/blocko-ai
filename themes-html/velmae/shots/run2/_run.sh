#!/bin/bash
# usage: run.sh <page> <width>
S=/Users/silver/Documents/Blocko/.wt-velmae/themes-html/velmae/shots/run2
N='themeId=169651601478&hostOrigin=https%3A%2F%2Fadmin.shopify.com&canvasInput'
cd /Users/silver/.claude/skills/theme-html-to-liquid/scripts
node cdp_frame_eval.mjs "$N" /Users/silver/Documents/Blocko/.wt-velmae/themes-html/velmae/shots/run2/_canvas-fn.js $S/canvas-$1-$2.json || exit 1
H=$S/html-$3-$2.json
python3 -c "
import json;d=json.load(open('$S/canvas-$1-$2.json'));print('extra',json.dumps(d['extra']),'doc',d['docH'])"
python3 layout_diff.py $H $S/canvas-$1-$2.json --tol 2 > $S/diff-$1-$2.txt; tail -3 $S/diff-$1-$2.txt; grep -c . $S/diff-$1-$2.txt
