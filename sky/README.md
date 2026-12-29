# Sky Islands look sample

A standalone graphics test, separate from Kernel Siege. Open `sky/` on the site.

`index.html` and `app.js` are the built page. Source is in `src/` (three.js 0.188).
To rebuild: `npm i three@0.188.0 esbuild`, then
`npx esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=app.js` and copy `src/index.html` beside it.
