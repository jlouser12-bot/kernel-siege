cd /root/a2/tests; for x in e1 n1 n2 s1 d1; do cat pre6.js $x.js > out/_$x.js; done; for x in w7 x7 y7; do cat pre6.js pre7.js $x.js > out/_$x.js; done
(for x in e1 n1 n2 s1 d1 w7 x7 y7; do echo $x; done) | SAVE=joshsave11.json ROOT=/root/a2/game xargs -P 3 -I{} sh -c 'node t.js out/_{}.js > out/new_{}.txt 2>&1'
for x in e1 n1 n2 s1 d1 w7 x7 y7; do echo "== $x"; diff out/base_$x.txt out/new_$x.txt | head -${1:-30}; done
