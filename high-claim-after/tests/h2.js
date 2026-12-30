// the shore bell, falling off, a reload in the middle of a trip, things carried along, the catalogue row, Maren
const o={}; setLevel(0,1); S.clock=.4; toast=()=>{}; quick(5); const st=id=>stations.find(s=>s.id===id);
// carried: a bundle, a drum
const b=town.toW(5,town.ht(5,1),1); S.bundle={x:b.x,y:b.y,z:b.z,items:{stone:3}}; stand(3,0); run(.3); const l0=[hero.pos.distanceTo(town.pos),Math.hypot(S.bundle.x-town.pos.x,S.bundle.z-town.pos.z)]; town.sail(2); run(9); const mid=town.pos.toArray(); const js=JSON.stringify(S); o.mid=[town.trip&&town.trip.s, town.aboard]; o.carry=[l0,hero.pos.distanceTo(town.pos),S.bundle&&Math.hypot(S.bundle.x-town.pos.x,S.bundle.z-town.pos.z)];
startGame(JSON.parse(js)); run(1); o.reload=[S.town.at,town.pos.toArray(),town.aboard,hero.grounded,Pos()]; 
// fall
hero.pos.copy(town.toW(24,3,6)); hero.vel.set(0,0,0); let n=0; run(.2); while(n++<200&&!(hero.grounded&&!state.falling)) run(.2); o.fall=[n*.2,Pos(),town.aboard,hero.pos.distanceTo(town.pos)];
// home bell
put(-20,16); run(1); const s=st('townbell'); o.bell=[s.hidden(),s.x,s.y,s.z,s.prompt()]; put(s.x+.9,s.z+.2); run(.2); tap(2); run(.2); o.trip=!!town.trip; cam(Math.atan2(hero.pos.x+36,hero.pos.z-36),.12,9); run(4); await shot('b0'); let k=0; while(town.trip&&k++<120) run(.5); o.came=[k*.5,S.town.at]; run(2.5); await shot('b1');
// walk the plank up
const g=town.gang; const A=town.toW(16.9+g.len+.6,0,0), Z=town.toW(12,0,0); put(A.x,A.z); const yw=Math.atan2(-(Z.x-A.x),-(Z.z-A.z)); state.camYaw=yw; pad.axes[1]=-1; run(3); pad.axes[1]=0; run(.3); o.walk=[Pos(),town.aboard,hero.grounded];
UI.open('bench'); run(.2); const u=UPGRADES.find(q=>q.id==='g_city'); o.row=[u.name,u.locked,u.desc,JSON.stringify(u.mats),u.coin]; UI.close(); o.maren=MAREN[3]; return o;
