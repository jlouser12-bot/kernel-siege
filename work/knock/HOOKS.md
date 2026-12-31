# knock: a light knock in the hands (row 166), HELD.knock, LIVE at 1
Thread "Feel big moments in the controller", handed over 04:12 ET. Built on next/ of build 121.
`python3 apply.py <folder>`: new file knock.js, its script line right before sofamenu.js, and `knock: 1`. Nothing else is touched.
WHAT: rock breaks 40 ms (the lightest of all), bounce drum throws 90, big blow lands 120, landing from about 4 m up 80 (stronger from higher), onto a line 45, wings open at the end of a dive 70. Strengths .06 to .45. Never two within half a second, none in menus, scenes, falls, on Skye, or when the controller lay still for a minute.
MENU: pause menu, "Controller rumble: soft / off", under Up and down look. Turning it on gives one knock. Saved as S.settings.knock, missing means soft. If the browser has no rumble the row says "soft, but this controller does not answer".
COST: draws nothing, a few comparisons a frame.
CHECKED: every kind played for real (tests/kn1.js); 10 minutes of random play (kn2.js): 121 rocks, 117 knocks (with the earlier quarter second), at most 20 in a minute, none in a menu or fall; controller without rumble, one that throws and one that refuses (after three refusals it stops asking): no error. s70 s37 s33 pe same; s38 s45 s4 differ from run to run without it as well.
NOT CHECKED: never felt on a real controller, and not known whether Edge on the Xbox passes it on. The menu row tells.
NEWS line, if wanted: 'The controller gives a light knock when rock breaks. Off switch in the pause menu'
