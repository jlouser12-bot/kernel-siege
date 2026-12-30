setLevel(0,1);tap(0);run(.5);tap(0);run(3);const o={};
const fr=(n)=>{const ts=[];for(let i=0;i<n;i++){const a=performance.now();run(1/60);renderFrame();ts.push(performance.now()-a)}return ts};
const sum=ts=>{const s=ts.slice().sort((a,b)=>b-a);return {worst:s.slice(0,6).map(v=>Math.round(v)),med:Math.round(s[s.length>>1]),n:ts.length}};
o.home=sum(fr(120));
for(const k of (window.ARR||'crest1,frost1').split(',')){const i=ISLES[k];hero.pos.set(i.x,i.y+3,i.z);hero.vel.set(0,0,0);look.copy(hero.pos);o[k]=sum(fr(400));}
o.dress=typeof DRESS!=='undefined'?DRESS.stats():'off';return o;
