# Roads of skies 6 and 7, update 3 (brief A2, items A4 and A5). Built and tested on build 84.

SECRET: Josh sees nothing of this beforehand. No switch needed; goes live without asking.

## Files (whole, replace): ruins.js ruins-east.js ruins-north.js ruins-south.js ruins-down.js ember.js ember-west.js ember-east.js ember-south.js
ruins-end.js and ember-end.js are included unchanged in purpose (ember-end.js on top of the live one adds the forge swaps).

## One line in main.js, function frame()
OLD: menuF = state.panel ? menuF + 1 : 0;
NEW: menuF = state.panel && state.panel !== 'still' && state.panel !== 'reward' && state.panel !== 'ending' ? menuF + 1 : 0;
Why: since the menu saving, the world is redrawn only every fourth frame while state.panel is set. The reward scenes ('reward', live now) use a panel name too, so they run at a quarter of the frame rate on his Xbox today. This frees them, my road-end moments ('still') and the coming ending ('ending').

## What changed
- A4: after three failures of a road's hardest step the island helps, and he earns the same thing. Counts in S.ruin.help.
- A5: one quiet moment at each road end, once per save (S.seen.end_<id>), 6 to 7.5 s, skipped with A, B or X after .9 s. Window event `hc-moment` {detail:{id, phase:'start'|'end'}} for sound; preventDefault on start silences the three default bells.
- BUG FIXED: the roads' distance rule read a piece's place once at load. A moving piece with no place yet was taken as far away and never drawn.
- The Waterstair fountain has a real spray and running rings; before it was one plain cone.

## Save: S.ruin.help (object of counts), S.seen.end_ruin_e/n/s/d, end_ember_w/e/s. Build 84 reads such a save without trouble (tested).

## Cost (Lightest, 1280x720, build 84 against this): home 1,280,976 triangles / 346 calls, same in both. Roads: 1 to 8% fewer triangles, 0 to 6 fewer calls (north +1).

## Tests on joshsave11
- All 8 road bots finish as on the live build. Fail-three-times bots a, b, c, d: every step gives its help and is finished with it. All 7 moments start, skip and hand back control.
- s70, s45, s38, s4, s37 clean. s33 lists the same hidden stations as the live build plus my new `dsend`, hidden until needed. s38's two farLine rows are the known long line, not mine.
- NOT checked: the Xbox; the event with real sounds.

## Quality bar, line by line
1. Pictures in pictures/: close (p_leaf, p_bell), from where he stands (m_*), night (m_en, m_gn, m_cn), mid-animation (p_leaf4, p_bird4, p_bell3).
2. The leaf, bell and stone load hold up beside base2-yard and outpost-landing. The kiln and the giant are older, plainer models that this update only frames.
3. Rounded shapes, several materials, stem, ribs, clapper and wire; nothing floats.
4. The leaf eases up and sinks back, the stone load lands with a small bounce, the bird flies in arcs. Checked as strips.
5. Help is told by shape and place (one big rimmed leaf, a second bell on a post).
6. Text uses the normal corner notices; the moments hide the readouts.
7. Weakest three on the first pass: leaf and bird not drawn at all (fixed), a cable post in front of him at the kiln (moved), the fountain a plain cone (rebuilt). Still weak: a cable crosses the Caldera view.
