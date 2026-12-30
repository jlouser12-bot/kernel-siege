import re, sys
old = open('/home/claude/work/hero.orig.js').read().split('\n')
L = lambda a, b: '\n'.join(old[a-1:b])          # 1-based inclusive
fb, fbind, fs = [open(f).read().rstrip('\n') for f in ('frag_body.js', 'frag_bind.js', 'frag_scarf.js')]
anim = L(141, 235)
def rep(a, b, n=1):
    global anim
    assert anim.count(a) == n, (anim.count(a), a[:70])
    anim = anim.replace(a, b)
# --- state: take-off, landing, lean, idle
rep("    hero.air = ease(hero.air, g ? 0 : 1, 14, dt);",
"""    hero.air = ease(hero.air, g ? 0 : 1, 14, dt);
    /* weight. A jump starts folded and pushes off, a landing gives at the knees and comes back up past level, speeding up and braking tip him, and standing still he rests on one leg and looks about. hero.cr is the crouch (a spring), hero.tk the time since he left the ground. */
    if (hero._g === undefined || dt > .1) { hero._g = g; hero._vy = hero.vel.y; hero.cr = 0; hero.crV = 0; hero.tk = 9; hero.al = 0; hero.alV = 0; hero._sp = sp; hero.idK = 0; }
    if (!g && hero._g && hero.vel.y > 3) { hero.cr = .62; hero.crV = 0; hero.tk = 0; } else if (!g && !hero._g && hero.vel.y - hero._vy > 4 && hero.glide < .5) { hero.cr = Math.max(hero.cr, .42); hero.tk = 0; }
    if (g && !hero._g && hero._vy < -1) hero.crV += clamp(-hero._vy / 12, .25, 1.15) * 10.5;
    hero._g = g; hero._vy = hero.vel.y; hero.tk += dt; hero.crV += (-hero.cr * 150 - hero.crV * 15) * dt; hero.cr = clamp(hero.cr + hero.crV * dt, -.12, 1);
    { const acc = dt > 1e-4 ? (sp - hero._sp) / dt : 0; hero._sp = sp; hero.alV += ((( g ? clamp(acc * .016, -.2, .2) : 0) - hero.al) * 90 - hero.alV * 11) * dt; hero.al += hero.alV * dt; }
    const still = g && hero.w < .05 && hero.mine < .05 && hero.glide < .02; hero.idK = ease(hero.idK, still ? 1 : 0, still ? 1.4 : 8, dt);
    const idK = hero.idK, sh = clamp(Math.sin(t * .45) * 1.8, -1, 1) * idK, skyLook = Math.max(0, Math.sin(t * .23 + 1) - .8) * 1.4 * idK, crP = Math.max(0, hero.cr), tkE = 1 - smooth(0, .22, hero.tk), armsUp = smooth(0, .08, hero.tk) * (1 - smooth(.12, .42, hero.tk)) * (1 - hero.glide);
    const crA = clamp(crP * 1.1 + hero.mine * .2, 0, .8), crB = Math.asin(Math.min(.98, 1.35 * Math.sin(crA))), drop = .27 * (1 - Math.cos(crA)) + .2 * (1 - Math.cos(crB));""")
rep("b.position.y = W * (bob * lerp(.055, .12, run) - .035 * run - .02) + idle * .008 * (1 - W);", "b.position.y = W * (bob * lerp(.055, .12, run) - .035 * run - .02) + idle * .008 * (1 - W) - drop;")
rep("b.rotation.set(W * lerp(.05, .24, run) * (1 - A) + hero.gp + Mn * .12,", "b.rotation.set(W * lerp(.05, .24, run) * (1 - A) + hero.gp + Mn * .12 + hero.al * (1 - A) * (1 - G),")
rep("hero.hips.rotation.set(0, S * lerp(.14, .22, run) * W, Q * .045 * W);", "hero.hips.rotation.set(0, S * lerp(.14, .22, run) * W, Q * .06 * W + sh * .05); hero.hips.position.x = sh * .024;")
rep("hero.torso.rotation.set(idle * .015 + bob * .04 * W, -S * lerp(.2, .34, run) * W, -Q * .035 * W);", "hero.torso.rotation.set(idle * .015 + bob * .04 * W + crP * .38 * (1 - G), -S * lerp(.2, .34, run) * W, -Q * .05 * W - sh * .06);")
rep("hero.blink -= dt; if (hero.blink < -.12) hero.blink = 1.6 + Math.random() * 3.5; hero.lids.forEach(l => l.visible = hero.blink < 0);",
    "hero.blink -= dt; if (hero.blink < -.12) hero.blink = Math.random() < .18 ? .16 : 1.6 + Math.random() * 3.5; hero.lidB.position.z = hero.blink < 0 ? 0 : -.07; /* the lids sit inside his head until he blinks */\n    hero.eyes.rotation.set(-skyLook * .5, clamp(Math.sin(t * .6 + .6) * .3 * idK - hero.lean * 1.5 * (1 - G) - (BK ? clamp(hero.bank, -.72, .72) : hero.bank) / 2.1 * 1.6 * G * (1 - hero.dive), -.32, .32), 0);")
