module.exports=async({p})=>{console.log(await p.evaluate(()=>{state.freeze=true;stubDraw();window.renderFrame=()=>{};if(!state.play){tap(0);run(2);}const o=[];
const says=[];const ts=toast;toast=(t,...a)=>{says.push(t);return ts(t,...a);};
const ids='g_hoist_drum n_lowline p_loupe t_pick8 p_pack8 w_drill4 f_sky a_flap1 a_veil p_safety g_hoist_boiler g_hoist_lamp t_thumper2'.split(' ');
for(const id of ids){const u=UPGRADES.find(q=>q.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;const a={...ST};says.length=0;let r;try{r=craft(u);}catch(e){r='ERR '+e.message}
const d=[];for(const k in ST)if(JSON.stringify(ST[k])!==JSON.stringify(a[k]))d.push(k+' '+JSON.stringify(a[k])+'>'+JSON.stringify(ST[k]));run(1);
o.push(id+' | '+r+' own '+!!S.up[id]+' | '+d.join(', ')+' | '+says.join(' // '));}
o.push('equip '+S.equip+' slots '+S.slots);
UI.open('bench');for(let t=0;t<9;t++){run(.1);o.push('TAB '+t+' '+document.getElementById('panel').innerText.replace(/\s+/g,' ').slice(0,300));tap(5);}
return o.join('\n');}));}
