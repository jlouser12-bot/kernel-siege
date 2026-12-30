// Skye's own first practice line and the first-hour lines must keep five minutes apart (run with HELD firsthour 1 and 0)
let V=performance.now(),q=[],n=1;performance.now=()=>V;window.setTimeout=(f,ms=0)=>{q.push({id:n,at:V+ms,f});return n++};window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)};const go=s=>{for(let i=0;i<s*30;i++){V+=1000/30;const d=q.filter(x=>x.at<=V);if(d.length){q=q.filter(x=>x.at>V);d.forEach(x=>x.f())}advance(1/30)}};
const log=[],tb=toast,t0=S.playtime;toast=(x,m)=>{log.push([Math.round(S.playtime-t0),String(x).slice(0,60)]);return tb(x,m)};B(0,1);go(.1);B(0,0);go(.5);if(state.panel)UI.close();S.griffin.fedAt=S.playtime+3000;
for(let k=0;k<34;k++){put(4,8);pad.axes[1]=-.7;go(.6);pad.axes[1]=0;go(24);if(k===20){put(6,-1.2);UI.tab=TRACKS.findIndex(t=>t.id==='project');UI.open('catalog');go(3);UI.close();go(6)}}
const L=log.filter(l=>/practising|New for|New under/.test(l[1]));return {on:!!window.firstHour,L,ok:L.every((l,i)=>!i||l[0]-L[i-1][0]>=299)};
