# name held cases extra
echo "window.PRE='$1';$4;window.CASES=$3;" > tests/f_$1.js; cat tests/fin.js >> tests/f_$1.js; cd tests; HELD="{\"minefeel\":$2}" SAVE=joshsave11.json node tm.js f_$1.js 1280 720 | tail -1
