setLevel(0,1); const log=[]; T2=0; tap(0); run(.5); if(state.panel)UI.close(); const wait=ms=>new Promise(r=>setTimeout(r,ms));
const clear=()=>document.querySelectorAll('#qtoasts div').forEach(e=>e.remove());
const say=async(max=80)=>{const re=/New for the yard|New under|Lightway is|of your own/;for(let i=0;i<max*2;i++){for(const e of [...document.querySelectorAll('#qtoasts div')])if(!re.test(e.textContent))e.remove();run(.5);if([...document.querySelectorAll('#qtoasts div')].some(e=>re.test(e.textContent)))return true}return false};
const o={}; await wait(600); put(3,7); hero.yaw=2.6; state.camYaw=hero.yaw+Math.PI; state.camPitch=.22; o.a=await say(); await wait(700); await shot('fh_home'); clear();
const next=()=>{clear();S.firsthour.last=-1e9};
next(); S.clock=.8; run(1); S.firsthour.said.pot=0; o.b=await say(); await wait(700); await shot('fh_night'); S.clock=.35; run(1);
next(); put(6,-1.2); UI.tab=TRACKS.findIndex(t=>t.id==='project'); UI.open('catalog'); o.c=0;run(3); UI.close(); o.c=await say(); await wait(900); await shot('fh_works'); 
next(); {const I=ISLES.reef1; const r=nodes.find(k=>k.alive&&k.isle==='reef1'&&k.type==='iron'); hero.pos.set(r.x+4,groundAt(r.x+4,r.z,r.y+3),r.z); hero.vel.set(0,0,0); hero.yaw=-1.57; state.camYaw=hero.yaw+Math.PI; look.copy(hero.pos);} o.d=await say(20); await wait(700); await shot('fh_outpost');
next(); {const I=ISLES.frost1; hero.pos.set(I.x-7,groundAt(I.x-7,I.z+1.5,I.y+9),I.z+1.5); hero.vel.set(0,0,0); hero.yaw=1.2; state.camYaw=hero.yaw+Math.PI; look.copy(hero.pos);} o.e=await say(20); await wait(700); await shot('fh_lightway'); return o;
