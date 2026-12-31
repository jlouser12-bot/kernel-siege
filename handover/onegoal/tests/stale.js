tap(0);run(.5);tap(0);run(4);const real=ms=>new Promise(r=>setTimeout(r,ms));const o=[];const box=()=>[...document.querySelectorAll('#qtoasts > div')].filter(e=>!e.gone).map(e=>e.textContent);
document.querySelectorAll('#qtoasts > div').forEach(e=>e.remove());QOL_MSG.queue.length=0;QOL_SUGGEST();
toast('You are short of glacier ice: Starmetal pick still needs 11 more. The marked rock has it.',5000);toast('Another line.');await real(300);o.push(box());S.up.g_hoist_drum=1;S.playtime+=3;QOL_SUGGEST();await real(1200);o.push(box(),QOL_MSG.waiting());
S.settings.goal=false;UI.hudKey='';UI.hud();o.push('off hidden '+($('goal').offsetHeight===0));S.settings.goal=true;UI.hudKey='';UI.hud();o.push('on '+$('goal').offsetHeight);return o;
