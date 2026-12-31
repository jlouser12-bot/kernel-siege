setLevel(0,1);tap(0);run(.5);tap(0);run(3);const out=[];
const go=(k,dx,dz,yaw,pitch,c,name,d=6.2,air=0)=>0;
const G=async(k,dx,dz,yaw,c,name,o={})=>{const I=Array.isArray(ISLES)?ISLES[k]:ISLES[k];const x=(I.x??I.pos[0])+dx,z=(I.z??I.pos[2])+dz,y=(I.y??I.pos[1]);S.clock=c;hero.pos.set(x,0,z);hero.pos.y=(o.air?y+o.air:groundAt(x,z,y+14)+.02);hero.vel.set(0,0,0);hero.grounded=!o.air;hero.yaw=yaw+Math.PI;look.copy(hero.pos);state.camYaw=yaw;state.camPitch=o.p??.25;run(o.air?.2:1.5);if(o.air){B(0,1);run(.1);B(0,0);run(.1);B(0,1);pad.axes[1]=-1;run(1.6)}state.camYaw=yaw;state.camPitch=o.p??.25;run(o.air?.8:.6);S.clock=c;
let lo=[1e9,1e9];for(let i=0;i<4;i++){run(.02);renderFrame();const r=renderer.info.render;if(r.calls<lo[1])lo=[r.triangles,r.calls]}
out.push(name+' '+lo+' g='+(hero.glide||0).toFixed(2)+' '+Pos());await shot(name);pad.axes[1]=0;B(0,0);run(.1)};
for(const [k,dx,dz,y,c,n,o] of [['ruin1',7,3,1.2,.4,'r1'],['ruin1',-3,8,-.3,.4,'r2'],['ruin2',4,5,.7,.4,'r3'],['ruin1',-3,8,-.3,.93,'r4'],['ruin1',14,16,.8,.4,'r5',{air:9,p:.3}],['ember1',7,3,1.2,.4,'e1'],['ember1',-3,8,-.3,.4,'e2'],['ember2',4,5,.7,.4,'e3'],['ember1',-3,8,-.3,.93,'e4'],['ember1',14,16,.8,.4,'e5',{air:9,p:.3}]])await G(k,dx,dz,y,c,'p-'+n,{p:.12,...o});
return out
