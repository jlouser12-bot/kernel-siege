window.NO_WARM=1;setLevel(0,1);tap(0);run(.5);tap(0);run(5);const o=[],cs=document.createElement('style');cs.textContent='body>*:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}';
const at=projects.at,u=UPGRADES.find(u=>u.id==='g_scope1');S.clock=.36;const stand=(a,d,cy)=>{const x=at.x+Math.sin(at.yaw+a)*d,z=at.z+Math.cos(at.yaw+a)*d;hero.pos.set(x,groundAt(x,z,at.y+8)+.02,z);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=at.yaw+a+Math.PI;state.camYaw=at.yaw+a+(cy||0);state.camPitch=.2;look.copy(hero.pos)};
stand(.5,13);S.coin=30000;run(1);await shot('ob-0');o.push('coin '+S.coin,'iron '+S.stock.iron,'made '+craft(u),'coin '+S.coin,'iron '+S.stock.iron);UI.close&&UI.close();
const r=()=>{const q=S.proj.rise;return q?q.n+':'+q.p.toFixed(3):'none'};const info=()=>{renderFrame();const i=renderer.info.render;return i.calls+'/'+Math.round(i.triangles/1000)+'k'};
for(const [n,s] of [['1',2],['2',7],['3',3],['4',6]]){run(s);o.push(n+' '+r()+' T'+projects.day.T.toFixed(1)+' ferry '+projects.day.ferry+' skye '+projects.day.skye+' '+griffin.mode+' '+info());await shot('ob-'+n)}
stand(.45,9);for(const n of ['5','6','7','8']){run(n==='5'?6:4);o.push(n+' '+r()+' skye '+projects.day.skye+' '+[griffin.pos.x-at.x,griffin.pos.z-at.z].map(v=>v.toFixed(1))+' '+griffin.act+' '+info());await shot('ob-'+n)}
stand(.3,5);run(3);o.push('shoo skye '+projects.day.skye+' '+r());stand(.5,12);
for(const p of [.35,.6,.85]){if(S.proj.rise)S.proj.rise.p=p;run(2);o.push(r()+' '+info());await shot('ob-p'+p*100)}
if(S.proj.rise)S.proj.rise.p=.97;run(5);o.push('end '+r()+' '+info());await shot('ob-9');stand(.1,5);run(2.5);o.push('door '+projects.day.door.toFixed(2)+' '+info());await shot('ob-door');
const st=stations.find(q=>q.id==='scope');o.push(st.prompt());st.use();S.clock=.95;run(1);await shot('ob-up');UI.close();o.push('view '+projects.view.on+' '+state.panel);return o
