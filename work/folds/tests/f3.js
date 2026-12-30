// buy each fold in turn from his save, save text, reload in place, compare
tap(0);run(.5);tap(0);run(1);const o={};const g=id=>{const u=UPGRADES.find(x=>x.id===id);for(const k in u.mats)S.stock[k]=(S.stock[k]||0)+u.mats[k];S.coin+=u.coin||0;const before=Object.assign({},S.stock);const c0=S.coin;const r=craft(u);return [r!==false,Object.keys(u.mats).every(k=>S.stock[k]<before[k]),S.coin-c0]};
const up0=Object.keys(S.up).sort().join();o.a=g('a_veil');o.b=g('f_sky');o.c=g('w_orders1');run(2);o.owned=Object.keys(S.up).filter(k=>!up0.split(',').includes(k));o.equip=S.equip.join();o.magnet=ST.magnet;o.folds=S.folds;const st=JSON.stringify(ST);
Save.dirty=true;Save.write&&Save.write();run(4);const raw=localStorage.getItem('highclaim.save');window.__raw=raw;o.saved=raw&&/folds/.test(raw);o.st=st;o.raw=raw;
// catalog text
o.rows=['w_orders1','f_sky','a_veil','f_last','p_pack9'].map(i=>{const u=UPGRADES.find(x=>x.id===i);return [u.name,u.desc.length,JSON.stringify(u.mats)]});
const n=(()=>{renderer.info.reset&&0;return 0})();return o;
