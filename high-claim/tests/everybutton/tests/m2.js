// button by state matrix
module.exports=async({p})=>{const out=await p.evaluate(async()=>{
 state.freeze=true; stubDraw&&stubDraw(); window.renderFrame=()=>{};
 const log=[];const L=s=>log.push(s);
 const w=(o,k,n)=>{const f=o[k];o[k]=function(...a){L(n+(typeof a[0]==='string'?':'+a[0]:''));return f.apply(this,a);};};
 w(UI,'open','open');w(UI,'close','close');w(skiff,'call','barge');w(skiff,'leave','leaveSkiff');
 const bl=blast;blast=function(){L('charge');return bl();};const us=useStation;useStation=function(){const s=nearestStation();L('use:'+(state.panel||launchers.aim&&'aim'||typeof yard!=='undefined'&&yard.lay&&'yard'||s&&s.id));return us();};
 const ts=toast;toast=function(t,...a){L('say:'+String(t).slice(0,60));return ts(t,...a);};
 w(launchers,'confirm','drumConfirm');w(launchers,'cancel','drumCancel');w(yard,'cancel','yardCancel');
 const NB=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','Up','Down','Left','Right'];
 if(!state.play){tap(0);run(2);}const save0=JSON.stringify(S);const res={};
 const clean=()=>{for(let i=0;i<17;i++)B(i,0);pad.axes=[0,0,0,0];};
 const home=()=>{clean();if(launchers.aim)launchers.cancel();if(yard.lay)yard.cancel();if(state.skiff)skiff.leave();for(let k=0;k<4&&state.panel;k++){UI.close();run(.1);}if(state.ride){tap(2);run(1);tap(14);run(1);}for(const k of ['still','reward'])if(state.panel===k)state.panel=null;state.zip=null;state.frostMove=null;state.rayRide=null;state.launch=null;};
 const own=()=>{if(window.OWN)return;window.OWN=1;for(const u of UPGRADES)if(u.fx&&(u.fx.scope||u.fx.organ||u.fx.mill))S.up[u.id]=1;computeStats();if(S.mill)S.mill.shown=3;run(30);};
 const goSt=id=>{const s=stations.find(s=>s.id===id);if(!s)throw Error('no station '+id);hero.pos.set(s.x+.5,s.y,s.z+.5);const g=groundAt(hero.pos.x,hero.pos.z,s.y+2);if(g>-1e3)hero.pos.y=g;hero.vel.set(0,0,0);hero.grounded=true;run(.1);return s;};
 const D={
  zip(){const s=stations.find(s=>/^zip/.test(s.id)&&!(s.hidden&&s.hidden()));hero.pos.set(s.x,s.y+.2,s.z);s.use();run(1);L('ZIP'+!!state.zip);log.length=0;},
  ride(){if(!window.R0){Object.assign(S.griffin,{stage:3,first:1,stay:0});window.R0=1;}hero.pos.set(3,groundAt(3,20,8),20);hero.vel.set(0,0,0);hero.grounded=true;run(.5);for(let k=0;k<12&&!state.ride;k++){tap(14);run(1.5);}run(1);},
  rideair(){D.ride();B(7,1);run(1.2);B(7,0);run(1);},
  organ(){own();goSt('organ').use();run(1.2);},mill(){own();goSt('mill').use();run(1.2);},scope(){own();goSt('scope').use();run(1.2);},
  fall(){hero.pos.set(3,-31,160);hero.vel.set(0,-20,0);hero.grounded=false;run(.05);},
  launch(){hero.pos.set(3,groundAt(3,20,8),20);launchers.fly;state.launch=null;const d={x:3,y:hero.pos.y,z:20,yaw:0,tilt:45};S.drums=S.drums||[];launchers.start&&launchers.start(d);run(.6);},
  climb(){goSt('ice_w1').use();run(1);},chute(){goSt('chute_0_1').use();run(1.5);},cart(){const s=stations.find(s=>s.id==='cart');hero.pos.set(s.x,s.y,s.z);s.use();run(1);},ray(){goSt('ray0').use();run(1);},orr(){goSt('orrery').use();run(1);},fly(){hero.pos.set(3,groundAt(3,20,8),20);state.launch={d:{x:3,y:hero.pos.y,z:20,yaw:0,tilt:60},wind:.2,h:null,t:0,flip:0,n:0};run(.8);},
  slidep(){hero.pos.set(3,groundAt(3,20,8),20);state.panel='still';UI.rows=[];run(1);},
 };
 const only=window.ONLY?window.ONLY.split(','):Object.keys(D);
 for(const st of only){res[st]={};for(let i=-1;i<16;i++){if(i===8||i===9)continue;try{home();run(.2);D[st]();await new Promise(r=>setTimeout(r,20));if(st==='ride'||st==='rideair')if(!state.ride)L('NOTMOUNTED');}catch(e){res[st].ERR=e.message;break;}
  const pre=log.filter(x=>x.startsWith('g')).join();const bad=log.includes('NOTMOUNTED');log.length=0;if(bad)L('NOTMOUNTED');const p0=hero.pos.clone(),d0=state.dist,pa=state.panel,sel=UI.sel,tab=UI.tab,ch=UI.last;
  if(i>=0)B(i,1);let top=hero.pos.y,mn=0;run(.25,()=>{top=Math.max(top,hero.pos.y);if(typeof mining!=='undefined'&&mining.t)mn=1;});if(i>=0&&!(st==='glide'&&i===0))B(i,0);run(.35,()=>{top=Math.max(top,hero.pos.y);});
  if(state.panel&&(i===6||i===7)){B(i,1);await new Promise(r=>setTimeout(r,250));B(i,0);}const o=[...new Set(log)];if(state.panel!==pa)o.push('panel '+pa+'>'+state.panel);if(top-p0.y>.15)o.push('up '+(top-p0.y).toFixed(1));if(state.dist!==d0)o.push('cam');if(UI.sel!==sel)o.push('sel '+sel+'>'+UI.sel);if(UI.tab!==tab)o.push('tab');if(state.ride)o.push('riding');if(state.zip)o.push('onzip');if(state.frostMove)o.push('F:'+state.frostMove.kind);if(state.rayRide)o.push('onray');if(state.launch)o.push('flying');if(yard.lay)o.push('laying');if(launchers.aim)o.push('aiming');
  res[st][i<0?'none':NB[i]]=o.join(' | ');}}
 home();return res;});
 for(const s in out){console.log('## '+s);for(const b in out[s])console.log('  '+b.padEnd(5),out[s][b]);}};
