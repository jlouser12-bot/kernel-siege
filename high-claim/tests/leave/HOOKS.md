# leave (row 186): leaving at a bad moment never puts an old game over a newer one

Put in: `python3 apply.py <game folder>`. Patches save.js, one line of main.js and the card with two saves in ui.js. Base: build 123 (also fits 120). All or nothing, safe to run twice. No switch: this is the save itself. Way back: the three old files. The save's own shape does not change, so older builds read it.

Tested with a pretend account (tests/cloud.js) on copies of joshsave12: `node tests/leave.js <game folder> <save.json> [case,case]`. Minutes are counted from his real save: 0 = where he is, -60 = an hour older.
| Case | Build 120 left in the account | With leave |
|---|---|---|
| a page left open an hour behind is closed after he played on elsewhere | -60, and its backup -60 too | 0, a card asks |
| he opens a device with an old copy and presses A before the account answers | -60, backup -60 | 0, a card asks |
| two windows on one device, the older closed last | device -60, account -60 | device 0, a card asks |
| new device, and the account's first answer is an empty one from its own cache | an EMPTY game, backup too | his game is loaded |
| the account stops answering during one save | nothing more saved to the account that visit | saved again after 20 s |
| the account cannot be reached in the first seconds | device only for the whole visit | asked again until it answers |
| the device refuses saves (full) | the pause menu says all is well | saved to the account, and the menu says the device is not taking saves |
| the device's save cut off half way | the whole older copy is overwritten by the broken one | older copy kept |
| nothing wrong, plays 5 min and leaves | saved | the same |
| on the card: take the account's / keep this one / close with B | | saved / saved, and the other is kept beside it / nothing overwritten, asked again after a minute |

How: of two copies of the same game the one with more minutes played is newer. The old rule used the clock time, and an old page stamps a fresh time when it is closed. After two minutes without contact the page looks at the account before it writes. What the account held before a visit is kept in a third document, data/users/<id>/start. The old `backup` was overwritten by the first save of every visit.

Has it happened to him? I can't tell. The two copies in his account look healthy; his save was read, never written.
Not checked: the real account service (only its written rules), the Xbox, two real devices at once. If two devices play at the same time for less than two minutes, the last one to save still wins.
Gates on build 123 with leave: s70 726 clean, pe.js nothing made in play, all twelve cases.
