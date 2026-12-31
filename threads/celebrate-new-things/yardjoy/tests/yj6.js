const errs=[];addEventListener('error',e=>errs.push(e.message+' '+e.lineno));
tap(0);run(.5);tap(0);run(.6);const o={};for(const k of ['steel','gear','bronze','iron','copper','tin'])give(S.stock,k,900);
const st0=JSON.stringify(yard.belts());const E=id=>yard.ends().find(e=>e.id===id),nan=()=>{let n=0;scene.traverse(q=>{if(q.isMesh&&!q.isInstancedMesh&&q.geometry.attributes.position&&q.material===MAT.prop&&q.parent&&q.geometry.attributes.position.count>800){const a=q.geometry.attributes.position.array;for(let i=0;i<a.length;i+=97)if(!Number.isFinite(a[i]))n++}});return n};
run(1);const spots=[];for(let x=-14;x<16;x+=2)for(let z=2;z<20;z+=2)spots.push([x,z]);let ri=0,pi=0;for(const [x,z] of spots){if(ri>=3&&pi>=3)break;put(x,z);hero.yaw=0;run(.03);const a=S.base.racks.length,b=(S.base.pots||[]).length;if(ri<3){yard.setRack();ri+=S.base.racks.length-a}else{yard.setPot();pi+=S.base.pots.length-b}}
o.racks=ri;o.pots=pi;o.live0=Object.keys(yard.joy.live).length;const pairs=[['smelter','rack0'],['smelter','rack1'],['smelter','rack2'],...S.base.pots.flatMap(p=>[['stock','pot'+p.id],['pot'+p.id,'stock']])];
for(const [a,b] of pairs){yard.begin();if(!yard.lay)continue;const A=E(a),B=E(b);put(A.x+A.r+.5,A.z);run(.02);yard.pick();put(B.x+B.r+.5,B.z);run(.02);yard.pick();if(yard.lay)yard.cancel()}
o.belts=S.base.belts.length;o.live1=Object.keys(yard.joy.live).length;run(.4);o.nan1=nan();
const saved=JSON.stringify(S.base);o.saved=saved.length;
// take one up in the middle of arriving
yard.beginTake();const r=S.base.racks[1];put(r.x+1.2,r.z);run(.1);yard.pick();o.racksAfter=S.base.racks.length;o.beltsAfter=S.base.belts.length;if(yard.lay)yard.cancel();run(.5);o.nan2=nan();
let ms=0,mx=0;for(let i=0;i<400;i++){const t=performance.now();advance(1/60);const d=performance.now()-t;ms+=d;mx=Math.max(mx,d)}o.ms=+(ms/400).toFixed(2);o.max=+mx.toFixed(1);run(8);o.live2=JSON.stringify(yard.joy.live);o.tilt=JSON.stringify(yard.joy.tilt);
// at rest the frame equals a fresh build
const fr=()=>{let g=null;scene.traverse(q=>{if(q.isMesh&&!q.isInstancedMesh&&q.castShadow&&q.material===MAT.prop&&q.parent?.children?.some(c=>c.isInstancedMesh)&&(!g||q.geometry.attributes.position.count>g.attributes.position.count))g=q.geometry});return g.attributes.position.array.slice()};const a=fr();yard.refresh();yard.sync();const b=fr();let df=a.length===b.length?0:-1;for(let i=0;i<a.length&&df>=0;i++)df=Math.max(df,Math.abs(a[i]-b[i]));o.rest=[a.length,b.length,df];
o.mv=Object.entries(yard.movable).map(([k,m])=>k+JSON.stringify(m.now)+m.obj.map(q=>q.o.position.distanceTo(q.p).toFixed(3)));
// offer: goes for good after three walk-aways
o.errs=errs;return o
