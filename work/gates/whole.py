#!/usr/bin/env python3
"""whole.py <build folder> [older build folder]: 1 second. Every script tag has its file, every file its tag, none lost against the older build, one version number, every file parses."""
import sys,re,os,subprocess
def tags(d): return re.findall(r'<script src="([^"?]+)(\?v=\d+)?"',open(d+'/index.html').read())
d=sys.argv[1];t=tags(d);n=[a for a,_ in t];bad=[]
files={f for f in os.listdir(d) if f.endswith('.js')}
for a in n:
    if a not in files: bad.append('tag without file: '+a)
for f in sorted(files-set(n)): bad.append('file without tag: '+f)
for a in {x for x in n if n.count(x)>1}: bad.append('tag twice: '+a)
v={b for _,b in t}
if len(v)>1: bad.append('versions differ: '+', '.join(f'{x or "none"} {sum(b==x for _,b in t)}' for x in v))
if len(sys.argv)>2:
    for a in tags(sys.argv[2]):
        if a[0] not in n: bad.append('tag lost: '+a[0])
for f in sorted(files):
    if subprocess.run(['node','--check',d+'/'+f],capture_output=True).returncode: bad.append('does not parse: '+f)
print(len(n),'tags,',len(files),'files:', 'WHOLE' if not bad else 'NOT WHOLE');print('\n'.join(bad))
