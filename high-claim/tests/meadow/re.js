setLevel(0,1);const gl=renderer.getContext();const PC=document.createElement('canvas');
const grab=n=>{renderFrame();if(!n)return;const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);PC.width=w;PC.height=h;const x=PC.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;x.putImageData(im,0,0);window['P_'+n]=PC.toDataURL('image/png');(window.PICS=window.PICS||[]).push(n);};
for(let f=0;f<60;f++){advance(1/60);renderFrame();}tap(0);run(.5);tap(0);run(1);if(state.panel)UI.close();
const I=ISLES.reef1;hero.pos.set(I.x,0,I.z);hero.pos.y=groundAt(I.x,I.z,I.y+14)+.02;hero.vel.set(0,0,0);hero.grounded=true;look.copy(hero.pos);run(1.2);for(let i=0;i<12;i++){advance(1/60);renderFrame();}
P.uFrame.value=0;grab();grab('reef_1');window.NO_MEADOW=1;P.uFrame.value=0;grab();grab('reef_0');return 1;
