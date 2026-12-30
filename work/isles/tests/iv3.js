window.IV=[
 ['warm',[0,40,60],[0,0,0],.3],
 ['glide-4',[-120,160,-60],[-168,132,-28],.3],
 ['glide-4-dusk',[-120,160,-60],[-168,132,-28],.8],
 ['glide-down',[-150,172,-10],[-90,120,-60],.3],
 ['frost-under',[-95,160,-20],[-112,186,-44],.3],
 ['frost-under-dusk',[-95,160,-20],[-112,186,-44],.8],
 ['frost-side',[-70,196,-60],[-112,186,-44],.3],
 ['frost-close',[-92,183,-30],[-112,180,-44],.3],
 ['crest-close',[-150,140,-45],[-168,128,-28],.3],
 ['home-low',[58,-6,30],[0,-4,0],.3],
 ['home-side',[75,8,-50],[20,2,-10],.3],
 ['reef-side',[-5,30,-40],[-34,22,-62],.3],
 ['belt-side',[-100,80,-80],[-135,84,-110],.3],
 ['steps',[30,14,-20],[21,8,-30],.3],
 ['far-1',[0,20,30],[-120,24,-190],.3],
 ['far-2',[-60,60,-60],[120,40,-230],.3],
 ['far-3',[-20,150,-20],[-300,136,-44],.3],
 ['far-4',[-260,215,-120],[-100,190,0],.3],
 ['far-5',[40,120,60],[-150,140,-40],.3],
 ['far-6',[-420,150,-150],[-250,135,-40],.3],
 ['far-4-dusk',[-260,215,-120],[-100,190,0],.8],
 ['night',[-120,160,-60],[-168,132,-28],.93],
];
setLevel(0,1);tap(0);run(.5);tap(0);run(3);tap(0);run(2);
const TAG=window.HELD&&HELD.isles?'b':'a';
const V=(window.IV!=='undefined'?IV:null)||[
 ['home-under',[62,-14,40],[0,-6,0],.3],
 ['home-side',[75,8,-50],[20,2,-10],.3],
 ['reef-glide',[-20,44,-20],[-34,24,-62],.3],
 ['belt-side',[-100,80,-80],[-135,84,-110],.3],
 ['crest-glide',[-120,160,-60],[-168,132,-28],.3],
 ['crest-under',[-150,112,-10],[-168,133,-28],.3],
 ['frost-under',[-95,160,-20],[-112,186,-44],.3],
 ['frost-side',[-70,196,-60],[-112,186,-44],.3],
 ['down-from-4',[-150,170,-20],[-20,10,-20],.3],
 ['far-1',[0,20,30],[-120,24,-190],.3],
 ['far-2',[-60,60,-60],[120,40,-230],.3],
 ['crest-dusk',[-120,160,-60],[-168,132,-28],.8],
 ['frost-side-dusk',[-70,196,-60],[-112,186,-44],.8],
];
const out=[];if(hero.root)hero.root.visible=false;
for(const [n,p,t,c] of V){S.clock=c;hero.pos.set(p[0],p[1],p[2]);hero.vel.set(0,0,0);run(.05);S.clock=c;hero.pos.set(p[0]-(t[0]-p[0])*.08,p[1]-4,p[2]-(t[2]-p[2])*.08);for(let k=0;k<3;k++){camera.position.set(p[0],p[1],p[2]);camera.lookAt(t[0],t[1],t[2]);camera.updateMatrixWorld();renderFrame();}
 let lo=[1e9,1e9];for(let k=0;k<4;k++){camera.position.set(p[0],p[1],p[2]);camera.lookAt(t[0],t[1],t[2]);camera.updateMatrixWorld();renderFrame();const r=renderer.info.render;if(r.calls<lo[1])lo=[r.triangles,r.calls]}
 out.push(n+' '+Math.round(lo[0]/1e3)+'k/'+lo[1]);await shotRaw('iv-'+n+'-'+TAG)}
return out;
