#!/bin/sh
sed "s/%TAG%/$1/g" tr.js > _tr_run.js && node t.js _tr_run.js 1200 800 2>&1 | tr -d '\n ' | tail -c 300; rm -f _tr_run.js; echo
