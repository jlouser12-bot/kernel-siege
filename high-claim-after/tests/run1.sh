#!/bin/bash
# run1.sh name root save|- script
cd ~/w/tests; [ "$3" != - ] && export SAVE=$3; ROOT=$2 timeout 560 node t.js $4 > /tmp/g/$1.txt 2>&1; echo "$1 exit $?"
