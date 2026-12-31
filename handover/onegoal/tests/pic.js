tap(0);run(.5);tap(0);run(4);setLevel(0,1);if(window.QOL_MSG)QOL_MSG.queue.length=0;const o=[];const say=t=>o.push(t+' '+$('goal').innerText.replace(/\n/g,' // ')+' | '+[...document.querySelectorAll('#qtoasts > div')].map(e=>e.textContent)+' | prompt '+$('prompt').innerText);
const real=ms=>new Promise(r=>setTimeout(r,ms));const snap=async t=>{run(1);UI.hudKey='';QOL_SUGGEST();UI.hud();await real(900);say(t);await shot(t+'_'+innerWidth)};
const g=nodes.find(n=>n.d.item==='glacier'&&n.isle.startsWith('frost')&&n.alive);
if(innerWidth>1300){S.clock=.0;}
hero.pos.set(g.x+2.2,groundAt(g.x+2.2,g.z+1,g.y+4),g.z+1);hero.vel.set(0,0,0);hero.yaw=Math.atan2(g.x-hero.pos.x,g.z-hero.pos.z);state.camYaw=hero.yaw+Math.PI+.3;run(1);await snap('p1');
S.up.g_hoist_drum=1;S.stock.stormsilver-=16;S.stock.prism-=8;S.stock.ivory-=20;computeStats();S.playtime+=3;state.t+=300;await snap('p2');
S.up.t_pick8=1;S.up.g_hoist_boiler=1;S.stock.geyserite-=20;computeStats();S.playtime+=3;await snap('p3');
S.stock.northlight=30;S.stock.glacier=30;S.playtime+=3;const b=stations.find(s=>s.id==='bench');hero.pos.set(b.x,groundAt(b.x,b.z+1.2,99),b.z+1.2);hero.vel.set(0,0,0);state.camYaw=0;run(2);await snap('p4');
UI.open('pause');await real(500);await shot('p5_'+innerWidth);return o;
