# The two lost pictures on build 132 (save version 841, read only, Dec 31 21:09 ET)
No cause is proven. No fix was built.

Rate: 132 lost 2 in 1,624 s; 104 lost 3 in 2,439 s. Both one per about 812 s. Too few to tell a small change either way.

| | loss 1 | loss 2 |
|---|---|---|
| when (ET) | 20:44:53, 258 s into the visit | 20:51:36, 661 s in, 403 s after loss 1 |
| where | at his smelter (12,1,-2) | the mast at the end of the first line, crest2 (-136,148,2) |
| menu | smelter opened; the picture froze within about 0.1 s | none; last one closed 60 s before |
| freeze before it was told | 2.5 s | 0.4 s |
| page memory / shapes on the chip / pictures | 169 / 69 / 31 MB | 169 / 61 / 31 MB |
| trial setting | 0 | 1 (boxes without fades and shadows) |
| way back | 3D again after 0.25 s, first new picture after 9.3 s | did not come back in 54 s or more; he opened the page again; two starts got no 3D; the one at 20:54:11 worked |

Then 855 s of play with no loss (trial setting 2, farpool off, one menu opened in the whole quarter of an hour).

## What it says
- Plants, cloud sea, cabin: no sign. On in all of it, same rate as 104, and loss 2 was far from home.
- Memory: page memory was 169 MB at both losses, lower than the 215 MB of the last visit, which lost nothing; the chip's share grows only as he sees more places. Nothing near a limit that we know of.
- Opening a menu is still the commonest moment: the smelter on 104 and again here at the same spot, the workbench on 81, and several before. But loss 2 and two of the three on 104 had no menu open, so it is not the whole story. calmpaint (111) did not end it: loss 1 is a menu opening with calmpaint in.
- Drawing cost of opening the smelter in the test browser is no higher than other menus (28 to 74 drawing jobs, workbench 63, trade 48).
- Setting 2 has 964 s without a loss. At the old rate that happens by luck about 3 times in 10. Settings 2 and farpool-off ran together, so this stretch cannot tell them apart. 133 turns farpool on again and keeps setting 2, which helps to tell them apart. That stretch also had only one menu opened, against many in the visit that lost twice, so fewer menus could explain it as well.
- Edge barred 3D although the losses were 403 s apart, so the "within two minutes" rule in round10 is too kind. It lasted under 155 s (loss 20:51:36, working start 20:54:11).

## Worth doing when wanted (not causes)
1. The 9.3 s from "3D is back" to the first picture: not explained. The visit had 147 shaders, and rebuilding them is a likely part of it, not measured. First look at what the console spends it on.
