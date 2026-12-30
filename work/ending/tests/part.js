// a half-wound spring survives leaving and coming back; the older build reads the same save
buy(1);const A=st('anchor');place(A.x-q.x,A.z-q.z);run(.3);tap(2);run(2.2);tap(2);run(.6);pad.axes[1]=-1;run(9);pad.axes[1]=0;tap(2);run(.3);return {raw:JSON.stringify(S),wind:S.quiet.wind};
