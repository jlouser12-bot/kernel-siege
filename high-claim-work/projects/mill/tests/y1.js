// the old mill, bought and used the way he would: exact prices, stages, the wheel, all four, snowman, ice, heaps, leaving
setLevel(0,1);tap(0);run(.5);tap(0);run(2);const o={bad:[]},ok=(n,c,x)=>{if(!c)o.bad.push(n+' '+JSON.stringify(x??''))};const M=yearmill,adv=s=>{for(let i=0;i<s*30;i++)advance(1/30)};
const buy=id=>{const u=UPGRADES.find(x=>x.id===id),c=S.coin,m={};for(const k in u.mats)m[k]=have(k);const r=craft(u);return r&&c-S.coin===u.coin&&Object.keys(u.mats).every(k=>m[k]-have(k)===u.mats[k])};
let step='';try{
const G=id=>UPGRADES.find(u=>u.id===id),give=id=>{const u=G(id);S.coin=Math.max(S.coin,u.coin);for(const k in u.mats){const d=u.mats[k]-have(k);if(d>0)S.stock[k]=(S.stock[k]||0)+d}};
delete S.up.g_organ1;delete S.up.g_organ2;delete S.up.g_organ3;delete S.up.g_scope3;computeStats();
S.coin=200000;for(const i of [1,2,3])give('g_mill'+i);S.coin=200000;ok('needs an earlier project',!buy('g_mill1'));for(const i of [1,2,3]){S.up['g_scope'+i]=1;S.up['g_organ'+i]=1}computeStats();
S.coin=100;ok('poor',!buy('g_mill1'));ok('nothing yet',!M.group()&&!S.mill,S.mill);S.coin=96000;
{const [x,z]=M.L(1,1);if(M.at.ok){stations.push({id:'potX',name:'Pot furnace',x,z,y:M.at.y,r:2,prompt:()=>'',use(){}});o.way=missingFor(G('g_mill1')).join();ok('in the way',/Pot furnace/.test(o.way)&&!buy('g_mill1'),o.way);stations.pop()}}
ok('order',!buy('g_mill2'));const p=M.L(0,9);put(p[0],p[1]);
ok('b1',buy('g_mill1'));adv(.2);ok('arr1',M.busy===1,M.busy);adv(6);ok('s1',M.shown===1&&S.mill.shown===1,M.shown);const st=stations.find(q=>q.id==='mill');M.enter();ok('no wheel yet',!M.view.on);
ok('b2',buy('g_mill2'));adv(9);ok('s2',M.shown===2,M.shown);
{const q=M.L(2.9,4.4);put(q[0],q[1]);adv(.3);ok('station',nearestStation()?.id==='mill',nearestStation()?.id);tap(2);adv(.6);ok('X opens',M.view.on&&state.panel==='mill',state.panel)}
B(15,1);adv(.1);B(15,0);adv(1);ok('dpad',M.view.sel===2,M.view.sel);B(15,1);adv(.1);B(15,0);adv(1);ok('bare frame',M.view.sel===3);tap(0);adv(.3);ok('bare refused',M.view.on&&M.view.mode===0&&S.mill.year===1);tap(1);adv(.3);ok('B leaves',!M.view.on&&!state.panel,state.panel);
ok('b3',buy('g_mill3')&&S.coin===0,S.coin);adv(9);ok('s3',M.shown===3,M.shown);
const pick=k=>{M.enter();adv(.5);for(let n=0;M.view.sel!==k&&n<5;n++){pad.axes[0]=.9;adv(.35);pad.axes[0]=0;adv(.25)}ok('sel'+k,M.view.sel===k,M.view.sel);tap(0);adv(.2);ok('go'+k,S.mill.year===k&&M.view.mode===1,[S.mill.year,M.view.mode]);let t=0;while(M.view.on&&t++<500)advance(1/30);ok('back'+k,!M.view.on&&!state.panel);o['t'+k]=+(t/30).toFixed(1)};
const pk=JSON.stringify([S.pack,S.stock]);const c0=S.coin;
pick(3);adv(8);const sp=M.ground.spot;ok('spot',!!sp);put(sp.x+1.4,sp.z+1);adv(.3);ok('man st',nearestStation()?.id==='snowman',nearestStation()?.id);for(let i=0;i<3;i++){tap(2);adv(1)}ok('man',S.mill.man===3,S.mill.man);tap(2);adv(1);
ok('ice',M.ground.frozen());ok('prints',(()=>{put(main.x+6,main.z+9);for(let i=0;i<60;i++){hero.vel.x=3;hero.vel.z=0;advance(1/30)}return M.ground.prints>0})(),M.ground.prints);
pick(0);adv(4);ok('no ice',!M.ground.frozen());ok('heaps0',M.ground.heaps.length>4,M.ground.heaps.length);ok('man hidden',!stations.some(q=>q.id==='snowman'&&!q.hidden()));
pick(2);adv(4);const h=M.ground.heaps[0];put(h.x+3,h.z);for(let i=0;i<40;i++){hero.vel.x=-5;advance(1/30)}ok('kick',h.k>.2||h.rest>0,[h.k,h.rest]);
pick(1);adv(8);ok('summer clean',YEAR.u.uYrM.value.z===0,YEAR.u.uYrM.value.toArray());
ok('no gifts',S.coin===c0,[S.coin-c0]);
/* the walkway holds him, and an open wheel closes if he is thrown out of it */ {const q=M.L(0,3.3);hero.pos.set(q[0],M.at.y+5,q[1]);hero.vel.set(0,0,0);adv(1.5);o.walk=+(hero.pos.y-M.at.y).toFixed(2);ok('walkway',Math.abs(o.walk-2.85)<.2,o.walk)}
pick(3);adv(2);const s=JSON.parse(JSON.stringify(S.mill));o.save=s;}catch(e){o.err=e.stack.split('\n').slice(0,3).join('|')}return o;
