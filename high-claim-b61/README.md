# High Claim (working title)

Sky island mining game for the browser (Edge on Xbox Series X with a controller, also keyboard and touch).
Plain scripts, no build step. Open index.html through any web server.

- three.js: the 3D library (0.185, bundled with the bloom pass, mergeGeometries and RoundedBoxGeometry)
- core.js: shared helpers, time-of-day looks, fog and material patches
- world.js: islands, plants, workshop building, water, sky, wildlife
- hero.js: the prospector model and animation
- post.js: renderer and picture pipeline, quality levels
- data.js: items, ore rocks, recipes, the upgrade catalog, guide text. Add content here. Never rename an id.
- save.js: the versioned forever save (this browser plus the Claude artifact database when available)
- game.js: mining, loose pieces, pack, stations, smelting, selling, crafting, falling, day clock, sounds
- ui.js: HUD and menus
- main.js: input, movement, camera, frame loop

Headless tests live in tests/ (node tests/t.js tests/s2.js, needs Playwright).
