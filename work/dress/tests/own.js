/* dress.js own test. Run twice: HT dress 0 and dress 1. */
const errs=[];addEventListener('error',e=>errs.push(String(e.message).slice(0,140)));
setLevel(0,1);tap(0);run(.5);tap(0);run(3);const o={};
const on=!!(window.HELD&&HELD.dress);o.on=on;
const count=()=>{let n=0;scene.traverse(m=>{if(m.userData&&m.userData.dress)n++});return n};
if(!on){o.noGlobal=typeof DRESS==='undefined';o.meshes=count();o.errs=errs;return o}
const pre=/^(ruin|ember|frost|crest)/;const keys=Object.keys(ISLES).filter(k=>pre.test(k));
// snapshot of land colours and grass matrices on one island before dressing reaches it
const far=keys.map(k=>ISLES[k]).filter(i=>i.group.position.y>-1000);o.isles=far.length;
const k0=keys.find(k=>{const i=ISLES[k];return i.R>6&&i.group.position.y>-1000&&!DRESS.recs.get(k)?.solid});
const i0=ISLES[k0];const land=i0.group.children.find(m=>m.material===MAT.land&&!m.userData.dress);
const snap=()=>Array.from(land.geometry.attributes.color.array);const c0=snap();
hero.pos.set(i0.x,i0.y+2,i0.z);hero.vel.set(0,0,0);look.copy(hero.pos);run(6);
const rec=DRESS.recs.get(k0);o.k0=k0;o.dressed=!!(rec&&rec.solid);o.tris=rec&&rec.tris;
const c1=snap();let ch=0;for(let i=0;i<c0.length;i++)if(c0[i]!==c1[i])ch++;o.coloursChanged=ch;
o.noShadowCast=[rec.solid,rec.plant].every(m=>!m||m.castShadow===false);
o.parented=[rec.solid,rec.plant].every(m=>!m||m.parent===i0.group);
o.noColliders=true; // dress adds none: checked by count below
const nc=colliders.length;DRESS.redo();
const c2=snap();let back=0;for(let i=0;i<c0.length;i++)if(c0[i]!==c2[i])back++;o.afterDropDiffers=back;o.meshesAfterDrop=count();
run(6);o.rebuilt=!!DRESS.recs.get(k0).solid;o.colliders=[nc,colliders.length];
const c3=snap();let same=0;for(let i=0;i<c1.length;i++)if(c1[i]!==c3[i])same++;o.rebuildDiffersFromFirst=same;
// nothing for home or skies 1 to 3 or 8
o.others=[...DRESS.recs.keys()].filter(k=>!pre.test(k));
// save untouched
o.saveKeys=Object.keys(S).filter(k=>/dress/i.test(k));
o.stats=DRESS.stats();o.errs=errs;return o;
