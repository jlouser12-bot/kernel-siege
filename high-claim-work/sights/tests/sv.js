tap(0);run(.5);tap(0);run(4);put(-14,10);S.clock=.35;sights.begin('cranes');for(let i=0;i<8000&&sights.on;i++){state.t+=1/30;sights.step(state.t,1/30);}
S.sights=S.sights||{};run(1);console.log('SAVEJSON'+JSON.stringify(S));return {s:S.sights,err:sights.err,up:Object.keys(S.up||{}).length};
