const errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)+' '+(e.lineno||''))); tap(0); run(.5); tap(0); run(3); document.getElementById('title').style.display='none'; setLevel(0,1);
for (const u of UPGRADES) if (!u.locked && !/^g_anchor|^(a_|f_|c_|p_)/.test(u.id)) S.up[u.id]=1; S.seen.whole=1; computeStats(); run(.5); const o={},q=quiet1; window.toasts=[]; { const t0=toast; toast=(a,b)=>{toasts.push(a.slice(0,90));t0(a,b);}; }
const place=(lx,lz)=>{hero.pos.set(q.x+lx,q.y+q.local(lx,lz),q.z+lz);hero.vel.set(0,0,0);hero.grounded=true;look.copy(hero.pos);};
const cam=(lx,lz,yaw,p,d)=>{place(lx,lz);state.camYaw=yaw;state.camPitch=p;state.dist=d;run(1);};
const snap=async n=>{for(let i=0;i<6;i++){run(1/60);renderFrame();}await shot(n);}; const QS=typeof quietSky!=='undefined'?quietSky:null, st=id=>stations.find(s=>s.id===id);
const buy=k=>{S.up['g_anchor'+k]=1;computeStats();run(.2);}; const hud=v=>{for(const id of ['hud','toast','qtoasts','guide','goal']){const e=document.getElementById(id);if(e)e.style.visibility=v?'':'hidden';}};
