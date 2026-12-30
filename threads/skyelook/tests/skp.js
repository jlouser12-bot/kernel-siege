const errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
tap(0);run(.3);tap(0);run(3); if(state.panel) UI.close(); const PV=Preview; PV.forget(); const out=[];
for(const id of ['grif:c:4:3:0:1','grif:c:4:3:0:3','grif:c:0:1:1:2']){ PV.store.map={}; const b0=PV.get(id); let u=b0; for(let k=0;k<60&&u===b0;k++){ u=PV.get(id); renderFrame(); run(.1); await new Promise(r=>setTimeout(r,120)); } out.push(u||''); }
document.body.innerHTML='<div style="background:#345;position:fixed;inset:0;z-index:99">'+out.map(u=>`<img src="${u}" style="width:380px;height:380px">`).join('')+'</div>'; await new Promise(r=>setTimeout(r,400)); await shot((window.TAG||'x')+'_pv'); return {errs,n:out.map(u=>u.length)};
