# usage: at.sh script [w h] ; prepends the end-of-game setup
cat endgame.js $1 > /tmp/_$1; SAVE=${SV:-joshsave11.json} node t.js /tmp/_$1 ${2:-1280} ${3:-720}
