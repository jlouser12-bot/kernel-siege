#!/bin/sh
for s in s70 s38 s4 s33 s37; do HT='{"dress":1}' timeout 900 node t2.js $s.js > out/gate3-$s-1.txt 2>&1; done; echo gate >> out/pass3.log
A='crest1:0:.3:.5:13,crestw7:0:.3:.5:13,crestn4:3:.3:.45:10,crest1:1:.3:.5:16,frostn4:2:.3:.45:10,frost1:2:.3:.5:16,frostl7:1:.3:.5:13,crestw7:0:.9:.5:13,frostn4:2:.9:.45:10'
B='ruin1:0:.3:.5:13,ruin24:1:.3:.5:13,ruin2:2:.3:.5:13,ruin12:0:.3:.45:11,ember27:0:.3:.5:13,ember12:3:.3:.5:12,ember22:1:.3:.45:11,ruin24:1:.9:.5:13,ember27:0:.9:.5:13'
WA='crest1:0:.3:.2:6.2,crestn4:3:.3:.2:6.2,crestw5:1:.3:.2:6.2,crest2:0:.3:.2:6.2,frostn4:2:.3:.2:6.2,frost2:2:.3:.2:6.2,frostl6:3:.3:.2:6.2,frostl3:1:.3:.2:6.2'
WB='ruin1:0:.3:.2:6.2,ruin24:1:.3:.2:6.2,ruin12:0:.3:.2:6.2,ruin31:2:.3:.2:6.2,ember27:2:.3:.2:6.2,ember22:1:.3:.2:6.2,ember17:0:.3:.2:6.2'
./runv.sh joshsave11.json dv.js "$A" on3 > out/pic45-on3.txt 2>&1
./runv.sh joshsave11.json dv.js "$WA" won > out/w45-on.txt 2>&1
./runv.sh joshsave11.json dv.js "$WA" woff '{"dress":0}' > out/w45-off.txt 2>&1
./runv.sh morn-j2.json dv.js "$B" on3 > out/pic67-on3.txt 2>&1
./runv.sh morn-j2.json dv.js "$WB" won > out/w67-on.txt 2>&1
./runv.sh morn-j2.json dv.js "$WB" woff '{"dress":0}' > out/w67-off.txt 2>&1
echo pics >> out/pass3.log
echo "window.TAG='c3';" > /tmp/ct_3.js; cat ctour2.js >> /tmp/ct_3.js; SAVE=morn-j2.json HT='{"dress":1}' timeout 2400 node t2.js /tmp/ct_3.js 1280 720 > out/cost2-3.txt 2>&1; echo cost2 >> out/pass3.log
echo "window.TAG='c3';" > /tmp/cu_3.js; cat ctour.js >> /tmp/cu_3.js; SAVE=joshsave11.json HT='{"dress":1}' timeout 3000 node t2.js /tmp/cu_3.js 1280 720 > out/cost1-3.txt 2>&1; echo cost1 >> out/pass3.log
