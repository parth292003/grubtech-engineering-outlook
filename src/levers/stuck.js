/* What if the roll-out gets stuck? Problems applied to the "overloaded teams first" plan. node stuck.js 100 -> stuck.json */
const S=require('../simcore2.js'),MODEL=require('./model.json');const ST=S.ST,WEEK=40,days=S.days,REPS=+process.argv[2]||100;
const F={scope:.77,dev:.95,review:.7,qa:.7,po:.8,sup:.86,coord1:.5,coord2:1};
const PAY=139941,RATE=PAY/66/160; /* $ per engineer hour: monthly pay / people / 160 h, as on the dashboard */
const plan=(i2,i3)=>[{week:14,s:["Store apps","Other"],lv:F},{week:i2,s:"Integrations",lv:F},{week:i3,s:["GC3","Support"],lv:F}];
const SCN={
 plan:{sched:plan(20,26)},
 today:{sched:[]},
 partner:{sched:plan(20,26),partnerX:2,partnerFrom:14,partnerTo:26},
 approvers:{sched:plan(20,26),rev:[25,6,0,26],revUntil:26},
 down:{sched:plan(20,26),facDown:[20,22]},
 slip:{sched:plan(26,32)},
 leads:{sched:plan(20,26),leave:[{i:25,week:14},{i:26,week:14}]},
 trust:{sched:plan(20,26),trust:{m:3,weeks:12,from:14}},
 rework:{sched:plan(20,26),fq:2},
 surge:{sched:plan(20,26),mult:[{s:"Support",from:18,to:22,x:3}]}
};
const q=(a,p)=>{const b=[...a].sort((x,y)=>x-y);if(!b.length)return null;const i=(b.length-1)*p,l=Math.floor(i);return b[l]+(b[Math.min(b.length-1,l+1)]-b[l])*(i-l)};
function one(c,seed){const R=S.run(Object.assign({M:MODEL.M,people:MODEL.people,weeks:40,ev:14,seed,keepAll:true},c));const lt=x=>days((x.t1!=null?x.t1:R.T)-x.t0);
 const o={reqDays:0,hrs:0,m1:{},open:0};
 ST.forEach(s=>{const L=R.made.filter(x=>x.s===s&&!x.tag&&x.t0>=14*WEEK&&x.t0<34*WEEK);o.reqDays+=L.reduce((a,x)=>a+lt(x),0);o.open+=L.filter(x=>x.t1==null).length;
   o.m1[s]=q(L.filter(x=>x.t0<27*WEEK).map(lt),.5)});
 R.ppl.forEach(p=>{for(let w=14;w<34;w++)for(const s in p.hrs[w])o.hrs+=p.hrs[w][s]});return o}
const out={reps:REPS,rate:RATE,runs:{}};const t0=Date.now();
for(const k in SCN){out.runs[k]=[];for(let r=0;r<REPS;r++)out.runs[k].push(one(SCN[k],5000+r));console.error(k,((Date.now()-t0)/1000).toFixed(0)+'s')}
require('fs').writeFileSync('stuck_runs.json',JSON.stringify(out));
