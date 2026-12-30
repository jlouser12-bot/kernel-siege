cd /root/a2/tests; for x in a b c; do cat pre6s.js fail_$x.js > out/_f$x.js; done; cat pre6s.js pre7.js fail_d.js > out/_fd.js
echo $1 | tr ' ' '\n' | SAVE=joshsave11.json ROOT=/root/a2/game xargs -P 3 -I{} sh -c 'timeout 200 node t.js out/_f{}.js 1280 720 > out/f{}.txt 2>&1'; for x in $1; do echo "== $x"; grep -v "L6 props" out/f$x.txt | tr -d '\n ' ; echo; done
