// whole ride: heights, speeds, clearance, pictures on the way, and back on the rim
setLevel(0,1);tap(0); run(.3); tap(0); run(.6); S.clock=.3; const o={}; const st=document.createElement('style');st.textContent='#ui{visibility:hidden}';document.head.appendChild(st);
const W=windorgan,A=W.at;for(let i=1;i<=3;i++)S.up['g_organ'+i]=1;computeStats();W.store().shown=3;run(.6);const w=W.whale,D=w.dock;
const adv=(s)=>{for(let i=0;i<s*30;i++)advance(1/30)};
{const r=w.roads();let mx=-99,v=0,cl=[];const p=V3(),q=V3();for(let t=0;t<r.ride.end;t+=.25){r.ride.at(t,p);mx=Math.max(mx,p.y);v=Math.max(v,p.distanceTo(q)/.25*(t>0));q.copy(p)}o.maxCentre=+mx.toFixed(1);o.vmax=+v.toFixed(1)}
const L1=W.L(0,1.3);put(L1[0],L1[1]);hero.pos.y=A.y;hero.yaw=A.yaw+Math.PI;state.camYaw=A.yaw;state.camPitch=-.05;W.enter();adv(1);W.store();for(const n of [0,2,1,4,3,2,0]){W.note(n);adv(.45)}adv(.3);await shot('r_song');
const S1=async(n)=>{await shot('r_'+n)};while(w.st!=='in')advance(1/30);adv(4);await S1('in1');adv(1.3);await S1('in2');adv(2.4);await S1('in3');while(w.st!=='dock')advance(1/30);adv(1);o.st=w.st;await S1('dock');
put(D.land.x,D.land.z);state.camYaw=hero.yaw=Math.atan2(D.p.x-D.land.x,D.p.z-D.land.z);state.camYaw+=Math.PI;adv(.3);await S1('dock2');const s0=nearestStation&&nearestStation();o.near=s0&&s0.id;
stations.find(q=>q.id==='organwhale').use();adv(.5);await S1('hop');adv(1);o.st2=w.st;const T=[9,24,42,56,59,66,84];let prev=0,hy=-99;const free=[];
for(const t of T){while(w.T<t&&w.st==='ride'){advance(1/30);hy=Math.max(hy,hero.pos.y)}await S1('t'+t)}
o.hy=+hy.toFixed(1);while(w.st==='ride')advance(1/30);adv(1.6);o.end=[w.st,Pos(),state.rayRide,hero.grounded,D.land.toArray().map(v=>+v.toFixed(1))];await S1('end');return o;
