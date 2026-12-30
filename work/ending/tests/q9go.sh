cd /root/a2/tests; # tag pics setup
cat q8pre.js <(echo "$3; const TAG='$1',PICS=$2;") q9.js > out/_z$1.js; SAVE=joshsave11.json ROOT=/root/a2/game89 timeout 170 node t.js out/_z$1.js 1280 720 2>&1 | grep -v "L6 props" | tr -d '\n ' | cut -c1-1200
