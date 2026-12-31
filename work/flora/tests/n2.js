const WANT=[['t2','ruin',0,6,.4,.0],['cap','ruin',2,1.8,.4,.3],['pod','ruin',2,1.8,.93,.2],['fl','ruin',9,1.6,.4,.3],['t0','ember',0,7,.4,.0],['t2','ember',0,6,.4,.0],['cap','ember',1,1.8,.4,.3],['pod','ember',2,1.8,.93,.2]];
// stand beside one plant of each kind in each sky (K = first sky, from the save) and take a walking-height picture
setLevel(0,1);tap(0);run(.5);tap(0);run(2);const out=[];
const A=(typeof SPOTS!=='undefined'?SPOTS:[]);
for(const [kind,s,n,d,c,p] of WANT){const L=lists[kind].filter(o=>{const i=islands[o.ii];const k=Object.keys(ISLES).find(k=>ISLES[k]===i)||'';return k.startsWith(s)});const o=L[n%Math.max(1,L.length)];if(!o){out.push('none '+kind+s);continue}
const I=islands[o.ii],a=Math.atan2(I.x-o.x,I.z-o.z);let x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d;hero.pos.set(x,groundAt(x,z,o.y+3)+.02,z);hero.vel.set(0,0,0);hero.grounded=true;S.clock=c;look.copy(hero.pos);const yaw=a;hero.yaw=a+Math.PI;state.camYaw=yaw;state.camPitch=p;run(1.2);state.camYaw=yaw;state.camPitch=p;S.clock=c;run(.5);renderFrame();await shot('n-'+s+'-'+kind)}
return out
