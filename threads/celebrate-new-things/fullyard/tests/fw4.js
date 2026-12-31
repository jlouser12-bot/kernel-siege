const errs=[];addEventListener('error',e=>errs.push(e.message));window.NO_WARM=1;tap(0);run(.5);tap(0);run(14);setLevel(0,1);S.clock=.3;const o={};
const av=()=>{let t=0,c=0;for(let i=0;i<8;i++){run(1/60);renderFrame();t+=renderer.info.render.triangles;c+=renderer.info.render.calls}return [c/8|0,t/8000|0]};
/* where he can walk: flood from the workshop, .4 m steps, body .3 m, step up .5 */
const g=.4,N=130,X0=HOME.x-26,Z0=HOME.z-26,C0=colliders.filter(c=>Math.hypot(c.x-HOME.x,c.z-HOME.z)<45),H=new Float32Array(N*N).fill(-1e4),seen=new Uint8Array(N*N);
const blocked=(x,z,y)=>C0.some(c=>(x-c.x)**2+(z-c.z)**2<(c.r+.28)**2&&y<c.y1&&y>c.y0-1);
const q=[];let sx,sz;for(let r=3;r<12&&sx===undefined;r++)for(let a=0;a<6.28;a+=.4){const x=HOME.x+Math.sin(a)*r,z=HOME.z+Math.cos(a)*r,y=groundAt(x,z,99);if(!blocked(x,z,y)&&!blocked(x+.6,z,y)&&!blocked(x,z+.6,y)&&!blocked(x-.6,z,y)){sx=x;sz=z;break}}{const x=sx,z=sz,i=Math.round((x-X0)/g),j=Math.round((z-Z0)/g);H[j*N+i]=groundAt(x,z,99);seen[j*N+i]=1;q.push([i,j])}
while(q.length){const [i,j]=q.pop(),h=H[j*N+i];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=N||v>=N||seen[v*N+u])continue;const x=X0+u*g,z=Z0+v*g,y=groundAt(x,z,h+1);if(y<-999||Math.abs(y-h)>.5||blocked(x,z,y))continue;seen[v*N+u]=1;H[v*N+u]=y;q.push([u,v])}}
let land=0,walk=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=X0+i*g,z=Z0+j*g;if(main.at(x,z)>-99){land++;walk+=seen[j*N+i]}}o.walk=[walk,land];
/* X at each station: at every reachable cell in reach, facing it */
o.x=[];const vis=stations.filter(s=>!(s.hidden&&s.hidden())&&Math.hypot(s.x-HOME.x,s.z-HOME.z)<27&&s.id!=='gpet'&&s.id!=='cloudline'&&s.x<1e8);
for(const s of vis){let n=0,win=0,lose={};for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(!seen[j*N+i])continue;const x=X0+i*g,z=Z0+j*g,y=H[j*N+i],d=Math.hypot(x-s.x,z-s.z);if(d>s.r||Math.abs((s.y??y)-y)>=3)continue;n++;hero.pos.set(x,y,z);hero.grounded=true;hero.yaw=Math.atan2(s.x-x,s.z-z);state.t+=1;const b=BESTX.pick();state.t+=1;const b2=BESTX.pick();if(b2===s)win++;else lose[b2?b2.id:'-']=(lose[b2?b2.id:'-']||0)+1}if(n<6||win/n<.75)o.x.push([s.id,s.name,+(s.x-HOME.x).toFixed(1),+(s.z-HOME.z).toFixed(1),n,win,JSON.stringify(lose)].join(' '))}
o.ns=vis.length;o.errs=errs;
/* map */ let m='';for(let j=0;j<N;j+=2){for(let i=0;i<N;i+=2){const x=X0+i*g,z=Z0+j*g;m+=main.at(x,z)<-99?' ':seen[j*N+i]?'.':'#'}m+='\n'}console.log(m);
return o
