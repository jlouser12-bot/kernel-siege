setLevel(0,1);tap(0);run(.5);tap(0);run(1);document.querySelectorAll('body > *:not(canvas)').forEach(e=>{if(!e.querySelector('canvas'))e.style.visibility='hidden'});
const TAG=CLOUDSEA&&CLOUDSEA.on?'B':'A',res={};const gl=renderer.getContext();const W=960,H=540;
const grab=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');renderFrame();x.drawImage(renderer.domElement,0,0,W,H);const d=x.getImageData(0,0,W,H).data,o=new Float32Array(W*H);for(let i=0;i<o.length;i++)o[i]=d[i*4]*.3+d[i*4+1]*.6+d[i*4+2]*.1;return o};
for(const [n,k,c,x,y,z,yaw,pitch] of [['s4','crest1',.4,-160,150,-60,-2.2,.28],['s5','frost1',.4,-60,195,-250,3.0,.33],['s5dusk','frost1',.8,-60,195,-250,-2.2,.25],['s2','reef1',.4,-60,45,-90,-2.4,.12],['low','shoal1',.4,250,-30,120,.7,.1]])for(const mode of ['turn','glide','still']){
const I=ISLES[k];hero.pos.set(I.x,I.y+2,I.z);S.clock=c;for(let i=0;i<4;i++){hero.pos.set(I.x,I.y+2,I.z);hero.vel.set(0,0,0);advance(1/60)}
S.clock=c;applyLook();MOODS.over&&MOODS.over();for(const o of scene.children)if(o!==seaMesh&&o.name!=="cloudheap"&&o!==sky&&!o.isLight)o.visible=false;const f=[];const t0=U.uTime.value;
for(let q=0;q<7;q++){U.uTime.value=t0+q/60;const s=mode=='glide'?q*.3:0,yy=yaw+(mode=='turn'?q*.012:0);const X=x+Math.sin(yaw)*s,Z=z+Math.cos(yaw)*s,Y=y-s*.15;camera.position.set(X,Y,Z);camera.lookAt(X+Math.sin(yy)*Math.cos(pitch)*50,Y-Math.sin(pitch)*50,Z+Math.cos(yy)*Math.cos(pitch)*50);camera.updateMatrixWorld();f.push(grab())}
let e=0,m=0,cnt=0,sp=0;for(let q=1;q<6;q++)for(let i=0;i<W*H;i++){const v=Math.abs(f[q][i]-(f[q-1][i]+f[q+1][i])/2);e+=v;cnt++;if(v>6)sp++}
let g=0;for(let i=0;i<W*H-1;i++)g+=Math.abs(f[3][i]-f[3][i+1]);res[n+' '+mode]=[+(e/cnt).toFixed(3),'over6: '+(sp/cnt*1e4).toFixed(1)+'/10k','detail '+(g/W/H).toFixed(2)].join(' ')}
return res
