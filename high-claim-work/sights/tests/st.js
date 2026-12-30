setLevel(0,1);tap(0);run(.5);tap(0);run(3);document.getElementById('ui').style.display='none';S.clock=CLK;run(.1);
sights.hold=true;for(const i of Object.values(ISLES))i.group&&0;
const O=V3(330,150,330);const mc=moveCamera;let cp=V3(),ca=V3();moveCamera=()=>{camera.position.copy(cp);camera.lookAt(ca);camera.updateMatrixWorld(true)};
const M=sights.made;const all=[M.old,M.young,M.birds,M.lights];all.forEach(m=>m.visible=false);
const view=(dx,dy,dz,ax=0,ay=0,az=0)=>{cp.copy(O).add(V3(dx,dy,dz));ca.copy(O).add(V3(ax,ay,az));};
hero.root.visible=false;const pr=async(n)=>{for(let i=0;i<2;i++){U.uTime.value+=.02;moveCamera();renderFrame()}await shot(n)};
applyLook();
if(PART!=='b'){M.old.visible=true;M.old.position.copy(O);M.old.rotation.set(0,0,0);M.old.scale.setScalar(1);const u=M.old.material.userData.u;u.uFade.value=1;u.uPh.value=1.2;u.uLook.value=.5;
view(24,9,22,0,1,2);await pr('st-t1-NN');u.uPh.value=3.6;view(-20,3,14,0,1,2);await pr('st-t2-NN');view(6,5,24,0,1,8);await pr('st-t3-NN');view(9,13,-14,0,3,0);await pr('st-t4-NN');M.old.visible=false;
M.young.visible=true;M.young.position.copy(O);M.young.rotation.set(0,0,0);M.young.scale.setScalar(1);M.young.material.userData.u.uFade.value=1;view(18,8,20,0,1,2);await pr('st-y-NN');}
else{const D=new THREE.Object3D();M.birds.visible=true;for(let i=0;i<9;i++){D.position.copy(O).add(V3((i%3)*6-6,0,-Math.floor(i/3)*5));D.updateMatrix();M.birds.setMatrixAt(i,D.matrix);M.birds.iA.setXYZW(i,i*.75,i==8?.1:.5,i==7?.8:0,1)}M.birds.instanceMatrix.needsUpdate=M.birds.iA.needsUpdate=true;view(8,5,9,0,0,-3);await pr('st-b1-NN');view(-8,-1,-9,-3,0,-4);await pr('st-b2-NN');view(-9,.8,2.5,-6,0,.3);await pr('st-b3-NN');M.birds.visible=false;
M.lights.visible=true;for(let i=0;i<64;i++){D.position.copy(O).add(V3((i%8)*2.2-8,(i*1.7)%4-1,-Math.floor(i/8)*2.4));D.scale.setScalar(.6+(i%5)*.25);D.updateMatrix();M.lights.setMatrixAt(i,D.matrix);M.lights.iA.setXYZW(i,i*.9,1,0,1)}M.lights.instanceMatrix.needsUpdate=M.lights.iA.needsUpdate=true;view(3,1.5,6,0,0,-3);await pr('st-j1-NN');view(1,.2,2.6,0,0,-1);await pr('st-j2-NN');}
return [sights.err,sights.tris()];
