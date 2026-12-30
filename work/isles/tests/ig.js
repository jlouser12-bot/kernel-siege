/* walkable ground: sample groundAt on a grid over every island, and each island's own height map; print a checksum */
let h=2166136261>>>0,cnt=0,hit=0;const f=new Float32Array(1),u=new Uint32Array(f.buffer);
const mix=v=>{f[0]=v;h=Math.imul(h^u[0],16777619)>>>0};
for(const i of islands){const st=Math.max(.5,i.R/24);for(let x=-i.R*1.3;x<=i.R*1.3;x+=st)for(let z=-i.R*1.3;z<=i.R*1.3;z+=st){const g=groundAt(i.x+x,i.z+z,1e4),l=i.local(x,z);mix(g);mix(l);cnt++;if(l>-1e3)hit++}}
let tris=0,top=0;for(const i of islands){const g=i.group.children[0].geometry;tris+=(g.index?g.index.count:g.attributes.position.count)/3}
return {isles:islands.length,samples:cnt,onGround:hit,checksum:h,bodyTris:tris,on:!!(window.HELD&&HELD.isles),look:typeof isleLook!=='undefined'&&isleLook?isleLook.stats:null};
