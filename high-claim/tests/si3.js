// cranes while gliding: start high over a gap, glide; strip of frames; closest bird; any bird in an island
const o={};setLevel(0,1);tap(0);run(.5);tap(0);run(8);await new Promise(r=>setTimeout(r,1500));document.querySelectorAll('#qtoasts>*').forEach(e=>e.remove());
S.clock=CC;const h=hero;hero.pos.set(XX,YY,ZZ);hero.vel.set(0,0,0);hero.grounded=false;state.camYaw=AA+Math.PI;look.copy(hero.pos);
B(0,1);run(.1);B(0,0);run(.2);B(0,1);run(.1);B(0,0);run(.2);B(0,1);run(.1);B(0,0);run(.1);hero.pos.set(XX,YY,ZZ);hero.vel.set(0,0,0);B(0,1);pad.axes[1]=-1;run(1.8);o.glide=+hero.glide.toFixed(2);o.y0=hero.pos.y;
let minD=1e9,ins=0,n=0;sights.begin('cranes',true);o.v=hero.vel.length();const log=[];
const seg=async(s,name)=>{for(let q=0;q<s*30;q++){advance(1/30);if(!sights.on)break;for(const b of sights.birds)if(b.fade>.05){n++;minD=Math.min(minD,b.p.distanceTo(hero.pos));if(sights.inIsle(b.p,0,0))ins++;}}await shot('s3-TT-'+name);log.push([hero.pos.y.toFixed(0),hero.grounded,sights.on?+(sights.on.leave||0).toFixed(1):null]);};
await seg(2,0);await seg(2.5,1);await seg(4,2);await seg(1.6,3);await seg(4,4);
if(TURN)pad.axes[0]=.7;await seg(4,5);pad.axes[0]=0;if(TURN)B(6,1);await seg(2,6);B(6,0);if(sights.on&&!sights.on.leave)sights.on.t=33.9;await seg(3,7);
o.log=log;o.min=+minD.toFixed(1);o.ins=ins;o.n=n;o.err=sights.err;return o;
