window.NO_WARM=1;const errs=[];addEventListener('error',e=>errs.push(e.message));tap(0);run(.5);tap(0);run(1);setLevel(0,1);const o=[];for(const u of ['a_glider1','a_glider2','a_glider3','a_glider4'])S.up[u]=1;computeStats();
const body=(i,x,y,z)=>{const r=Math.hypot(x-i.x,z-i.z);const k=clamp(Math.pow(clamp((i.y-.6-y)/(i.depth*.85+1.5)),.87));return i.outline(Math.atan2(z-i.z,x-i.x))*Math.pow(1-k,.72)*.98+.35-r};
for(const v of vents){let hit=null;for(const i of islands)for(let y=v.y0;y<v.y1;y+=1){if(y>i.y+1||y<i.y-i.depth)continue;if(body(i,v.x,y,v.z)>-1.3){hit=i;break}}if(!hit)continue;
 /* come up it: start low in it on the open side, wings held, stick aims at the middle */
 let dx=v.x-hit.x,dz=v.z-hit.z,l=Math.hypot(dx,dz)||1;hero.pos.set(v.x+dx/l*1.5,v.y0+2,v.z+dz/l*1.5);hero.vel.set(0,2,0);hero.grounded=false;look.copy(hero.pos);let top=-99,t=0,inn=0;B(0,0);run(.05);B(0,1);run(.05);B(0,0);run(.05);B(0,1);
 while(t<9){const a=Math.atan2(v.x-hero.pos.x,v.z-hero.pos.z)+Math.PI-state.camYaw,far=Math.hypot(v.x-hero.pos.x,v.z-hero.pos.z);pad.axes[1]=far>.6?-Math.cos(a)*.7:0;pad.axes[0]=far>.6?-Math.sin(a)*.7:0;run(1/30);t+=1/30;top=Math.max(top,hero.pos.y);if(hero.pos.y>hit.y-hit.depth&&groundAt(hero.pos.x,hero.pos.z,hero.pos.y+.6)<-1000)inn=Math.max(inn,body(hit,hero.pos.x,hero.pos.y,hero.pos.z));if(hero.grounded||state.falling)break}
 pad.axes[0]=pad.axes[1]=0;B(0,0);let q=0;while(state.falling&&q++<200)run(.05);o.push(Object.keys(ISLES).find(k=>ISLES[k]===hit)+' y '+v.y0.toFixed(0)+'..'+v.y1.toFixed(0)+' top '+top.toFixed(1)+' in '+t.toFixed(1)+'s deep '+inn.toFixed(1)+(hero.grounded?' stood':''))}
/* the pit on belt1 */
return {errs,n:o.length,o}
