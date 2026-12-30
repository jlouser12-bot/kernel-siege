#!/bin/sh
# runv.sh save script views [tag] [held-json]
f=/tmp/v_$$.js; echo "window.VIEWS='$3';window.TAG='${4:-c}';" > $f; cat $2 >> $f
SAVE=$1 HT="${5:-{\"dress\":1\}}" timeout 900 node t2.js $f 1280 720 2>&1 | grep -v "L6 props"; rm $f
