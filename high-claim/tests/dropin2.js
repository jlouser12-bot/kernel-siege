module.exports=async({p})=>{console.log(await p.evaluate(()=>{state.freeze=true;tap(0);run(1);const out=[];
const stand=k=>{const I=ISLES[k];state.zip=null;hero.pos.set(I.x+1,groundAt(I.x+1,I.z,I.y+8),I.z);hero.vel.set(0,0,0);hero.grounded=true;hero.glide=0;run(.3);safe.copy(hero.pos);};
const wings=()=>{for(let q=0;q<4;q++){B(0,0);run(.05);B(0,1);run(.1);}};
const keep=()=>{hero.pos.x=4;hero.pos.z=14;};
for(const k of ['frostw2','frostw3','frostn4','crest3'])for(const mode of ['flew','fell','brief','skye']){stand(k);
 hero.grounded=false;hero.vel.set(0,0,0);hero.pos.set(4,main.y+(mode==='fell'?150:95),14);look.copy(hero.pos);
 if(mode==='flew'){wings();for(let i=0;i<100;i++){run(.05);keep();}B(0,0);}
 if(mode==='brief'){wings();for(let i=0;i<30;i++){run(.05);keep();}B(0,0);}
 if(mode==='skye'){state.ride=true;run(1/60);state.ride=false;hero.pos.set(4,main.y+95,14);hero.vel.set(0,0,0);hero.grounded=false;}
 const h=hero.pos.y;let c=0;for(let i=0;i<160;i++){run(.05);if(state.falling){c=Math.round(hero.pos.y);break;}keep();if(hero.grounded)break;}
 B(0,0);run(2);out.push([k,mode,'from',h.toFixed(0),c?'caught at '+c:'lands','ends',hero.pos.toArray().map(v=>Math.round(v))].join(' '));}
return out.join('\n');}));};
