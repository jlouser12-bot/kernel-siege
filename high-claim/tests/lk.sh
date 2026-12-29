#!/bin/sh
# usage: lk.sh tag level [w h]
sed "s/%TAG%/$1/; s/%LV%/$2/" lk0.js > /tmp/lk_$1.js && node t.js /tmp/lk_$1.js ${3:-1280} ${4:-720}
