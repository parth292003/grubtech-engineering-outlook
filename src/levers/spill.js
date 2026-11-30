/* Spill-over: automate only store apps + platform; how do integrations and GC3 change? node spill.js 100 */
const S=require('../simcore2.js'),M=require('./model.json');const F={scope:.77,dev:.95,review:.7,qa:.7,po:.8,sup:.86,coord1:.5,coord2:1};
const N=+process.argv[2]||100,q=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]},o={};
for(const [k,sch] of [['today',[]],['overloaded',[{week:14,s:['Store apps','Other'],lv:F}]]]){const v={Int:[],GC3:[]};
 for(let r=0;r<N;r++){const R=S.run({M:M.M,people:M.people,weeks:40,ev:14,seed:5000+r,sched:sch,keepAll:true});
  for(const [n,s] of [['Int','Integrations'],['GC3','GC3']])v[n].push(q(R.made.filter(x=>x.s===s&&!x.tag&&x.t0>=14*40&&x.t0<20*40).map(x=>S.days((x.t1||R.T)-x.t0))))}
 o[k]={Int:+(v.Int.reduce((a,b)=>a+b)/N).toFixed(2),GC3:+(v.GC3.reduce((a,b)=>a+b)/N).toFixed(2)}}
console.log(JSON.stringify(o));require('fs').writeFileSync('spill.json',JSON.stringify(o));
