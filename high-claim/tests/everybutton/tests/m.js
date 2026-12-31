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
 const home=()=>{clean();if(launchers.aim)launchers.cancel();if(yard.lay)yard.cancel();if(state.skiff)skiff.leave();for(let k=0;k<4&&state.panel;k++){UI.close();run(.1);}if(griffin.dismount)griffin.dismount();state.zip=null;};
 const D={
  foot(){hero.pos.set(3,0,20);hero.pos.y=groundAt(3,20,8);hero.vel.set(0,0,0);},
  bench(){const s=stations.find(s=>s.id==='bench');hero.pos.set(s.x+1.6,0,s.z+1.6);hero.pos.y=groundAt(hero.pos.x,hero.pos.z,8);hero.vel.set(0,0,0);},
  benchMove(){D.bench();yard.beginMove();run(.2);},
  belt(){D.foot();hero.pos.set(4,0,14);hero.pos.y=groundAt(4,14,8);yard.begin();run(.2);},
  drum(){D.foot();launchers.begin&&launchers.begin();run(.2);},
  glide(){hero.pos.set(3,60,60);hero.vel.set(0,-2,0);hero.grounded=false;B(0,1);run(1);log.push('g'+hero.glide.toFixed(1));},
  pause(){D.foot();UI.open('pause');run(.1);},pack(){D.foot();UI.open('pack');run(.1);},catalog(){D.bench();UI.open('catalog');run(.1);},smelter(){D.foot();UI.open('smelter');run(.1);},trade(){D.foot();UI.open('trade');run(.1);},map(){D.foot();UI.open('map');run(.1);},controls(){D.foot();UI.open('controls');run(.1);},more(){D.foot();UI.open('more');run(.1);},griffinp(){D.foot();UI.open('griffin');run(.1);},
 };
 const only=window.ONLY?window.ONLY.split(','):Object.keys(D);
 for(const st of only){res[st]={};for(let i=-1;i<16;i++){if(i===8||i===9)continue;try{home();run(.2);D[st]();}catch(e){res[st].ERR=e.message;break;}
  const pre=log.filter(x=>x.startsWith('g')).join();log.length=0;const p0=hero.pos.clone(),d0=state.dist,pa=state.panel,sel=UI.sel,tab=UI.tab,ch=UI.last;
  if(i>=0)B(i,1);let top=hero.pos.y,mn=0;run(.25,()=>{top=Math.max(top,hero.pos.y);if(typeof mining!=='undefined'&&mining.t)mn=1;});if(i>=0&&!(st==='glide'&&i===0))B(i,0);run(.35,()=>{top=Math.max(top,hero.pos.y);});
  const o=[...new Set(log)];if(state.panel!==pa)o.push('panel '+pa+'>'+state.panel);if(top-p0.y>.15)o.push('up '+(top-p0.y).toFixed(1));if(state.dist!==d0)o.push('cam');if(UI.sel!==sel)o.push('sel '+sel+'>'+UI.sel);if(UI.tab!==tab)o.push('tab');if(state.ride)o.push('riding');if(yard.lay)o.push('laying');if(launchers.aim)o.push('aiming');
  res[st][i<0?'none':NB[i]]=o.join(' | ');}}
 home();return res;});
 for(const s in out){console.log('## '+s);for(const b in out[s])console.log('  '+b.padEnd(5),out[s][b]);}};
