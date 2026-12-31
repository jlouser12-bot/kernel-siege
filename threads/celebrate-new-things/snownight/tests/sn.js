setLevel(0,1);tap(0);run(.5);tap(0);run(1);document.getElementById('ui').style.visibility='hidden';
const lant=LANT, clk=CLK, W=WHICH; ST.lantern=lant;
const F=Object.keys(ISLES).filter(k=>/^frost/.test(k)&&ISLES[k].R>6), sh=Object.keys(ISLES).filter(k=>/^shoal/.test(k)&&ISLES[k].R>8);
const z=cold.braziers[0], M=[]; const fi=i=>F[Math.floor(i*F.length/7)];
for(let i=0;i<7;i++)M.push([fi(i),0]); M.push(['node','glacier'],['node','prism'],['node','northlight'],['fire',z],[sh[0],0],['main',0],['home2',0],['belt1',0],['reef2',0]);
const o=[];
for(const i of W){const [k,e]=M[i];let x,zz,y=99,yaw=.6;
 if(k==='node'){const n=nodes.find(n=>n.type===e&&/^frost/.test(n.isle));setNodeAlive(n,true);n.grow=1;x=n.x+1.2;zz=n.z+1.2;y=n.y+3;yaw=Math.PI/4+3.14}
 else if(k==='fire'){e.lit=true;x=e.x+1.6;zz=e.z+1;y=e.y+3}
 else if(k==='home2'){x=4;zz=12;y=ISLES.main.y+4}
 else{const I=ISLES[k];if(!I){o.push(k+'?');continue}x=I.x+I.R*.35;zz=I.z+I.R*.3;y=I.y+8}
 hero.pos.set(x,0,zz);hero.pos.y=groundAt(x,zz,y);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=yaw;look.copy(hero.pos);state.camYaw=yaw+3.14;S.clock=clk;hero.lantern=lant;run(.8);S.clock=clk;hero.lantern=lant;run(.05);renderFrame();await shotRaw('sn_TAG_'+String(i).padStart(2,'0'));o.push([i,k,+U.uNight.value.toFixed(2),+hero.light.intensity.toFixed(1)].join(' '))}
return o;
