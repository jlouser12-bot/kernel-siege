window.NO_WARM=1;setLevel(0,1);const P=window.HELD_TEST.p,o=[];const shot_=n=>shot('hw-'+P+'-'+n);const says=[];const t0=toast;toast=function(m){says.push(+(state.t).toFixed(0)+' '+String(m).slice(0,120));return t0.apply(this,arguments)};
tap(0);run(.5);tap(0);run(3);const at=(x,z,y,cy)=>{hero.pos.set(x,groundAt(x,z,(y??main.y)+9)+.05,z);hero.vel.set(0,0,0);hero.grounded=true;hero.yaw=y=cy-Math.PI;state.camYaw=cy;look.copy(hero.pos)};
at(main.x+5,main.z+6,main.y,.5);run(4);await shot_('20yard');
const b=stations.find(s=>s.id==='bench');at(b.x+1.2,b.z+1.4,b.y,.4);run(1.5);await shot_('21bench');UI.open('catalog');run(.3);await shot_('22catalog');UI.close();
const tr=stations.find(s=>s.id==='trade');at(tr.x+1,tr.z+1.2,tr.y,1.2);run(1);UI.open('trade');run(.3);await shot_('23trade');UI.close();sell('iron',300);at(main.x+4,main.z+4,main.y,.6);state.camPitch=.05;let k=0;if(window.Merchant)while(!(Merchant.leg&&Merchant.leg.stage>=2)&&k<80){run(.5);k++}else run(20);if(window.Merchant){const d=Merchant.deck;at(d.x+5,d.z+6,main.y,.75);}state.camPitch=-.05;run(1);await shot_('24sold');
S.clock=.8;run(1);at(main.x+7,main.z+8,main.y,.6);state.camPitch=.2;run(3);await shot_('25dusk');S.clock=.95;run(3);await shot_('26night');S.clock=.3;
hero.pos.set(main.x-20,main.y+45,main.z+60);hero.vel.set(0,0,-8);hero.grounded=false;look.copy(hero.pos);state.camYaw=0;run(.3);B(0,1);run(.05);B(0,0);run(.05);B(0,1);pad.axes[1]=-1;run(2.5);await shot_('27glide');pad.axes[1]=0;B(0,0);
o.push(says);return o
