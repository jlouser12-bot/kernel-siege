window.NO_WARM=1;const errs=[];addEventListener('error',e=>errs.push(e.message+' '+e.filename+e.lineno));tap(0);run(.5);tap(0);run(.6);document.getElementById('ui').style.display='none';S.clock=CLOCK;const rows=[];
const I=ISLES.frost1,s=V3(I.x+6,0,I.z+3);hero.pos.set(s.x,groundAt(s.x,s.z,194),s.z);hero.vel.set(0,0,0);hero.grounded=true;look.copy(hero.pos);let T_=0;const go=(q)=>{run(q);T_+=q};
const aim=(pitch)=>{const a=Math.atan2(4-hero.pos.x,6-hero.pos.z);state.camYaw=a+Math.PI;state.camPitch=pitch;pad.axes[1]=-1};
aim(.3);go(.5);await (renderFrame(),shotRaw('dn00'));let n=1;B(1,0);
for(let i=0;i<30&&hero.grounded;i++){aim(.3);go(.1)}tap(0);go(.5);tap(0);go(.4);for(let q=0;q<5&&!hero.wantGlide;q++){B(0,0);go(.05);B(0,1);go(.1)}let nx=0,land=0;
for(let i=0;i<900;i++){const d=Math.hypot(4-hero.pos.x,6-hero.pos.z),h=hero.pos.y-2,st=Math.atan2(h,d);const dive=st>.12&&h>12;aim(dive?clamp(.2+(st-.52)/1.15,-.1,1.0):.2);B(6,dive);if(d<6&&h<14)pad.axes[1]=0;go(.1);if(T_>=nx){nx=T_+2.5;renderFrame();run(.02);renderFrame();await shotRaw('dn'+String(n++).padStart(2,'0'));rows.push([T_.toFixed(1),hero.pos.toArray().map(Math.round).join(','),'g'+hero.glide.toFixed(1),'d'+hero.dive.toFixed(1),'v'+hero.vel.length().toFixed(0)].join(' '))}if(hero.grounded){land=1;break}if(state.falling)break}
B(0,0);B(6,0);return {t:T_.toFixed(1),land,at:Pos(),rows,errs}
