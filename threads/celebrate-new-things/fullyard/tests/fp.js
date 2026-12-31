window.NO_WARM=1;tap(0);run(.5);tap(0);run(14);setLevel(0,1);
const pts=[[4,9,0],[4,9,3.14],[-7,0,1.57],[12,6,-1.2],[-12,6,2.2],[0,-12,.4]];let n=0;for(const c of [.3,.88]){S.clock=c;for(const [x,z,y] of pts){put(HOME.x+x,HOME.z+z);state.camYaw=y+Math.PI;state.camPitch=.22;hero.yaw=y;run(.7);renderFrame();run(1/60);await shot('fp_'+(c>.5?'n':'d')+n++)}}
return 1
