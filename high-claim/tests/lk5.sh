#!/bin/sh
sed "s/%TAG%/$1/" lk5.js > /tmp/lk5_$1.js && node t.js /tmp/lk5_$1.js 1280 720
