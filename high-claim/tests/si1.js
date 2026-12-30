const o={};setLevel(0,1);tap(0);run(.5);tap(0);run(3);o.err=sights.err;o.ms=sights.buildMs;o.tris=sights.tris();o.play=state.play;
const K='KK';S.clock=+'CC';run(.2);state.camYaw+=0;
o.begin=sights.begin(K);const r=sights.on&&sights.on.r;if(!r)return o;
o.yC=r.yC;const p=V3();r.at(0,p);o.C=p.toArray();state.camYaw=Math.atan2(p.x-hero.pos.x,p.z-hero.pos.z)+Math.PI;state.camPitch=PP;
const T0=sights.on.r.L/r.K.speed+EX;for(let i=0;i<6;i++){run(i?GG:T0-GG*2.5);await shot('si-'+K+'-TT-'+i);renderFrame();o['c'+i]=[renderer.info.render.triangles,renderer.info.render.calls];}
const m=[sights.made.old,sights.made.young,sights.made.birds,sights.made.lights];const v=m.map(q=>q.visible);o.err=sights.err;m.forEach(q=>q.visible=false);const L=[];for(let i=0;i<4;i++){renderFrame();L.push(renderer.info.render.triangles+'/'+renderer.info.render.calls)}o.without=L;m.forEach((q,i)=>q.visible=v[i]);const L2=[];for(let i=0;i<4;i++){renderFrame();L2.push(renderer.info.render.triangles+'/'+renderer.info.render.calls)}o.with=L2;return o;
