document.getElementById('qtoasts').style.visibility='hidden'; const pics=async(n)=>{let t=0;while(!L6.inMoment&&t<12){run(.1);t+=.1;}o[n]=[+t.toFixed(1),!!L6.inMoment];run(3.6);for(let q=0;q<6;q++){run(1/60);renderFrame();}o[n].push([ruinS.Q[7].x,ruinS.Q[7].z].map(Math.round),Pos());await shot("m_"+n);if(window.EXTRA)for(let q=0;q<3;q++){run(.33);await shot("x_"+n+q);};tap(0);run(2.5);o[n].push(state.panel,!!L6.inMoment);};
const which=WHICH;
if(which.includes('e')){const E=ruinE.E();E.w=7;const I=ruinE.I[7],b=ruinE.boat;run(.5);stand(b.x,b.y,b.z);run(1);await pics('e');}
if(which.includes('n')){const N=ruinN.N();for(let k=1;k<=6;k++)N['p'+k]=1;goto('orrery');use('orrery');for(let i=0;i<3;i++)use('crank2');for(let i=0;i<4;i++)if(!N.done)use('crank1');goto('crank1');await pics('n');}
if(which.includes('s')){const sv=ruinS.Sv();Object.assign(sv,{wake:1,at:7,reach:7,j2:1,j3:1,j4:1,j5:1,j6:1});ruinS.g.s=ruinS.g.tgt=ruinS.cum[7];run(4);goto('smount');use('smount');await pics('s');}
if(which.includes('d')){const sv=ruinD.Sv();for(const k of ['hop','g1','g2','g3','g4','g5'])sv[k]=1;sv.at=6;ruinD.c.tgt=6;ruinD.c.y=ruinD.stops[6].y;goto('danchor');use('danchor');await pics('d');}
if(which.includes('w')){const sv=emberW.Sv();for(let k=1;k<=6;k++)sv['m'+k]=1;sv.at=6;emberW.c.s=emberW.stopS[6];run(.5);stand(emberW.deck.x,emberW.deck.y,emberW.deck.z);run(.3);use('wfwd');await pics('w');}
if(which.includes('g')){const sv=emberE.Sv();for(let k=1;k<=6;k++)sv['b'+k]=1;run(1);const s=st('epipe6a');stand(s.x,s.y,s.z);run(.3);use('epipe6a');await pics('g');}
if(which.includes('c')){const sv=emberS.Sv();for(let k=1;k<=6;k++)sv['q'+k]=1;run(5);goto('scald');use('scald');await pics('c');}
o.errs=errs;return o;
