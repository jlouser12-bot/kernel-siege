setLevel(0,1);tap(0);run(.5);tap(0);run(3);tap(0);run(2);
const out=[];if(hero.root)hero.root.visible=false;
const V=[['a',[150+40,240,-327+50],[150,226,-327]],['b',[150-70,236,-327+40],[150,226,-327]],['c',[150+10,215,-327+120],[150,226,-327]],['d',[150,250,-327-60],[150,226,-327]]];
for(const [n,p,t] of V){hero.pos.set(p[0],p[1],p[2]);hero.vel.set(0,0,0);run(.05);hero.pos.set(p[0]-(t[0]-p[0])*.08,p[1]-4,p[2]-(t[2]-p[2])*.08);for(let k=0;k<6;k++){camera.position.set(p[0],p[1],p[2]);camera.lookAt(t[0],t[1],t[2]);camera.updateMatrixWorld();renderFrame();}
 await shotRaw('SECRET_fl3_'+n)}
// what is around that point
const near=[];scene.traverse(o=>{if(!o.isMesh&&!o.isInstancedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);if(Math.hypot(c.x-150,c.z+327)<45&&Math.abs(c.y-226)<40){let v=true;for(let q=o;q;q=q.parent)if(!q.visible)v=false;near.push([o.type,o.name||'',c.toArray().map(Math.round).join(),Math.round(g.boundingSphere.radius),v,o.count||'',o.material&&(o.material.name||o.material.type),Object.keys(o.userData).join()])}});
return {near,isles:Object.keys(ISLES).filter(k=>Math.hypot(ISLES[k].x-150,ISLES[k].z+327)<70).map(k=>[k,ISLES[k].x,ISLES[k].y,ISLES[k].z,ISLES[k].R,ISLES[k]._on,ISLES[k].group.position.y])};
