// calm messages, rules test. Run with HT={"calmmsg":1} and {"calmmsg":0}. Returns {on, bad:[...]}; bad must be empty either way.
let V=performance.now(), q=[], qi=1; performance.now=()=>V; window.setTimeout=(f,ms=0,...a)=>{q.push({id:qi,at:V+ms,f:()=>f(...a)});return qi++}; window.clearTimeout=i=>{q=q.filter(x=>x.id!==i)}; window.requestAnimationFrame=f=>setTimeout(f,16);
const shown=[]; let most=0; const vis=()=>[...document.querySelectorAll('#qtoasts > div')].filter(e=>!e.gone);
const go=s=>{for(let i=0;i<s*20;i++){V+=50;const d=q.filter(x=>x.at<=V);if(d.length){q=q.filter(x=>x.at>V);d.forEach(x=>x.f())}advance(1/20);const v=vis();most=Math.max(most,v.filter(e=>!e.classList.contains('urg')).length);for(const e of v){const t=e.textContent;if(shown[shown.length-1]!==t)shown.push(t)}}};
const clr=()=>{go(.3);if(window.QOL_MSG)QOL_MSG.queue.length=0;document.querySelectorAll('#qtoasts > div').forEach(e=>e.remove());go(.8);if(window.QOL_MSG)QOL_MSG.queue.length=0;document.querySelectorAll('#qtoasts > div').forEach(e=>e.remove());shown.length=0;most=0};
const on=!!(window.HELD&&HELD.calmmsg), bad=[], ok=(c,why)=>{if(!c)bad.push(why)};
setLevel(0,1);B(0,1);go(.1);B(0,0);go(.5);B(0,1);go(.1);B(0,0);go(6);if(state.panel)UI.close();
S.settings.lowHint=false; if(S.griffin)S.griffin.hunger=0; state.freeze=true; // keep the game's own chatter down
const all=t=>shown.join(' || ').includes(t);
if(!on){ ok(!window.QOL_MSG,'off: QOL_MSG exists'); ok(!document.getElementById('qmeasure'),'off: measurer exists'); ok(!document.getElementById('qtoasts').classList.contains('calm'),'off: calm class'); clr(); toast('one');toast('two');toast('three');go(.5); ok(vis().length===3,'off: stack is not 3 ('+vis().length+')'); ok(vis()[0].textContent==='one','off: text changed'); go(6); ok(vis().length===0,'off: did not clear'); return {on,bad}; }
// 1. one box, nothing lost, in order
clr(); const five=['First plain line.','Second plain line.','Third plain line.','Fourth plain line.','Fifth plain line.']; five.forEach(t=>toast(t)); go(.4); ok(vis().length===1,'1: more than one box'); ok(QOL_MSG.waiting()===4,'1: waiting '+QOL_MSG.waiting()); go(30);
ok(most===1,'1: most boxes '+most); ok(five.every(all),'1: a message was lost: '+shown.join('|')); ok(shown.filter(t=>five.includes(t)).join()===five.join(),'1: order'); ok(vis().length===0&&QOL_MSG.waiting()===0,'1: not empty at the end');
// 2. joined kinds
clr(); toast('You are short of old brass: Frost mast still needs 12 more. The marked rock has it.',5000);toast('You are short of prism crystal: Prism pick still needs 4 more. The marked rock has it.',5000);toast('You are low on glacier ice: 3 left. The marked rock has it.',5000); go(.5);
const J='Short of old brass, prism crystal and glacier ice: marked rocks have them.';ok(vis().length===1&&vis()[0].textContent===QOL_MSG.paginate(J)[0],'2: join: '+vis().map(e=>e.textContent)); go(12); ok(shown.join(' ').startsWith(J),'2: join, whole line: '+shown.join(' | ')); // on a small screen the joined line is told in two parts
clr(); toast('3 pieces unloaded into the stockpile');toast('Unloaded 21 pieces into the stockpile');toast('1 piece unloaded into the stockpile');go(.5); ok(vis()[0]&&vis()[0].textContent==='25 pieces unloaded into the stockpile','2: unload sum: '+vis().map(e=>e.textContent)); go(8);
toast('2 pieces unloaded into the stockpile');go(14);ok(all('2 pieces unloaded into the stockpile'),'2: unload is news every time: '+shown.join('|'));
// 3. repeats
clr(); toast('A sun shower. Rocks grow back faster while it rains.');go(8);shown.length=0;toast('A sun shower. Rocks grow back faster while it rains.');go(6);ok(!shown.length,'3: repeat came back');
toast('The thumper is ready in 9 minutes.');go(6);toast('The thumper is ready in 8 minutes.');go(1);ok(all('8 minutes'),'3: a changed number was held back');go(6);
shown.length=0;go(160);toast('A sun shower. Rocks grow back faster while it rains.');go(1);ok(all('sun shower'),'3: never comes back');go(6);
// 4. an answer to a press cuts in, and what it cut comes back
clr(); toast('A long ambient line that nobody asked for, number one.',6000);go(.8);B(2,1);toast('Not enough ore for that yet.');B(2,0);go(.3);ok(vis().length===1&&vis()[0].textContent==='Not enough ore for that yet.','4: answer did not take the box: '+vis().map(e=>e.textContent));go(12);ok(shown.filter(t=>/number one/.test(t)).length===2,'4: the cut line did not come back: '+shown.join('|'));
// answers are never held back as repeats
clr(); B(2,1);toast('Not enough ore for that yet.');B(2,0);go(4);B(2,1);toast('Not enough ore for that yet.');B(2,0);go(.4);ok(vis().length===1,'4: repeated answer held back');go(5);
// 4b. the fall line goes to the front of the waiting line, and is told every time
clr(); toast('Showing now, plain.');toast('Waiting one.');toast('Waiting two.');toast('You fell. Your carried ore is waiting where you last stood, under the tall light.',5000);go(25);{const i=k=>shown.findIndex(t=>t.includes(k));ok(i('You fell')>=0&&i('You fell')<i('Waiting one.')&&i('Waiting one.')<i('Waiting two.'),'4b: fall line not first in line: '+shown.join('|'))}
shown.length=0;toast('You fell. Your carried ore is waiting where you last stood, under the tall light.',5000);go(8);ok(all('You fell'),'4b: second fall held back as a repeat');
// 5. picture trouble shows at once, beside the other
clr(); toast('Skye drops something at your feet and stares at you until you notice: copper ore.',5000);toast('Another waiting line.');go(.5);toast('The picture dropped for a moment and is back.',3500);go(.3);const u=vis();ok(u.length===2&&u[0].classList.contains('urg')&&/picture dropped/.test(u[0].textContent),'5: urgent not at once: '+u.map(e=>e.textContent));go(15);ok(all('Another waiting line.'),'5: waiting line lost');
// 6. long ones: two lines at a time, all words kept
clr(); const long='The island answers: 4 rocks back up, 1 geode out of the ground. It rests for 50 minutes, and the spring winds for 10 minutes.';toast(long,9000);go(.5);ok(vis()[0].textContent.length<long.length,'6: not split');go(14);ok(shown.join(' ')===long,'6: words lost: '+shown.join(' | '));
// 7. menus: lines nobody asked for wait until it closes; answers show on the panel
clr(); UI.open('pause');go(1);S.settings.lowHint=false;const sv=tick; toast('Sold 12 for 240 coin. Kept 6.');go(.4);ok(vis().length===1&&document.getElementById('qtoasts').parentNode===document.body,'7: answer not on the panel');go(6);
QOL_MSG.say('__probe__');ok(true,'');go(6); // inside a menu everything counts as an answer; a waiting line from before must still wait:
UI.close();go(1);clr();toast('Waits for the menu.');toast('Second in line.');go(.3);UI.open('pause');go(8);ok(!all('Second in line.'),'7: showed behind the menu');UI.close();go(8);ok(all('Second in line.'),'7: lost after the menu');ok(document.getElementById('qtoasts').parentNode.id==='ui','7: box did not go back');
// 8. the save line: small, once
clr(); localStorage.removeItem('highclaim.qol.saveline');toast('Saved to your account · Picture: Light',5000);go(.5);ok(vis()[0]&&vis()[0].classList.contains('small'),'8: save line not small');go(160);shown.length=0;toast('Saved to your account · Picture: Light',5000);go(3);ok(!all('Saved to your account'),'8: save line came back: '+shown.join('|'));toast('Saved on this device. Cloud save is retrying. · Picture: Light',5000);go(.3);ok(vis()[0]&&vis()[0].classList.contains('urg'),'8: save trouble not urgent');go(8);
return {on,bad,most};
