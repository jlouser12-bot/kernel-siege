setLevel(0,1);tap(0);run(.5);tap(0);run(1);const gl=renderer.getContext(),px=new Uint8Array(4),res={};
/* same height the low sky works out for itself against what is really drawn: read the net's own points back by the shader's sums */
for(const [n,k,x,y,z,yaw,p] of [['s4','crest1',-160,150,-60,-2.2,.45],['low','shoal1',250,-30,120,.7,.25]]){hero.pos.set(ISLES[k].x,ISLES[k].y+2,ISLES[k].z);S.clock=.4;advance(1/60);const T0={};
for(const vis of [1,0,1,0]){for(const o of scene.children)if(!o.isLight)o.visible=(o===seaMesh?!!vis:false);camera.position.set(x,y,z);camera.lookAt(x+Math.sin(yaw)*Math.cos(p)*50,y-Math.sin(p)*50,z+Math.cos(yaw)*Math.cos(p)*50);camera.updateMatrixWorld();
const ts=[];for(let i=0;i<14;i++){const t=performance.now();renderFrame();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);ts.push(performance.now()-t)}ts.sort((a,b)=>a-b);(T0[vis]||=[]).push(ts[3])}
res[n]='sea '+(Math.min(...T0[1])-Math.min(...T0[0])).toFixed(1)+' ms, tri '+renderer.info.render.triangles}
const M=seaMesh.material;res.reads=(M.fragmentShader.match(/texture2D\(uSea|texture2D\(uBil/g)||[]).length;return res
