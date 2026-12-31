/* nightcalm.js (HELD.nightcalm): nothing burns white at night.
   His lamp hung a hand's width from his own wing, so at night the wing and his back were a white patch and his face was dark. The light now starts a
   step out in front of him: the ground is as bright as before, he keeps his colours. The lantern he carries stays where it is. No new light, no
   shader, no draw. made.js moves the same light in its own scene: the farther it does, the more this step is taken back. */
if (window.HELD && HELD.nightcalm && hero.light && hero.light.parent) { const arm = new T.Group(), at = new T.Vector3(-1, 1.15, .75); arm.position.copy(at); hero.light.parent.add(arm); arm.add(hero.light);
  tick.push(() => { arm.position.copy(at).multiplyScalar(1 - clamp((hero.light.position.z - .1) / 2)); }); }
