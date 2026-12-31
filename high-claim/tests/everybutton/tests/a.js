// A closes things without a hop; a fresh A still jumps; reminder list; barge while riding
module.exports=async({p})=>{console.log(await p.evaluate(async()=>{state.freeze=true;stubDraw();window.renderFrame=()=>{};if(!state.play){tap(0);run(2);}const o=[];
 const put=()=>{hero.pos.set(3,groundAt(3,20,8),20);hero.vel.set(0,0,0);hero.grounded=true;run(.3);};
 const rise=(i,s)=>{const y=hero.pos.y;let t=y;B(i,1);run(s,()=>t=Math.max(t,hero.pos.y));B(i,0);run(.8,()=>t=Math.max(t,hero.pos.y));return +(t-y).toFixed(2);};
 put();UI.open('pause');run(.2);o.push('pause A rise '+rise(0,.4)+' panel '+state.panel);
 put();o.push('then a fresh A '+rise(0,.2));
 put();UI.open('pack');run(.2);UI.sel=0;const l=UI.rows[0]&&UI.rows[0].html;o.push('pack A '+rise(0,.4)+' '+state.panel+' '+String(l).slice(0,40));
 while(state.panel){UI.close();run(.1);}
 put();const st=stations.find(s=>s.id==='maren'||s.id==='note0');
 Object.assign(S.griffin,{stage:3,first:1,stay:0});run(.5);for(let k=0;k<12&&!state.ride;k++){tap(14);run(1.5);}run(1);o.push('ride '+state.ride);
 const says=[];const ts=toast;toast=(t,...a)=>{says.push(t);return ts(t,...a);};tap(15);run(.3);o.push('barge riding: '+JSON.stringify(says)+' mode '+JSON.stringify(S.barge&&S.barge.mode));toast=ts;
 run(2);UI.open('pause');run(.3);o.push('riding, pause A rise '+rise(0,.4)+' air '+!!hero.grounded+' ride '+state.ride);
 o.push('riding, fresh A rise '+rise(0,.3));
 UI.open('pause');UI.open('controls');o.push(document.getElementById('panel').innerText.slice(0,1500));
 UI.close();state.panel='letter0';UI.rows=[];UI.sel=0;tap(12);o.push('sel '+UI.sel);state.panel=null;
 return o.join('\n');}));}
