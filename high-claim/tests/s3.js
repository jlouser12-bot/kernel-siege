tap(0); run(.5); tap(0); run(2.5); document.getElementById('ui').style.display='none';
put(-2, 14); state.dist = 3.4; state.camPitch = .12;
const walk = (s, rn) => { B(4, rn); for (let i = 0; i < s * 60; i++) { state.camYaw = 0; pad.axes[0] = 1; pad.axes[1] = 0; advance(1 / 60); } };
walk(1.2, 0); for (let i = 0; i < 6; i++) { walk(.1, 0); await shot('w' + i); }
walk(1, 1); for (let i = 0; i < 4; i++) { walk(.0667, 1); await shot('r' + i); }
