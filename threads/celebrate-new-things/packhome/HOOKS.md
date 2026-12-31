# packhome (row 134): home from sky 5 with a full pack, four ways
Made on live build 118 plus the passed pieces. `python3 -I apply.py <game folder>` (exact text, all or nothing, safe twice). Switch `packhome: 1`. No new file, no new save keys.

## What changes
1. game.js, the stockpile's own unloading: when he has been more than 90 m away (or 30 m above) since the last unload, bars go in too. Before, his pocket smelter's 46 bars stayed in the pack after every trip (46 of 155). Bars he picks up in the yard still stay with him, for carrying to a machine. Switch 0 = as before.
2. calmnotes.js, one line in OVER: "The barge is here. Press X beside it" leaves the waiting messages once he has loaded it or sent it. It was told up to 30 s after he had already sent it. (Not behind the switch.)
3. bestx.js: "step back for a cairn", not "for A cairn". (Not behind the switch.)

## The four ways, played by a bot on joshsave12, pack 155 of 155
| way | home | goods in the stockpile |
|---|---|---|
| glide from the edge | about 10 to 30 s | walking up to it, 1 s |
| lines down, then the ore cart from the reef | about 40 s for 8 rides | cart 22 s |
| barge | he waits 49 s for it, or mines meanwhile; home by wing 10 s | 48 s after sending |
| Skye | cannot be ridden in this save, follows him home by wing | as gliding |
The bot never gets lost, so these are the shortest times. No numbers were changed.

## Checked
pk1.js switch on and off (total of pack plus stockpile the same, yard bars stay). s70 (726 menus), s37, s4, s33, s45, s38 clean with all pieces on; s33 the same with the switch off. pe.js 141 programs at title and end, nothing made in play. Not checked: the Xbox. In the second round the lines route was not walked to the end on foot (the bot sent the cart); barge note fix seen only in that no late message came up again.