rep("hero.head.rotation.set(-W * lerp(.03, .16, run) - G * .6 + idle * .02 - bob * .03 * W + Mn * .1,", "hero.head.rotation.set(-W * lerp(.03, .16, run) - G * .6 + idle * .02 - bob * .03 * W + Mn * .1 - skyLook - crP * .22 * (1 - G),")
# legs
rep("const knee = amp * (.12 + fold * lerp(1.15, 1.9, run) + plant * .12);", "const knee = amp * (.12 + fold * lerp(1.15, 1.9, run) + plant * .2), rel = Math.max(0, -sh * side);")
rep("      L.foot.rotation.x = amp * (-.38 * Math.max(0, s) * (1 - fold) + .55 * Math.max(0, -s) * Math.max(0, c2) - fold * .3) + A * .45 + hero.dive * .75;",
    "      L.foot.rotation.x = amp * (-.38 * Math.max(0, s) * (1 - fold) + .55 * Math.max(0, -s) * Math.max(0, c2) - fold * .3) + A * .45 + hero.dive * .75;\n      /* the crouch (both knees, feet flat under him), the push of a take-off down through the toes, and the easy leg when he stands */\n      L.rotation.x -= crA + rel * .16; L.low.rotation.x += crA + crB + rel * .36; L.foot.rotation.x += -crB * (1 - A) + tkE * .8 * A - rel * .12; L.rotation.z += side * (hero.mine * .07 + crP * .06);")
# arms
rep("      Arm.low.rotation.x = -.22 - run * .95 * W * (1 - A) - Math.max(0, -lag) * .55 - W * .12;",
    "      Arm.low.rotation.x = -.22 - run * .95 * W * (1 - A) - Math.max(0, -lag) * .55 - W * .12 - crP * .5 * (1 - G);\n      Arm.rotation.x += -armsUp * 1.25 + crP * .3 * (1 - G) * (1 - A) + Math.sin(t * 1.05 + side) * .03 * idK; Arm.rotation.z += side * (crP * .5 * (1 - G) + idle * .012 * idK);")
rep("  hero.animate = (t, dt) => {", "  /* Nothing may be compiled in the middle of play. The colour shaders of a skinned body are made the first time it is drawn, which is on the title screen; its shadow shader would wait for the first shadow frame of play, so one shadow frame is drawn early, into a scrap of a picture, while the title is still up. */\n  let hwN = 0; const shadowWarm = () => { if (window.__skinShadowWarm || typeof renderer === 'undefined' || typeof camera === 'undefined') return; window.__skinShadowWarm = 1; try { const rt = new T.WebGLRenderTarget(4, 4), prev = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = au; rt.dispose(); } catch (e) { console.error('shadow warm', e); } };\n  hero.animate = (t, dt) => { if (hwN < 3 && ++hwN === 3) shadowWarm();")
new = '\n'.join([L(3, 5), '  const bone = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };', L(7, 7), fb, L(37, 38), L(41, 90), fs, L(111, 139), fbind, '', anim, L(236, 236)])
out = old[0] + "\n" + old[1] + "\n/* HELD.herolook picks the build. Off (0 or missing): the prospector exactly as he was in build 97, first block. On: the remade body, the cloth scarf and the weightier motion, second block. Wings, colours, dive, glide and banking are the same in both. */\nif (!(window.HELD && HELD.herolook)) " + L(3, 236) + "\nelse " + new + "\n"
open(sys.argv[1], 'w').write(out)
