module.exports=async({p})=>{console.log(await p.evaluate(async()=>{state.freeze=true;stubDraw();window.renderFrame=()=>{};if(!state.play){tap(0);run(2);}const o=[];
 for(const [x,z] of [[3,20],[8,10],[-4,12]]){hero.pos.set(x,groundAt(x,z,8),z);hero.vel.set(0,0,0);hero.grounded=true;run(1);const q=S.playtime;tap(3);run(2);o.push(state.panel+' '+hero.grounded+' '+state.ride+' playtime '+(S.playtime-q).toFixed(1));tap(1);run(.3);}
 // walking while opening
 B(0,0);pad.axes[1]=-1;run(1);const q=S.playtime;tap(3);run(2);o.push('walk '+state.panel+' '+hero.grounded+' '+(S.playtime-q).toFixed(1));pad.axes[1]=0;
 return o.join('\n');}));}
