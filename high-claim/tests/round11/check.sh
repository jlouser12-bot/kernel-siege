#!/bin/bash
# check.sh <name>: copy the shared build to g_<name>, measure memory and page drawing
cd /home/claude/w; D=g_$1; if [ ! -d $D ]; then mkdir $D; cp ${SRC:-/mnt/project-files/high-claim}/*.js ${SRC:-/mnt/project-files/high-claim}/*.css ${SRC:-/mnt/project-files/high-claim}/index.html $D/; fi
(GR=1 ROOT=$PWD/$D timeout 110 node h.js op.js > ck_op_$1.txt 2>&1 & GR=1 ROOT=$PWD/$D timeout 80 node h.js pl.js > ck_pl_$1.txt 2>&1 & ROOT=$PWD/$D timeout 60 node h.js mem1.js > ck_mem_$1.txt 2>&1 & wait)
echo "=== $1"; grep -h "MEM\|ERR\|FAIL" ck_mem_$1.txt ck_op_$1.txt ck_pl_$1.txt; grep -h first ck_op_$1.txt | sed 's/ | next.*tiles/ tiles/;s/|.*down/down/'; grep -h "raster" ck_pl_$1.txt | sed 's/layers.*//' | tr '\n' ';'; echo
