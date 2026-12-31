const {PNG}=(()=>{try{return require('pngjs')}catch{return{}}})();
module.exports=async({p,shot})=>{const a=process.env.A;await p.evaluate(()=>{setLevel(0,.5);tap(0);run(2);if(state.panel)UI.close();});await p.waitForTimeout(2500);
const s=async n=>shot('arm'+a+'_'+n);await s('play');for(const m of ['pack','catalog','pause']){await p.evaluate(m=>UI.open(m),m);await p.waitForTimeout(3500);await s(m);await p.evaluate(()=>UI.close());await p.waitForTimeout(300);}
console.log(JSON.stringify(await p.evaluate(()=>[RunLog.cur.arm,window.ARM_BUF,document.documentElement.className,RunLog.sample(),renderer.getContext().getError(),RunLog.cur.errs])));};
