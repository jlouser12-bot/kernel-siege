#!/bin/sh
for s in s70 s45 s38 s4 s33 s37; do for m in 0 1; do HT="{\"dress\":$m}" timeout 900 node t2.js $s.js > out/gate-$s-$m.txt 2>&1; echo "$s $m $?" >> out/gate-log.txt; done; done
