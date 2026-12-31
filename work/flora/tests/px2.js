{let s=7;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
setLevel(0,1);tap(0);run(.5);tap(0);run(2);for(const [i,x,z,y,c] of [[0,4,14,0,.35],[1,7,-2,2.2,.35],[2,4,10,0,.93]]){S.clock=c;put(x,z);state.camYaw=y;state.camPitch=.25;run(1.5);S.clock=c;run(.02);renderFrame();await shot('px'+(FLORA?1:0)+i)}
