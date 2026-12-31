# Round 12: menu pictures stay (previews.js, on build 113; no switch, same pictures)
About 27 workbench pictures were drawn again on every visit, because models copied from something that moves (the pack on his back, the drill) are turned a little differently each time and so looked changed. A second, looser check (same build, same parts, colours and visibility) now keeps them.
Second visit, all nine tabs: 27 drawn before, 0 after. First visit after a new build is unchanged. Test: tests/pvn3.js (two visits).
Also checked on 113: one picture per frame at most, 150 ms apart, first one 0.8 s after the menu opens, no shader made, and no picture under 3,200 letters is left after the first redraw, so none is redrawn for being small.
