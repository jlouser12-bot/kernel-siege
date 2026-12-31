const errs=[];addEventListener('error',e=>errs.push(e.message));window.NO_WARM=1;tap(0);run(.5);tap(0);run(1);
for(const u of UPGRADES)if(!u.locked&&!/^(g_farlight|n_farline|p_keeper)$/.test(u.id))S.up[u.id]=1;for(const k in ITEMS)S.stock[k]=Math.max(S.stock[k]||0,600);S.coin=250000;computeStats();S.seen.whole=S.seen.summit=1;run(3);
/* yard: 4 racks, 3 pots, belts; kit: all pieces */
const o={up:Object.keys(S.up).length};put(HOME.x+3,HOME.z+4);let ri=0,pi=0,ki=0;
const spots=[];for(let x=-22;x<22;x+=2)for(let z=-22;z<22;z+=2){const d=Math.hypot(x,z);if(d>4&&d<20)spots.push([HOME.x+x,HOME.z+z,d])}spots.sort((a,b)=>a[2]-b[2]);
for(const [x,z] of spots){if(ri>=4&&pi>=3)break;if(groundAt(x,z,99)<-99)continue;put(x,z);hero.yaw=Math.atan2(HOME.x-x,HOME.z-z);run(.03);const a=S.base.racks.length,b=(S.base.pots||[]).length;if(ri<4&&b>=3||ri<=pi){yard.setRack();ri=S.base.racks.length}else{yard.setPot();pi=S.base.pots.length}if(a===S.base.racks.length&&b===S.base.pots.length&&pi<3){yard.setPot();pi=S.base.pots.length}}
const E=id=>yard.ends().find(e=>e.id===id);for(const [a,b] of [['smelter','rack0'],['smelter','rack1'],['smelter','stock'],...S.base.pots.flatMap(p=>[['stock','pot'+p.id],['pot'+p.id,'stock']])]){const A=E(a),B=E(b);if(!A||!B)continue;yard.begin();if(!yard.lay)continue;put(A.x+A.r+.5,A.z);run(.02);yard.pick();put(B.x+B.r+.5,B.z);run(.02);yard.pick();if(yard.lay)yard.cancel()}
const ks=KITS.map(q=>q.k);for(const [x,z] of spots.slice().reverse()){if(kit.live.length>=KIT_MAX)break;if(groundAt(x,z,99)<-99||Math.random()<.5)continue;put(x,z);hero.yaw=0;run(.02);if(kit.place(ks[ki%ks.length]))ki++}
o.r=S.base.racks.length;o.p=S.base.pots.length;o.b=S.base.belts;o.k=kit.live.length;
{const its=['copper','iron','amber','salt','star_iron','stormsilver'].filter(i=>ITEMS[i]);S.garden.length=0;its.forEach((it,i)=>S.garden[i]={i:it,item:it,t:0})}
put(HOME.x+3,HOME.z+4);run(1);Save.tick(true);await new Promise(r=>setTimeout(r,800));o.errs=errs;console.log('SAVE'+localStorage.getItem('highclaim.save'));return o
