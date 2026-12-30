# mk.sh name clock year man : reads body from stdin
sed "s/CLK/$2/g;s/YR/$3/g;s/MAN/$4/g" pre_m.txt > $1.js; cat >> $1.js
