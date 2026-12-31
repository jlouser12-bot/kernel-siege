// one save: what it holds before and after loading, a minute of play, every menu, saving and loading again
const errs=[];addEventListener('error',e=>errs.push(String(e.message).slice(0,160)));{const w=console.warn;console.warn=(...a)=>errs.push('warn '+a.map(String).join(' ').slice(0,160))}
{const gl=renderer.getContext();gl.drawElements=gl.drawArrays=gl.drawElementsInstanced=gl.drawArraysInstanced=()=>{}}
const F=JSON.parse(SAVE_TEXT)||JSON.parse(JSON.stringify(S)),sum=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0),out={title:$('titleSub').textContent.slice(0,80)};
const cmp=(A,B)=>({upLost:Object.keys(A.up).filter(k=>!B.up[k]),coin:B.coin-A.coin,stock:sum(B.stock)-sum(A.stock),pack:sum(B.pack)-sum(A.pack),seenLost:Object.keys(A.seen).filter(k=>!(k in B.seen)).length,keysLost:Object.keys(A).filter(k=>!(k in B))});
out.load=cmp(F,S);const p0=[...(F.pos||[0,0,0])];out.moved=F.pos?+Math.hypot(hero.pos.x-p0[0],hero.pos.y-p0[1],hero.pos.z-p0[2]).toFixed(1):'new';
tap(0);run(1);if(state.panel)tap(0);run(30);state.camYaw+=1;pad.axes[1]=-.6;run(1);pad.axes[1]=0;run(30);out.minute=cmp(F,S);out.menus=[];
for(const k of ['catalog','pack','trade','smelter','pause','map','griffin','more','controls','orders','bench']){try{UI.open(k);run(.3);const n=(UI.rows||[]).length,t=$('panel').innerText.length;if(t>5)out.menus.push(k+':'+n);for(let i=0;i<8;i++){tap(5)}UI.close();run(.2)}catch(e){errs.push(k+' '+e.message)}}
if(state.panel)UI.close();const was=JSON.parse(JSON.stringify(S));Save.writeLocal();const t=localStorage.getItem('highclaim.save');out.size=t.length;startGame(upgradeSave(JSON.parse(t)));run(3);out.again=cmp(was,S);out.errs=[...new Set(errs)].slice(0,6);out.standing=hero.grounded;return out
