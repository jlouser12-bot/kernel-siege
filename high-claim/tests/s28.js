tap(0); run(.5); tap(0); run(4); for (const u of UPGRADES) if (!u.locked) S.up[u.id] = 1; computeStats();
const st = stations.find(s => s.id === 'cart'); S.pack = { iron_ore: 9 }; put(st.x - 1.5, st.z + 1.5); run(.3); st.use(); run(1.2);
for (let i = 0; i < 4; i++) { state.camYaw = i * 1.57; state.camPitch = -.05; run(.5); await shot('cart' + i); } return 1;
