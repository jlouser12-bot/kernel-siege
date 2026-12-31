# loosepool: loose pieces that lie still are drawn together (row 237's side find)
From "Stop the picture drops", 04:56 ET. Built on build 124. Nothing to look at: same picture.

- New file loosepool.js, script tag just before main.js (after clearair.js, must come after flowmine.js and minefeel.js). Add `loosepool: 1` to window.HELD. No other file changes.
- Why: each piece left on the ground because the pack is full is its own draw for the rest of the visit, and nothing takes them away.
- Measured, 60 pieces beside him at home: 281 draws apart, 256 together, 0 pixels different. No pieces, no cost.
- Checks on 124: s70 726, s45, pe.js with 24 pieces left and picked up (madeInPlay [], errors []). Pick-up works from the joined list.
- Way back: HELD.loosepool 0, or window.NO_LOOSEPOOL = 1 while playing.
- Not checked: the Xbox.

# Row 237, the save file
- His save: 20 kB (6.6 kB is the restart record, 5.9 kB is where moved rocks stand). Late save: 18 kB.
- Every rock in the world mined nine times over in simulated hours: 28 kB, flat after the third round. Bounds: restart record 8 visits of 5 losses, one place per rock, timers cleared when a rock is back.
- No list grows without end. Keys an older build does not know are kept (upgradeSave never drops one).
- Nothing to change. The limit asked for was 60 kB.
