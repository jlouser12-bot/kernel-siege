#!/bin/sh
# ./wg.sh tag  : character pictures with the real save
sed "s/%TAG%/$1/g" ${2:-wg.js} > /tmp/wg_run.js && cp /tmp/wg_run.js ./_wg_run.js && SAVE=/tmp/josh_save.json node tj.js _wg_run.js 900 900 2>&1 | tail -8; rm -f _wg_run.js
