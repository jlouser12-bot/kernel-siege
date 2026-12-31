module.exports=async({p})=>{console.log(await p.evaluate(()=>{state.freeze=true;stubDraw();window.renderFrame=()=>{};if(!state.play){tap(0);run(2);}const o=[];
const says=[];const ts=toast;toast=(t,...a)=>{says.push(t);return ts(t,...a);};
const get=id=>{const u=UPGRADES.find(q=>q.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;return craft(u);};
const J=JSON.stringify,F=x=>+x.toFixed(2),step=(n,f)=>{try{f();}catch(e){o.push(n+' ERR '+e.message+' '+(e.stack||'').split('\n')[1]);}};
const stand=(i,lx=0,lz=0)=>{const I=ISLES[i];hero.pos.set(I.x+lx,I.y+I.local(lx,lz)+.1,I.z+lz);hero.vel.set(0,0,0);hero.glide=0;hero.grounded=true;run(.5);};
const wide=(I)=>{for(let r=0;r<I.R*.7;r+=1.5)for(let a=0;a<6.2;a+=.5){const x=Math.cos(a)*r,z=Math.sin(a)*r;if(I.local(x,z)>-50&&!colliders.some(c=>Math.hypot(c.x-I.x-x,c.z-I.z-z)<(c.r||1)+1.5))return[x,z];}return[0,0];};
o.push('isles '+Object.keys(ISLES).filter(k=>/^(main|frost|crest)/.test(k)).join(' '));
S.pack={};
// drill, 10 minutes of its own clock
const drill=()=>{const a={...S.stock};S.drill={n:{},t:0};stand('main',3,20);run(300);const d={};for(const k in S.stock)if(S.stock[k]>(a[k]||0)&&/ore|prism|sunst|stone/.test(k))d[k]=S.stock[k]-(a[k]||0);return J(d)+' held '+J(S.drill.n);};
step('drill',()=>{o.push('drill before, 5 min: '+drill());get('w_drill4');o.push('drill after, 5 min: '+drill());});
// jump
const jump=()=>{stand('main',3,20);const y=hero.pos.y;let t=y;B(0,1);run(.4,()=>t=Math.max(t,hero.pos.y));B(0,0);run(1.2,()=>t=Math.max(t,hero.pos.y));return F(t-y);};
// blows to break: a frost-tier rock and a stone
const blows=t=>{const n=nodes.find(q=>q.alive&&q.type===t&&!q.geode);if(!n)return '-';n.hp=n.d.hp;return Math.ceil(n.d.hp/ST.pickPower)+' blows of '+F(ST.swing)+' s';};
const rocks=()=>[...new Set(nodes.map(n=>n.type))].filter(t=>{const d=NODE_TYPES[t];return d&&d.tier>=6&&d.tier<=8;}).map(t=>t+' t'+NODE_TYPES[t].tier+' '+blows(t)).join('; ');
step('pick',()=>{o.push('pick before: '+rocks());get('t_pick8');o.push('pick after: '+rocks());});
step('pack',()=>{const fill=()=>{S.pack={stone:0};let n=0;while(packRoom()>0&&n<999){give(S.pack,'stone');n++;}return n;};const a=fill();get('p_pack8');const b=fill();o.push('pack holds '+a+' then '+b+' says: '+UPGRADES.find(u=>u.id==='p_pack8').desc);S.pack={};
 stand('main',3,20);run(.2);S.pack={aurora:3};run(.1);const c0=J(S.pack);for(let i=0;i<50;i++){give(S.pack,'stone');run(.05);}o.push('reel: '+c0+' then '+J(S.pack));S.pack={};});
step('coat',()=>{const a=jump();const g=FROSTCFG.grip+FROSTCFG.gripWarm*Math.min(4,ST.warm);const cw=()=>{stand('frost2',...wide(ISLES.frost2));cold.w=1;run(30);return F(cold.w)+' on '+cold.on;};const w0=cw();get('f_sky');o.push('coat: jump '+a+' then '+jump()+'; grip s '+F(g)+' then '+F(FROSTCFG.grip+FROSTCFG.gripWarm*Math.min(4,ST.warm))+'; warmth after 30 s '+w0+' then '+cw());
 o.push('members '+J([S.up.f_sun,S.up.f_pearl]));
 const I=ISLES.main,[x,z]=wide(I);stand('main',x,z);S.pack={};for(let i=0;i<6;i++)spawnChunk('stone',hero.pos.x+5.5*Math.cos(i),hero.pos.y+1,hero.pos.z+5.5*Math.sin(i),null);run(2);const mg=ST.magnet;const n0=J(S.pack);hero.pos.y+=12;hero.grounded=false;run(3);o.push('stomp: '+n0+' then '+J(S.pack)+' magnet '+mg);});
step('flap',()=>{const fl=()=>{const I=ISLES.main;hero.pos.set(I.x+I.R+60,I.y+60,I.z+90);hero.vel.set(0,0,0);hero.grounded=false;hero.glide=0;B(0,1);run(.05);B(0,0);run(.2);B(0,1);run(1.5);const h0=hero.pos.y,g=hero.glide;const pts=[];for(let k=0;k<3;k++){const y=hero.pos.y;let t=y;B(7,1);run(.12,()=>t=Math.max(t,hero.pos.y));B(7,0);run(1.1,()=>t=Math.max(t,hero.pos.y));pts.push(F(t-y));}const r=hero.pos.y-h0;B(0,0);return 'glide '+F(g)+' lifts '+pts+' net '+F(r);};o.push('flap before: '+fl());get('a_flap1');stand('main',3,20);o.push('flap after: '+fl());});
step('veil',()=>{const gl=()=>{const I=ISLES.main;hero.pos.set(I.x+I.R+60,I.y+60,I.z+90);hero.vel.set(0,0,0);hero.grounded=false;hero.glide=0;B(0,1);run(.05);B(0,0);run(.2);B(0,1);pad.axes[1]=-1;run(3);const y=hero.pos.y,a=hero.pos.clone();run(4);const d=y-hero.pos.y,h=Math.hypot(hero.pos.x-a.x,hero.pos.z-a.z);pad.axes[1]=0;B(0,0);return F(d)+' m lost, '+F(h)+' m along';};o.push('glide 4 s before: '+gl());const m=ST.magnet;get('a_veil');stand('main',3,20);o.push('glide 4 s after: '+gl()+' magnet '+m+' '+ST.magnet);});
step('safe',()=>{const fall=()=>{says.length=0;stand('main',3,20);run(1);S.pack={stone:9};const at=hero.pos.clone();const I=ISLES.main;hero.pos.set(I.x+I.R*1.6,I.y-5,I.z);hero.vel.set(0,-5,0);hero.grounded=false;run(9);return 'moved '+F(hero.pos.distanceTo(at))+' pack '+J(S.pack)+' said '+says.slice(0,2);};o.push('fall before: '+fall());get('p_safety');o.push('fall after: '+fall());o.push('fall again at once: '+fall());});
return o.join('\n');}));}
