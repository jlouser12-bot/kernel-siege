module.exports=async({p})=>{console.log(await p.evaluate(async()=>{state.freeze=true;stubDraw();window.renderFrame=()=>{};if(!state.play){tap(0);run(2);}const o=[];
 const h=()=>[hero.pos.x,hero.pos.y,hero.pos.z].map(v=>+v.toFixed(1)).join(',');
 const glide=()=>{B(0,0);hero.pos.set(3,60,60);hero.vel.set(0,-2,0);hero.grounded=false;run(.1);B(0,1);run(1.5);};
 for(const k of ['pack','pause']){glide();const a=h();B(0,0);tap(k==='pack'?3:11);run(3);o.push('glide '+k+' '+a+' > '+h()+' panel '+state.panel);tap(1);run(.2);o.push('  after '+state.panel+' '+h()+' falling '+!!state.falling);}
 Object.assign(S.griffin,{stage:3,first:1,stay:0});hero.pos.set(3,groundAt(3,20,8),20);hero.vel.set(0,0,0);hero.grounded=true;run(1);for(let k=0;k<12&&!state.ride;k++){tap(14);run(1.5);}run(1);
 for(const k of ['pack','pause']){B(7,1);run(.6);B(7,0);run(.8);B(7,1);run(.3);B(7,0);const a=h();tap(k==='pack'?3:11);run(3);o.push('skye '+state.ride+' '+k+' '+a+' > '+h());tap(1);run(.3);}
 tap(2);run(3);hero.pos.set(3,groundAt(3,20,8),20);hero.vel.set(0,0,0);hero.grounded=true;run(1);const t=state.t,q=S.playtime;tap(3);run(2);o.push('ground pack, playtime moves '+(S.playtime-q).toFixed(1));
 return o.join('\n');}));}
