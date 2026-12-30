// one sight at one place, a strip of six frames plus the cost
const o={};setLevel(0,1);tap(0);run(.5);tap(0);run(8);await new Promise(r=>setTimeout(r,1500));document.querySelectorAll('#qtoasts>*').forEach(e=>e.remove());
const K='KK',i=ISLES.II;S.clock=CC;hero.pos.set(i.x+XX,0,i.z+ZZ);hero.pos.y=i.at(hero.pos.x,hero.pos.z);hero.grounded=true;hero.vel.set(0,0,0);look.copy(hero.pos);run(.3);
const tt=performance.now();o.begin=sights.begin(K);o.planMs=Math.round(performance.now()-tt);const n=sights.on;if(!n)return o;const r=n.r,p=V3();r.at(0,p);o.d=Math.round(r.dist);o.y=Math.round(r.yC-r.P.y);
let minI=0,near=1e9;const M=sights.made,list=K==='wanderer'?[M.old]:null,look1=()=>{r.at(clamp(n.s-(K==='river'?30:0),-r.L,r.L),p);const dx=p.x-hero.pos.x,dz=p.z-hero.pos.z;state.camYaw=Math.atan2(dx,dz)+Math.PI;state.camPitch=clamp(.04-Math.atan2(p.y-hero.pos.y-2,Math.hypot(dx,dz))*.8,-.5,.5);};
const T=(2*r.L+(K==='river'?60:0))/r.K.speed;for(let f=0;f<6;f++){for(let q=0;q<T/7*30;q++){advance(1/30);if(!sights.on)break;const c=K==='wanderer'?M.old.position:K==='cranes'?sights.birds[0].p:sights.lamps[0].at;if(sights.inIsle(c,0,0))minI++;near=Math.min(near,c.distanceTo(hero.pos));}look1();for(let q=0;q<4;q++)advance(1/60);UI.hud();await shot('s2-TT-'+f);}
o.inIsle=minI;o.near=+near.toFixed(1);o.err=sights.err;return o;
