window.NO_WARM=1;tap(0);run(.5);tap(0);run(1);const o=[];const body=(i,x,y,z)=>{const r=Math.hypot(x-i.x,z-i.z);const k=clamp(Math.pow(clamp((i.y-.6-y)/(i.depth*.85+1.5)),.87));return i.outline(Math.atan2(z-i.z,x-i.x))*Math.pow(1-k,.72)*.98+.35-r};
for(const v of vents)for(const i of islands)for(let y=v.y0;y<v.y1;y+=1){if(y>i.y+1||y<i.y-i.R*.9)continue;const b=body(i,v.x,y,v.z);if(b>-v.r*.3&&groundAt(v.x,v.z,y+.6)<-1000){o.push('vent '+[v.x,y,v.z].map(q=>q.toFixed(0))+' r'+v.r+' in '+Object.keys(ISLES).find(k=>ISLES[k]===i)+' by '+b.toFixed(1));break}}
for(const s of stations){if(s.y===undefined)continue;for(const i of islands){if(s.y>i.y+1||s.y<i.y-i.R*.9)continue;const b=body(i,s.x,s.y,s.z);if(b>0&&groundAt(s.x,s.z,s.y+1)<-1000)o.push('station '+s.id+' '+b.toFixed(1))}}
let st=0;try{for(const q of (STREAMS.list||[])){st++}}catch(e){}
return {o,n:vents.length,isl:islands.filter(i=>!i.depth).length,st,stk:typeof streams!=='undefined'?Object.keys(streams).join():''}
