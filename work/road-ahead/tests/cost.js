setLevel(0,1); window.HELD=window.HELD||{};
const m=()=>{let b=[1e9,1e9];for(let i=0;i<14;i++){run(1/60);renderFrame();if(i>5){const r=renderer.info.render;b=[Math.min(b[0],r.triangles),Math.min(b[1],r.calls)];}}return b;};
for(const [n,x,y,z] of [['home',2,3,4],['east',191.5,199.5,16.3],['north',ruinN.I[4].x,ruinN.I[4].y+2,ruinN.I[4].z],['down',ruinD.SH.x+1,ruinD.heavy.y0+1,ruinD.SH.z],['ember',309,281,-51]]){stand(x,groundAt(x,z,y+3)>-100?groundAt(x,z,y+3):y,z);state.camYaw=.6;state.camPitch=.2;run(.5);const r=m();state.camYaw=3.7;run(.3);o[n]=[r,m()];}
return o;
