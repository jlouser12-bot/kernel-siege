const o={};tap(0);run(.5);tap(0);run(20);o.sights=window.sights;let n=0;scene.traverse(q=>{if((q.name||'').startsWith('sight'))n++});o.meshes=n;o.save=S.sights;return o;
