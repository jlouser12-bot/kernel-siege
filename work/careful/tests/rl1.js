window.NO_WARM=1;run(.5);tap(0);run(1);tap(0);run(2);const PART=+HELD_TEST.part,A=[/^(crest)/,/^(belt|reef)/,/^frost[0-9]/,/^frost[nwl]/,/^(main|east|spire)/][PART];
const vis=s=>!(s.hidden&&s.hidden());const isl=s=>{let b='',bd=1e9;for(const k in ISLES){const I=ISLES[k],d=Math.hypot(s.x-I.x,s.z-I.z,(s.y-I.y)*1.2)-I.R;if(d<bd){bd=d;b=k}}return b};
const key=(s,i)=>s.id+'@'+Math.round(s.x)+','+Math.round(s.z);const L=stations.filter(s=>vis(s)&&A.test(isl(s))&&!/gpet|bench|smelter|trade|gnest/.test(s.id));
const at=async s=>{state.falling=false;hero.pos.set(s.x,(s.y||0)+.2,s.z);hero.vel.set(0,0,0);hero.grounded=true;look.copy(hero.pos);run(.4)};const lg=[];
const pr=s=>{try{return String(s.prompt()).replace(/<[^>]*>/g,'')}catch(e){return 'ERR '+e.message}};
const snap=async()=>{const o={};for(const s of L){await at(s);o[key(s)]=vis(s)?pr(s):'(hidden)'}return o};
if(HELD_TEST.again==2){for(const s of L){await at(s);if(!vis(s))continue;const c0=S.coin,p0=JSON.stringify(S.pack)+JSON.stringify(S.stock);try{s.use()}catch(e){lg.push("ERR "+key(s)+" "+e.message)}run(.8);if(state.panel)UI.close();state.zip=null;run(.3);if(S.coin-c0>50)lg.push("COIN "+key(s)+" "+(S.coin-c0));await 0}return {P:{},lg}}if(HELD_TEST.again){return {P:await snap(),n:L.length}}
const b=await snap();for(const s of L){await at(s);if(!vis(s))continue;try{s.use()}catch(e){lg.push('ERR '+key(s)+' '+e.message)}run(1.2);if(state.panel)UI.close();if(state.zip){state.zip=null;}run(.6);await 0}
run(12);const a=await snap();Save.dirty=true;Save.tick&&Save.tick(true);run(1);return {P:a,B:b,lg,S:localStorage.getItem('highclaim.save')||JSON.stringify(S)}
