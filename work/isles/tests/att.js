/* things that sit against an island's side or underside: anything whose box reaches into the old body envelope below the rim */
const bodies=new Set(islands.map(i=>i.group.children[0]));const out=[];const b=new T.Box3(),c=V3();
scene.updateMatrixWorld(true);
scene.traverse(o=>{if(!o.isMesh||bodies.has(o)||!o.geometry||o.isInstancedMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);b.getCenter(c);const sz=b.max.y-b.min.y;
 for(const i of islands){const dx=c.x-i.x,dz=c.z-i.z,d=Math.hypot(dx,dz);if(d>i.R*1.1)continue;const depth=i.y-c.y;if(depth<1.2||depth>i.R*2.5)continue;const k=Math.min(1,depth/(i.R*1.8));const env=i.outline(Math.atan2(dz,dx))*Math.pow(1-k,.72)*1.1;if(d<env+1&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)<i.R){let p=o,n='';while(p&&!n){n=p.name||'';p=p.parent}out.push([islands.indexOf(i),i.R,+depth.toFixed(1),+d.toFixed(1),+env.toFixed(1),+sz.toFixed(1),o.visible?1:0,n||o.geometry.type,Math.round(c.x)+','+Math.round(c.y)+','+Math.round(c.z)].join(' '));break}}});
return out;
