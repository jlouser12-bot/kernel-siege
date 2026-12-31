module.exports=async({p})=>{console.log(await p.evaluate(()=>ML.map(x=>x.join(' ')).join('\n')));console.log('TL',TL.filter((_,i)=>i%3===0).map(x=>x[0]+':'+x[1]).join(' '));};
