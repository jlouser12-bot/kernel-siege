// nothing but the plants' look may differ: every node, station, collider, canopy, list spot and island height, with a checksum each
setLevel(0,1);tap(0);run(.5);tap(0);run(2);
const h=a=>{let x=2166136261;for(const v of a){const s=String(typeof v==='number'?Math.round(v*1e4)/1e4:v);for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619)}return a.length+':'+(x>>>0).toString(16)};
const o={};o.nodes=h(nodes.flatMap(n=>[n.isle,n.type||n.kind||'',n.x,n.y,n.z]));o.stations=h(stations.flatMap(s=>[s.id||'',s.x,s.y,s.z,s.r||0]));o.colliders=h(colliders.flatMap(c=>[c.x,c.z,c.r,c.y0,c.y1]));o.canopies=h(canopies.flatMap(c=>[c.x,c.y,c.z,c.r]));
for(const k in lists)o['list '+k]=h(lists[k].flatMap(q=>[q.x,q.y,q.z,q.s,q.ry]));o.ground=h(islands.flatMap(i=>[i.x,i.y,i.z,i.local(0,0),i.local(i.R*.4,-i.R*.3),i.local(-i.R*.6,i.R*.2)]));
const low=scene.children.filter(m=>m.isInstancedMesh&&m.boundingSphere&&m.boundingSphere.center.y<75);o.lowShapes=h(low.flatMap(m=>{const g=m.userData.nearGeo||m.geometry;return[g.index?g.index.count:0,m.instanceMatrix.count,...m.instanceMatrix.array.slice(0,16),...(m.instanceColor?m.instanceColor.array.slice(0,9):[])]}));
o.instanced=scene.children.filter(m=>m.isInstancedMesh).length;o.saveKeys=h(Object.keys(S).sort());o.flora=typeof FLORA==='undefined'?'gone':FLORA?JSON.stringify(FLORA.count):'null';return o
