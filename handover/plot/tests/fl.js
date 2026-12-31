const o=[];tap(0);run(.5);tap(0);run(5);const A=projects.at;const log=[];const t0=toast;window.toast=toast=function(m){log.push(S.playtime.toFixed(0)+' '+String(m));return t0.apply(this,arguments)};
if(S.firsthour)delete S.firsthour.said.scope;const go=(x,z)=>{hero.pos.set(x,groundAt(x,z,99),z);hero.vel.set(0,0,0);hero.grounded=true};
const wait=s=>{for(let i=0;i<s;i++){run(1);document.querySelectorAll('#qtoasts>*').forEach(e=>e.remove());if(window.QOL_MSG)QOL_MSG.queue&&(QOL_MSG.queue.length=0)}};
S.playtime+=400;go(HOME.x,HOME.z+4);wait(75);o.push('door: '+JSON.stringify(firstHour.why).slice(0,700),'far line said '+(S.firsthour.said.scope||0));
const d=Math.hypot(HOME.x-A.x,HOME.z+4-A.z);o.push('door is '+d.toFixed(1)+' m');go(-6,-9);wait(12);o.push('near said '+(S.firsthour.said.scope||0),...log);
S.playtime+=400;const n=log.length;wait(10);o.push('again '+log.slice(n).filter(l=>/observ/.test(l)).length);return o;
