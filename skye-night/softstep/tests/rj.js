const errs=[],out=[];addEventListener('error',e=>errs.push(String(e.message).slice(0,160)));start();run(4);if(state.panel)UI.close();if(window.ALLUP){for(const u of UPGRADES)if(!u.locked)S.up[u.id]=1;computeStats();run(1);if(state.panel)UI.close()}
const L=stations.filter(s=>!window.ONLYZ||/^(zip|ice|chute|ray|cock|drum)/.test(s.id)),a=+PART,b=+OF;let n=0,rp=null,v=0;
const flag=()=>['zip','launch','rayRide','frostMove','skiff','grapple','ride','falling','panel'].filter(s=>state[s]).join('+');
const cp_=V3(),CH=()=>{hero.torso.updateWorldMatrix(true,false);return cp_.setFromMatrixPosition(hero.torso.matrixWorld)};const T0=performance.now();for(let i=a;i<L.length&&performance.now()-T0<80000;i+=b){const s=L[i];let hid=0;try{hid=s.hidden&&s.hidden()}catch(e){hid=1}if(hid)continue;const X=s.x,Z=s.z,Y=s.y;if(!isFinite(X+Z+Y))continue;state.zip=state.launch=state.rayRide=state.frostMove=null;state.skiff=false;state.falling=false;if(state.panel)UI.close();const y=groundAt(X+1,Z+.4,Y+2.2);hero.pos.set(X+1,y>-1e3?y:Y,Z+.4);hero.vel.set(0,0,0);hero.grounded=true;hero.glide=0;look.copy(hero.pos);run(.5);if(state.panel){UI.close();run(.1)}
rp=CH().clone();v=0;let f0=flag(),hit=[];try{s.use()}catch(e){out.push(s.id+' ERR '+e.message.slice(0,80));continue}n++;
const w=(k)=>{const q=CH(),d=q.distanceTo(rp);if(d>.55&&d>v*2+.2)hit.push(d.toFixed(1)+'m f'+k+' '+(f0||'-')+'>'+(flag()||'-')+' fade '+state.fade.toFixed(1));v=d;rp.copy(q);f0=flag()};
for(let k=0;k<150;k++){advance(1/60);w(k)}if(state.zip){state.zip.t=state.zip.dir>0?.97:.03;advance(1/60);rp.copy(CH());v=.3;for(let k=0;k<120;k++){advance(1/60);w('end'+k)}}
if(hit.length)out.push(s.id+' '+String(s.name||'').slice(0,24)+': '+hit.slice(0,4).join(' | '))}
return {errs,n,of:L.length,out};
