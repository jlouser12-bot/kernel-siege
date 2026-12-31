// a pretend account: window.CL = {doc: {main, backup, start}, delay, mode}
(()=>{const st=()=>JSON.parse(localStorage.getItem('T.cloud')||'{}'),put=o=>localStorage.setItem('T.cloud',JSON.stringify(o));
const C=window.CL=Object.assign({delay:300,cacheFirst:0,hang:0,fail:0,sets:[],gets:0},JSON.parse(localStorage.getItem('T.opt')||'{}'));C.st=st;C.put=put;
const w=ms=>new Promise(r=>setTimeout(r,ms));
const doc=k=>({async get(){C.gets++;await w(C.delay);if(C.fail)throw{code:'unavailable'};if(C.cacheFirst>0){C.cacheFirst--;return{exists:false,data(){},metadata:{fromCache:true}};}const d=st()[k];return{exists:!!d,data:()=>d,metadata:{fromCache:false}};},
 async set(v){if(C.hang)return new Promise(()=>{});await w(C.delay);if(C.fail)throw{code:'unavailable'};const o=st();o[k]=v;put(o);C.sets.push([k,Math.round(v.save.playtime)]);}});
window.claude={use:async n=>{await w(C.delay);return n==='db'?{doc:p=>doc(p.split('/').pop())}:{id:async()=>'u1'};}};})();
