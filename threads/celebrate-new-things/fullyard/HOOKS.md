# fullyard (row 232), first part: DO THIS ONE NOW
  python3 -I fullyard/apply.py <game>     one line in game.js. No switch: a fix only.

THE FAULT (in the live build 126): plant any ore in the rock garden, load the game again, stand near the stockpile crate: the whole picture is dark.
He OWNS the rock garden (w_garden1), its beds are empty today. The first ore he plants and one reload would do it.
WHY: slim.js stores every shape it finds in the world on the title screen as small whole numbers. A planted bed uses the very same ore shape (chunkGeo) that haul.js
(crate) and cargo.js (barge) read as plain numbers. They draw the pieces tens of thousands of times too bright, and the glow spreads it over the whole picture.
THE FIX: ore shapes are marked noWeld when they are made, so slim.js leaves them alone.
PROOF (tests/fd.js, his save with six beds planted, build 126, looking at the crate from 8 sides by day and night): 46 of 48 pictures dark before, 0 of 48 after.
On his save as it is: 0 of 48 before and after.
The old mill's join fault that I found too was already mended in 126 (joinAny), nothing to do.
NOT CHECKED: the Xbox.
