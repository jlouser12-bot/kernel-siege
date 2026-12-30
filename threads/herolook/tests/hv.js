const errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
tap(0);run(.3);tap(0);run(3); document.querySelectorAll('body > *').forEach(e=>{ if(e.tagName!=='CANVAS'&&e.id!=='fail') e.style.visibility='hidden'; });
setLevel(0,1); S.clock=.3; const TG=window.TAG||'x';
let CAM=null; const mc=moveCamera; moveCamera=function(dt,t){ mc(dt,t); if(CAM){ const [az,el,d,h]=CAM, a=hero.yaw+az; camera.position.set(hero.pos.x+Math.sin(a)*Math.cos(el)*d, hero.pos.y+h+Math.sin(el)*d, hero.pos.z+Math.cos(a)*Math.cos(el)*d); camera.lookAt(hero.pos.x,hero.pos.y+h,hero.pos.z);} };
const snap=async n=>{ run(1/60); renderFrame(); await shot(TG+'_'+n); };
hero.pos.set(4,0,14); hero.pos.y=groundAt(4,14,99)+.02; hero.vel.set(0,0,0); hero.grounded=true; hero.yaw=0; look.copy(hero.pos); run(1.5);
/* menu picture sources */
const show=o=>{ o=o.clone(true); o.traverse(c=>{c.visible=true;}); return o; }; const a=show(hero.lL.low); a.position.set(hero.pos.x+.9,hero.pos.y+1.5,hero.pos.z+.3); scene.add(a); const p=show(hero.pack); p.position.set(hero.pos.x-.9,hero.pos.y+1.2,hero.pos.z+.3); p.rotation.y=Math.PI; scene.add(p);
let nm=0; a.traverse(c=>{ if(c.isMesh) nm++; }); CAM=[.3,.15,3.4,1.1]; await snap('previews'); scene.remove(a); scene.remove(p);
/* riding pose, as griffin.js sets it after animate */
const an=hero.animate; hero.animate=function(t,dt){ an.call(hero,t,dt); for(const [L,sd] of [[hero.lL,1],[hero.lR,-1]]){ L.rotation.set(-1.05,0,sd*.62); L.low.rotation.x=1.25; L.foot.rotation.x=.25; } for(const [A,sd] of [[hero.aL,1],[hero.aR,-1]]){ A.rotation.set(-.85,0,-sd*.12); A.low.rotation.x=-.55; } hero.torso.rotation.set(.1,0,0); hero.root.updateMatrixWorld(true); };
CAM=[1.0,.1,3,1]; await snap('ridepose'); CAM=[.3,.1,3,1]; await snap('ridepose_front'); hero.animate=an;
for(const c of ['dawn','glacier','aurora','ember','fire']){ hero.setWingColor(c); CAM=[Math.PI-.6,.15,2.9,.95]; run(.3); await snap('wing_'+c); }
hero.setWingColor(undefined);
return {errs, nm};
