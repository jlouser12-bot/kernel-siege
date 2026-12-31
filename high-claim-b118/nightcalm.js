 



if (window.HELD && HELD.nightcalm && hero.light && hero.light.parent) { const arm = new T.Group(), at = new T.Vector3(-.45, .95, .7); arm.position.copy(at); hero.light.parent.add(arm); arm.add(hero.light);
  tick.push(() => { arm.position.copy(at).multiplyScalar(1 - clamp((hero.light.position.z - .1) / 2)); }); }
