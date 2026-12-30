// the wind organ, bought and played the way he would: exact prices, stages kept, songs by pad, whale, jump off
setLevel(0,1);tap(0); run(.5); tap(0); run(2); const o={bad:[]},ok=(n,c,x)=>{if(!c)o.bad.push(n+' '+JSON.stringify(x??''))};const W=windorgan,adv=s=>{for(let i=0;i<s*30;i++)advance(1/30)};
const buy=id=>{const u=UPGRADES.find(x=>x.id===id),c=S.coin,m={};for(const k in u.mats)m[k]=have(k);const r=craft(u);return r&&c-S.coin===u.coin&&Object.keys(u.mats).every(k=>m[k]-have(k)===u.mats[k])};
if(typeof projects!=='undefined'&&projects){ok('needs scope',!buy('g_organ1'));for(const i of [1,2,3])S.up['g_scope'+i]=1}
ok('poor',!buy('g_organ1'));ok('nothing yet',!W.group()&&!S.organ);{const q=W.L(2,1);stations.push({id:"potX",name:"Pot furnace",x:q[0],z:q[1],y:W.at.y,r:2,prompt:()=>"",use(){}});S.coin=90000;S.stock.bronze+=60;const m=missingFor(UPGRADES.find(u=>u.id==="g_organ1")).join();ok("in the way",/Pot furnace/.test(m)&&!buy("g_organ1"),m);stations.pop();S.coin=3608}S.coin=90000;S.stock.tin=(S.stock.tin||0)+100;S.stock.stormsilver+=60;S.stock.bronze+=60;
ok('order',!buy('g_organ2'));const p=W.L(0,8);put(p[0],p[1]);const st=stations.find(q=>q.id==='organ');
ok('b1',buy('g_organ1'));adv(.2);ok('arr1',W.busy===1);adv(3);ok('s1',W.shown===1&&S.organ.shown===1,W.shown);ok('hint',!st.hidden()&&/pipes/.test(st.prompt()));st.use();ok('no play yet',!W.view.on);
ok('b2',buy('g_organ2'));adv(5);ok('s2',W.shown===2);ok('b3',buy('g_organ3'));adv(3);ok('s3',W.shown===3&&S.coin===90000-84000,S.coin);
ok('floor',Math.abs(groundAt(W.at.x,W.at.z,99)-W.at.y)<.01);
/* walk up the steps on foot */ {const q=W.L(0,6.6);put(q[0],q[1]);state.camYaw=W.at.yaw;hero.yaw=W.at.yaw+Math.PI;const a=Math.atan2(W.at.x-hero.pos.x,W.at.z-hero.pos.z);pad.axes[1]=-1;for(let i=0;i<75;i++)advance(1/30);pad.axes[1]=0;adv(.3);ok('steps',Math.abs(hero.pos.y-W.at.y)<.05,Pos())}
const at=W.L(0,1.3);hero.pos.set(at[0],W.at.y,at[1]);adv(.2);ok('station',nearestStation()?.id==='organ',nearestStation()?.id);
tap(2);adv(.4);if(!W.view.on)W.enter();ok('enter',W.view.on&&state.panel==='organ');adv(.6);
const btn=[13,14,0,15,12],play=async n=>{for(const v of n){B(btn[v],1);adv(.1);B(btn[v],0);adv(.12)}};
B(13,1);adv(1);ok('no repeat',W.view.seq.length===1,W.view.seq);B(13,0);adv(.2);pad.axes[0]=.9;adv(.5);pad.axes[0]=0;adv(.1);ok('stick',W.view.seq.join()==='0,3',W.view.seq.join());
await play(W.songs[0].n);ok('song1',S.organ.heard.lights===1,S.organ.heard);adv(3);ok('lanterns',W.lanterns.n>20,W.lanterns.n);ok('left',!W.view.on&&!state.panel);
for(let r=1;r<=4;r++){W.enter();adv(.5);await play(W.songs[1].n);adv(6);ok('bloom'+r,S.organ.bloom===Math.min(3,r)&&W.flowers.n===Math.min(W.flowers.spots.length,Math.min(3,r)*9),[S.organ.bloom,W.flowers.n])}
W.enter();adv(.5);await play(W.songs[2].n);const c0=S.coin,pk=JSON.stringify({...S.pack,relic:0});while(W.whale.st!=='dock')advance(1/30);ok('view back',!W.view.on&&!document.getElementById('organhud').offsetParent);
const D=W.whale.dock;put(D.land.x,D.land.z);adv(.2);const w=nearestStation();ok('climb',w?.id==='organwhale',w?.id);w.use();adv(1.4);ok('riding',W.whale.st==='ride'&&state.rayRide===W.whale.ride);let hy=-99,tried=0;while(W.whale.st==='ride'){if(!tried&&W.whale.T>40){tried=1;B(0,1);advance(1/30);B(0,0);ok('held far out',state.rayRide===W.whale.ride)}advance(1/30);hy=Math.max(hy,hero.pos.y)}adv(1.4);ok('home',!state.rayRide&&hero.grounded&&hero.pos.distanceTo(D.land)<1.5,Pos());o.top=+hy.toFixed(1);
ok('nothing gained',c0===S.coin&&pk===JSON.stringify({...S.pack,relic:0}),[c0,S.coin,pk,S.pack]);
stations.find(q=>q.id==='organwhale').use();adv(1.3);adv(1);while(W.whale.T<8)advance(1/30);B(0,1);advance(1/30);ok('let go',!state.rayRide&&!hero.grounded);const y0=hero.pos.y;adv(1.5);ok('glides',hero.pos.y>y0-6,[y0,hero.pos.y]);
{let n=0;while(state.rayRide===null&&!hero.grounded&&n++<1500)advance(1/30);B(0,0);adv(6);ok('safe again',hero.grounded&&groundAt(hero.pos.x,hero.pos.z,hero.pos.y+1)>-1e3,Pos());}
while(W.whale.st)advance(1/30);ok('gone',!W.whale.mesh().visible);Save.tick(true);o.save=JSON.stringify(S.organ);o.txt=JSON.stringify(S).length;return o;
