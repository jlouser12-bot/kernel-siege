// pictures of the message box in set situations; TAG names the files. Virtual clock so fades finish.
const TAG='@TAG@'; let V=performance.now(), q=[], qi=1; performance.now=()=>V; window.setTimeout=(f,ms=0,...a)=>{q.push({id:qi,at:V+ms,f:()=>f(...a)});return qi++}; window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)}; window.requestAnimationFrame=f=>setTimeout(f,16);
const go=s=>{for(let i=0;i<s*20;i++){V+=50;const d=q.filter(x=>x.at<=V);if(d.length){q=q.filter(x=>x.at>V);d.forEach(x=>x.f())}advance(1/20)}};
const real=ms=>new Promise(r=>{const t=Date.now();const k=()=>Date.now()-t>=ms?r():queueMicrotask(()=>Promise.resolve().then(()=>k()))  ;r()});
const snap=async n=>{go(.05);await new Promise(r=>{let c=0;const ch=new MessageChannel();ch.port1.onmessage=()=>{if(++c>30)r();else ch.port2.postMessage(0)};ch.port2.postMessage(0)});document.querySelectorAll('#qtoasts div, #qtoasts span').forEach(e=>{e.style.transition='none'});await shot(TAG+'-'+n);document.querySelectorAll('#qtoasts div, #qtoasts span').forEach(e=>{e.style.transition=''})};
const vis=()=>[...document.querySelectorAll('#qtoasts > div')].filter(e=>!e.gone).map(e=>e.textContent);
setLevel(0,1);B(0,1);go(.1);B(0,0);go(.5);B(0,1);go(.1);B(0,0);go(8);if(state.panel)UI.close();go(12);
const o={};const clr=()=>{go(.3);if(window.QOL_MSG)QOL_MSG.queue.length=0;document.querySelectorAll('#qtoasts > div').forEach(e=>e.remove());go(.8);if(window.QOL_MSG)QOL_MSG.queue.length=0;document.querySelectorAll('#qtoasts > div').forEach(e=>e.remove())};
put(4,14);state.camYaw=0;state.camPitch=.28;go(2);document.querySelectorAll('#qtoasts > div').forEach(e=>e.remove());go(1);
// 1. the pile from the plan: three short-of lines and the save line
toast('You are short of old brass: Frost mast: the rigging still needs 12 more. The marked rock has it.',5000);toast('You are short of prism crystal: Prism pick still needs 4 more. The marked rock has it.',5000);toast('You are short of glacier ice: Lightway mirror still needs 6 more. The marked rock has it.',5000);toast('Saved on this device only · Picture: Lightest',5000);
go(.6);o.pile=vis();await snap('1-pile');go(3.2);o.pile2=vis();await snap('1b-pile-later');go(14);o.pile3=vis();clr();
// 2. a long one
toast('The island answers: 4 rocks back up, 1 geode out of the ground. It rests for 50 minutes, and the spring winds for 10 minutes.',9000);go(.6);o.long1=vis();await snap('2-long');go(5);o.long2=vis();await snap('2b-long-later');go(12);clr();
// 3. four at once from the play test
toast('The thumper pounds three times. Watch the ring roll out on the third.',6000);toast('The salt-cured straps held. Half your load is still on your back.',5000);toast('You fell. Your carried ore is waiting where you last stood, under the tall light.',5000);toast('2 pieces unloaded into the stockpile');toast('Unloaded 21 pieces into the stockpile');
go(.6);o.four=vis();await snap('3-four');go(4.5);await snap('3b-four-later');const seq=[];for(let i=0;i<60;i++){go(.5);const v=vis().join(' | ');if(seq[seq.length-1]!==v)seq.push(v)}o.fourSeq=seq;clr();
// 4. picture trouble while another line is up
toast('Skye drops something at your feet and stares at you until you notice: copper ore.',5000);go(1);toast('The picture dropped for a moment and is back.',3500);go(.6);o.urgent=vis();await snap('4-urgent');go(12);clr();
// 5. an answer in a menu
put(6,-1.2);go(1);UI.tab=0;UI.open('catalog');go(1.5);toast('Still missing: 3 starmetal bars, 2 prism crystal');go(.6);o.menu=vis();await snap('5-menu');UI.close();go(8);clr();UI.open('pause');go(1.5);toast('The browser did not allow that from the controller.');toast('Sold 12 for 240 coin. Kept 6.');go(.6);o.menu2=vis();await snap('5b-menu-pause');UI.close();go(6);clr();localStorage.removeItem('highclaim.qol.saveline');toast('Saved to your account · Picture: Lightest',5000);go(.6);o.save=vis();await snap('7-save-line');go(6);clr();
// 6. night
S.clock=.9;put(4,14);state.camYaw=0;go(2);clr();toast('You are short of old brass: Frost mast: the rigging still needs 12 more. The marked rock has it.',5000);toast('You are short of prism crystal: Prism pick still needs 4 more. The marked rock has it.',5000);go(.6);o.night=vis();await snap('6-night');
return o;
