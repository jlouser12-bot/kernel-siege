setLevel(0,1);tap(0);run(.5);tap(0);run(3);tap(0);run(2);
const out={};const I=ISLES.ruin27,body=I.group.children[0];
const p=[190,240,-277];hero.pos.set(p[0],p[1],p[2]);hero.vel.set(0,0,0);state.freeze=true;
out.steps=[];for(let k=0;k<30;k++){hero.pos.set(p[0],p[1],p[2]);hero.vel.set(0,0,0);advance(1/60);out.steps.push(body.layers.mask+':'+(L6.patches.filter(q=>q.m.visible).length));}
out.steps=out.steps.join(' ');out.cam=camera.position.toArray().map(Math.round);
out.pd=[Math.min(...L6.patches.map(q=>q.d)),Math.max(...L6.patches.map(q=>q.d)),L6.patches.length];
out.L7=typeof L7!=='undefined'&&L7.patches?[L7.patches.length,Math.max(...L7.patches.map(q=>q.d))]:null;
// every island of skies 6 and 7 and the last sky: stand on it half a second, body must be on the drawn layer
const bad=[];let n=0;for(const k in ISLES){const J=ISLES[k];if(!/^(ruin|ember|quiet)/.test(k))continue;n++;const g=J.at(J.x,J.z);for(let i=0;i<24;i++){hero.pos.set(J.x,(g>-900?g:J.y)+1,J.z);hero.vel.set(0,0,0);advance(1/60)}renderFrame();renderFrame();const b=J.group.children[0];const m=b.layers.mask;let v=true;for(let q=b;q;q=q.parent)if(!q.visible)v=false;if(!(m===1)||!v||J.group.position.y<-1000)bad.push([k,m,v,J._on,Math.round(J.group.position.y)])}
out.n=n;out.bad=bad;return out;
