const vm=require('vm'),fs=require('fs');vm.runInThisContext(fs.readFileSync('/home/claude/game/data.js','utf8')+';globalThis.D={ITEMS,NODE_TYPES,NODES,RECIPES,UPGRADES};');
const {NODE_TYPES,NODES,RECIPES,UPGRADES}=D;const need={};const add=(k,n)=>{const r=RECIPES.find(r=>r.out===k);if(r)for(const i in r.in)add(i,n*r.in[i]);else need[k]=(need[k]||0)+n;};
const L1=new Set();let reef=false;for(const u of UPGRADES){if(u.locked)continue;for(const k in u.mats||{})add(k,u.mats[k]);}
const sup={};for(const n of NODES){const d=NODE_TYPES[n[0]];const s=sup[d.item]=sup[d.item]||{nodes:0,perCycle:0,regrowMin:d.regrow/60,l1:0};s.nodes++;s.perCycle+=d.drops;if(!n[1].startsWith('reef'))s.l1+=d.drops;}
for(const k in need)console.log(k,'need',need[k],'supply/cycle',sup[k].perCycle,'(layer1',sup[k].l1+')','cycle min',sup[k].regrowMin,'=> cycles',(need[k]/sup[k].perCycle).toFixed(1),'hours of regrow',((need[k]/sup[k].perCycle-1)*sup[k].regrowMin/60).toFixed(1));
// layer-1 only needs
const n1={};const add1=(k,n)=>{const r=RECIPES.find(r=>r.out===k);if(r)for(const i in r.in)add1(i,n*r.in[i]);else n1[k]=(n1[k]||0)+n;};const stop=UPGRADES.findIndex(u=>u.id==='w_hopper');
for(const u of UPGRADES){if(u.locked)continue;const m=u.mats||{};if('iron' in m||'steel' in m||'sunstone' in m)continue;for(const k in m)add1(k,m[k]);}console.log('layer1-only needs',JSON.stringify(n1));
