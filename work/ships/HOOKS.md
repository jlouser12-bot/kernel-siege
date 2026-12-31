# ships: hunt in the barge, the merchant ship and the order board (row 192), 04:22 ET Dec 31
Thread "Find faults in the barge and ships". `python3 apply.py <folder>`: three small exact changes (game.js, cargo.js, orders.js). No switch, no new file. Built on next/ of 04:03 ET (build 122).

FAULTS, all fixed
| What he would see | Cause | Fix |
|---|---|---|
| Barge called or ordered while he stands near it at home: it is suddenly up to 6 m further on | cargo.js moves its berth while it is already on the way | it goes to the new berth from where it is |
| Short trip at home: shot up 9.5 m and down again within a second or two (up to 20 m a second) | the way over the trees was the same for 5 m and for 200 m | height grows with the length of the trip, full from 30 m |
| Leaves the page in the three seconds an order parcel is falling: the 3 or 4 rare pieces are gone | it was only in memory | written down as S.orders.due until it has opened; comes down again after a load, once |
Longest barge move in one frame: 0.83 m before, 0.18 after; far trips unchanged (tests/sh3.js, ob13).

HELD (nothing to fix)
- About 100 minutes of bad barge use by button in four runs: called twice, redirected, called in the air, from a line, loaded, half loaded, overfull, falling, menus, reloads. Pieces counted item by item: the only losses are his own falls (half the load stays under the light, as meant).
- 208 calls, two spots on each island of all skies: it always came, never inside a tree, rock or post, always in reach.
- Orders for materials: twice in a row, with a full pack (he gets all of it), more than there is (nothing taken), sent back unopened (all back in the stockpile).
- Merchant ship: 29 visits in about 50 minutes of selling, big sales, orders, going far away, reload in mid-visit. Coin always exactly the sale. It never stuck, never jumped.
- Barge and merchant ship at once, five meetings: they come close (net to barge 5 m at least) and do not touch.
- Order board: paid once for two presses, never when short.
CHECKED after the changes: s70 pe s33 s37 same as without.
NOT CHECKED: Xbox; calling while on Skye in the air (read only: it asks for solid ground); an hour away in real time (nothing moves while the page is closed).
