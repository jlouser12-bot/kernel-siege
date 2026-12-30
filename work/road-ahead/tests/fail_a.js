// lilies, troughs, glass-free: fail three times for real, then finish by the fallback. No jumping.
const under0=()=>L6.fails("e_trough");
const steerTo=(x,z,secs,stop=.5)=>{let t=0;while(t<secs&&Math.hypot(hero.pos.x-x,hero.pos.z-z)>stop){state.camYaw=Math.atan2(x-hero.pos.x,z-hero.pos.z)+Math.PI;pad.axes[1]=-1;run(1/60);t+=1/60;}pad.axes[1]=0;run(.2);return +Math.hypot(hero.pos.x-x,hero.pos.z-z).toFixed(2);};
window.steerTo=steerTo; const E=ruinE.E; o.f={};
const waitDown=(max=14)=>{let t=0;while(t<max&&(state.falling||!hero.grounded||state.fade<1)){run(.1);t+=.1;}return t;};
// trough: walk off its side three times
use('sluice1'); run(6); const sp=L6.spans.find(s=>s.step==='e_trough'); const mid={x:(sp.ax+sp.bx)/2,y:(sp.ay+sp.by)/2,z:(sp.az+sp.bz)/2}; const nx=-(sp.bz-sp.az),nz=sp.bx-sp.ax,L=Math.hypot(nx,nz);
const offSide=(m,secs=3)=>{stand(m.x,m.y,m.z);run(.2);state.camYaw=Math.atan2(nx/L,nz/L)+Math.PI;pad.axes[1]=-1;run(secs);pad.axes[1]=0;};
o.trough=[]; for(let i=0;i<3;i++){offSide(mid);waitDown();o.trough.push([L6.fails('e_trough'),L6.helped('e_trough')]);} run(1.5); o.tline=toasts[toasts.length-1];
offSide(mid); o.kerb=[hero.grounded,under0(),+(hero.pos.y-mid.y).toFixed(2),+Math.hypot(hero.pos.x-mid.x,hero.pos.z-mid.z).toFixed(2)];
// jumps still go over it
stand(mid.x,mid.y,mid.z);run(.2);state.camYaw=Math.atan2(nx/L,nz/L)+Math.PI;pad.axes[1]=-1;B(0,1);run(1.6);B(0,0);pad.axes[1]=0;o.jumpOver=+(hero.pos.y-mid.y).toFixed(1);waitDown();
E().w=4; run(9); const ps=ruinE.pads; o.lily0=ps.map(d=>d.on).join();
o.lily=[]; for(let i=0;i<3;i++){const d=ps[3];stand(d.x,d.y,d.z);run(.2);const I=ruinE.I[4];const a=Math.atan2(d.z-I.z,d.x-I.x);steerTo(I.x+Math.cos(a)*6.5,I.z+Math.sin(a)*6.5,3);waitDown();o.lily.push([L6.fails('e_lily'),hero.grounded,+(hero.pos.y-I.y).toFixed(1)]);} run(4); o.lline=toasts[toasts.length-1];
const lf=L6.decks.find(d=>d.r===1.45&&Math.hypot(d.x-ruinE.I[4].x,d.z-ruinE.I[4].z)<8); o.dbg=[1,2,3,4,5,6,7,8].map(r=>+(groundAt(ruinE.I[4].x+Math.cos(2.95)*r,ruinE.I[4].z+Math.sin(2.95)*r,ruinE.I[4].y+3)-ruinE.I[4].y).toFixed(1)); o.leaf=[lf.on,+(lf.y-ruinE.I[4].y).toFixed(2)]; const I4=ruinE.I[4];
stand(I4.x+Math.cos(3.9)*5.4,groundAt(I4.x+Math.cos(3.9)*5.4,I4.z+Math.sin(3.9)*5.4,I4.y+3),I4.z+Math.sin(3.9)*5.4); run(.2); cam(1.2,.3,9); await shot('leaf0'); B(0,1);o.toLeaf=steerTo(lf.x,lf.z,4,.4);B(0,0); run(2.6); await shot('leaf1'); run(4); o.up=+(hero.pos.y-I4.y).toFixed(2); await shot('leaf2'); o.pav=steerTo(I4.x+.9,I4.z+1.2,4,.9); o.near=nearestStation()?.id; o.sl=use('sluice4').slice(0,30); run(1); o.w=ruinE.W();
o.errs=errs; return o;
