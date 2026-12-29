#!/bin/sh
# ./run.sh script.js tag [w h]
sed "s/%TAG%/$2/g" $1 > _r_$2.js && node t.js _r_$2.js ${3:-900} ${4:-600} 2>&1 | tr -d '\n ' | tail -c 300; rm -f _r_$2.js; echo
