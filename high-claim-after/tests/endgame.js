tap(0); run(.5); tap(0); run(2); document.getElementById('title').style.display='none'; UI.close();
for (const u of UPGRADES) if (!u.locked) S.up[u.id]=1; S.seen.whole=S.seen.summit=1; computeStats(); run(.2);
const rich=()=>{ for(const q of town.SITES) for(const k in q.mats) S.stock[k]=(S.stock[k]||0)+q.mats[k]; S.coin+=60000; };
const quick=n=>{ S.town={st:n,at:Math.min(n,7),paid:{},coin:0,on:[8.6,1.6]}; if(n>7) S.up.g_city=1; town.load(); run(.3); };
const stand=(x,z,yaw)=>{ const v=town.toW(x,town.ht(x,z),z); hero.pos.copy(v); hero.vel.set(0,0,0); hero.grounded=true; look.copy(hero.pos); if(yaw!==undefined) hero.yaw=yaw; };
const cam=(yaw,pitch,dist)=>{ state.camYaw=yaw; state.camPitch=pitch; state.dist=dist; look.copy(hero.pos); };
const from=(px,py,pz,ax,ay,az)=>{ const a=town.toW(px,py,pz),b=town.toW(ax,ay,az); window.__c=[a,b]; const mc=moveCamera; };
const snap=async(n,p,a)=>{ const A=town.toW(...p),B2=town.toW(...a); camera.position.copy(A); camera.lookAt(B2); camera.updateMatrixWorld(); renderFrame(); await shotRaw(n); };
