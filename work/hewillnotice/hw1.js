window.NO_WARM=1;setLevel(0,1);const P=window.HELD_TEST.p,o=[];const shot_=n=>shot('hw-'+P+'-'+n);const says=[];const t0=toast;toast=function(m){says.push(+(state.t).toFixed(0)+' '+String(m).slice(0,120));return t0.apply(this,arguments)};
run(6);await shot_('00title');tap(0);run(.5);tap(0);run(3);await shot_('01start');o.push(Pos(),+S.clock?.toFixed?.(3));run(5);await shot_('02wait');state.camYaw+=1.6;run(2);await shot_('03turn');state.camYaw+=1.6;run(2);await shot_('04turn');
let n=nodes.filter(n=>n.alive&&nodeOpen(n)&&n.d.tier<=ST.pickTier).sort((a,b)=>a.r*0+Math.hypot(a.x-hero.pos.x,a.z-hero.pos.z,(a.y-hero.pos.y)*3)-Math.hypot(b.x-hero.pos.x,b.z-hero.pos.z,(b.y-hero.pos.y)*3))[0];
if(n){hero.pos.set(n.x+n.r+1,groundAt(n.x+n.r+1,n.z,n.y+3),n.z);hero.vel.set(0,0,0);hero.yaw=-1.57;state.camYaw=1.2;look.copy(hero.pos);run(1);await shot_('05rock');B(7,1);for(let i=0;i<4;i++){run(.7);if(i%2)await shot_('06mine'+i)}run(4);B(7,0);run(.3);await shot_('07broken')}
UI.open('pause');run(.2);await shot_('08pause');UI.close();UI.open('pack');run(.2);await shot_('09pack');UI.close();UI.open('map');run(.2);await shot_('10map');UI.close();
o.push(says);return o
