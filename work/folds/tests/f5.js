setLevel(0,1);tap(0);run(.5);tap(0);run(1);const c=()=>{let m;for(let q=0;q<5;q++){run(.05);renderFrame();m=[renderer.info.render.triangles,renderer.info.render.calls];}return m;};S.clock=.3;S.up.w_garden1=1;
if(feats.folds&&feats.folds.on)for(const i of['w_forge','f_sky','w_orders1','a_veil']){const u=UPGRADES.find(x=>x.id===i);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;craft(u);}
else{for(const i of['w_forge','w_brine','w_garden2','f_sky','f_sun','f_pearl','w_orders1','w_orders2','a_veil','p_loop'])S.up[i]=1;computeStats();}run(3);
const o={};for(const[x,z]of[[12,2],[0,14],[8,14]]){put(x,z);for(const a of[0,1.57,3.14,4.71]){state.camYaw=a;run(.5);o[x+','+z+','+a]=c();}}
if(feats.folds&&feats.folds.on){const M=feats.folds.meshes,t=m=>m.geometry.index?m.geometry.index.count/3:m.geometry.attributes.position.count/3;o.tri=[M.coat.map(t),t(M.trough),t(M.crates),t(M.crates.bl)];}return o;
