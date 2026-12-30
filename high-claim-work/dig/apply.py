#!/usr/bin/env python3
"""python3 apply.py <game folder>   Puts dig.js and its small edits into a build. Safe to run twice."""
import re, shutil, subprocess, sys, os
g, here = sys.argv[1], os.path.dirname(os.path.abspath(__file__)); p = os.path.join(g, 'index.html'); s = open(p, encoding='utf8').read()
if 'dig.js' not in s:
    b = re.search(r'window\.BUILD ?= ?(\d+)', s).group(1); tag = f'<script src="rewards.js?v={b}">'; assert s.count(tag) == 1, 'rewards.js line not found'
    s = s.replace(tag, f'<script src="dig.js?v={b}"></script>' + tag)
if not re.search(r'HELD = Object\.assign\(\{[^}]*\bdig:', s):
    s, n = re.subn(r'(HELD = Object\.assign\(\{[^}]*?) ?\}', r'\1, dig: 0 }', s, count=1); assert n == 1, 'HELD line not found'
open(p, 'w', encoding='utf8').write(s); shutil.copy(os.path.join(here, 'dig.js'), g)
if "case 'dig'" not in open(os.path.join(g, 'audio.js'), encoding='utf8').read(): subprocess.run(['patch', os.path.join(g, 'audio.js'), os.path.join(here, 'audio.patch')], check=True)
print('dig.js in, switch dig: 0')
