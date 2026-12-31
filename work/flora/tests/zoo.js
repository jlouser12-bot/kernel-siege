// every flora shape on a plain stand: triangles against the shape it replaces, and one picture per sky
const out=[],old={t0:TREES[0],t1:TREES[1],t2:TREES[2],pine:pineGeo,pod:podGeo,fan:fanGeo,cap:capGeo,fl:flowerGeo,grass:tuftGeo},n=g=>Math.round((g.index?g.index.count:g.attributes.position.count)/3);
for(const s of [4,5,6,7]){const K=FLORA.KITS[s]||FLORA.MAKE[s]();out.push(s+' '+Object.keys(K).map(k=>k+' '+n(old[k])+'>'+n(K[k])+(K[k].userData.far?' far '+n(old[k].userData.far)+'>'+n(K[k].userData.far):'')+(K[k].userData.lite?' lite '+n(old[k].userData.lite)+'>'+n(K[k].userData.lite):'')+(isFinite(K[k].attributes.position.array.reduce((a,b)=>a+b,0))?'':' NAN')).join(' | '));}
out.push(JSON.stringify(FLORA.count));
const sc=new T.Scene();sc.background=C('#8fb0d0');const cam=new T.PerspectiveCamera(30,1280/720,.1,200);
sc.add(new T.HemisphereLight('#cfe0ff','#807868',1.6));const L=new T.DirectionalLight('#fff0dd',2.6);L.position.set(6,9,8);sc.add(L);
const fl=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-1.5708),new T.MeshLambertMaterial({color:'#8a93a0'}));sc.add(fl);
const mt=side=>new T.MeshLambertMaterial({vertexColors:true,side});
for(const s of [4,5,6,7]){const G=new T.Group();sc.add(G);const K=FLORA.KITS[s];fl.material.color.set({4:'#b9a5d0',5:'#dfe9f5',6:'#a9a86a',7:'#6b5a48'}[s]);
const add=(g,x,z,m=1,c)=>{const q=new T.Mesh(g,mt(m?T.DoubleSide:T.FrontSide));q.position.set(x,0,z);q.scale.setScalar(m||1);if(c)q.material.color.set(c);G.add(q)};
['t0','t1','t2','pine'].forEach((k,i)=>{add(K[k]||old[k],-9.5+i*5.4,-3,0)});['t0','t1','t2'].forEach((k,i)=>{const q=new T.Mesh(K[k].userData.far,mt(T.FrontSide));q.scale.setScalar(.45);q.position.set(9+i*2.6-1.2,0,-5+i*1.2);G.add(q)});
['pod','fan','cap'].forEach((k,i)=>{K[k]&&add(K[k],-6+i*2.6,3.4)});for(let i=0;i<4;i++)K.fl&&add(K.fl,1.8+i*.5,3.8+(i%2)*.4,1,'#ffffff');for(let i=0;i<14;i++)add(K.grass||old.grass,4+(i%5)*.45,3+Math.floor(i/5)*.5,1,'#b9c98a');
cam.position.set(0,5.2,21);cam.lookAt(0,2.3,0);const rt=renderer.getRenderTarget();renderer.setRenderTarget(null);const v=renderer.getViewport(new T.Vector4()),ac=renderer.autoClear;renderer.autoClear=true;renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(sc,cam);const d=renderer.domElement.toDataURL();const im=new Image();im.src=d;im.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:99999';document.body.append(im);await im.decode();await shotRaw('zoo'+s);im.remove();sc.remove(G)}
return out
