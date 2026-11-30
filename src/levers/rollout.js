/* Rollout, bottleneck, risk and operations experiments. node rollout.js 100 -> results2.json */
const S=require('../simcore2.js');const MODEL=require('./model.json');const STAFF=require('./staff.json');
const ST=S.ST,WEEK=40,days=S.days,REPS=+process.argv[2]||100;
const F={scope:.77,dev:.95,review:.7,qa:.7,po:.8,sup:.86,coord1:.5,coord2:1};
const pick=ks=>Object.fromEntries(ks.map(k=>[k,F[k]]));
const QA=pick(["qa","po"]),RV=pick(["review"]),DR=pick(["scope","dev"]),CO=pick(["coord1","coord2"]),SU=pick(["sup"]);
const half=Object.fromEntries(Object.entries(F).map(([k,v])=>[k,v*.5]));
const q=(a,p)=>{const b=[...a].sort((x,y)=>x-y);if(!b.length)return null;const i=(b.length-1)*p,l=Math.floor(i);return b[l]+(b[Math.min(b.length-1,l+1)]-b[l])*(i-l)};
const T0=14;
/* ---------- rollout plans: factory work starts week 14, stages every 6 weeks ---------- */
const PLANS={
 today:[],
 bigbang:[{week:14,s:"*",lv:F}],
 integrations_first:[{week:14,s:"Integrations",lv:F},{week:20,s:"GC3",lv:F},{week:26,s:["Store apps","Other","Support"],lv:F}],
 overloaded_first:[{week:14,s:["Store apps","Other"],lv:F},{week:20,s:"Integrations",lv:F},{week:26,s:["GC3","Support"],lv:F}],
 tests_first:[{week:14,s:"*",lv:QA},{week:20,s:"*",lv:RV},{week:26,s:"*",lv:Object.assign({},DR,CO,SU)}],
 drafting_first:[{week:14,s:"*",lv:DR},{week:20,s:"*",lv:QA},{week:26,s:"*",lv:Object.assign({},RV,CO,SU)}],
 time_first:[{week:14,s:"*",lv:Object.assign({},CO,SU)},{week:20,s:"*",lv:Object.assign({},QA,RV)},{week:26,s:"*",lv:DR}],
 pilot_then_all:[{week:14,s:"Integrations",lv:half},{week:20,s:"*",lv:F}],
 flow_by_team:[{week:14,s:"*",lv:CO},{week:14,s:"Integrations",lv:F},{week:20,s:["Store apps","Other"],lv:F},{week:26,s:["GC3","Support"],lv:F}]
};
function runPlan(sched,seed,extra){const c=Object.assign({M:MODEL.M,people:MODEL.people,weeks:40,ev:T0,seed,sched,keepAll:true},extra||{});const R=S.run(c);
  const o={reqDays:0,n:0,team:{},wk:{}};
  const lt=x=>days((x.t1!=null?x.t1:R.T)-x.t0);/* open tickets count up to the end of the run (censored) */
  ST.forEach(s=>{const L=R.made.filter(x=>x.s===s&&!x.tag&&x.t0>=T0*WEEK&&x.t0<34*WEEK);
    const w1=L.filter(x=>x.t0<27*WEEK).map(lt),w2=L.filter(x=>x.t0>=27*WEEK).map(lt);
    o.reqDays+=L.reduce((a,x)=>a+lt(x),0);o.n+=L.length;o.open=(o.open||0)+L.filter(x=>x.t1==null).length;
    let hrs=0;R.ppl.forEach(p=>{for(let w=T0;w<34;w++)hrs+=p.hrs[w][s]||0});
    let rw=0;L.forEach(x=>{if(x.wait.review)rw+=x.wait.review});
    o.team[s]={m1:q(w1,.5),m2:q(w2,.5),p90:q(L.map(lt),.9),hrs:hrs/20,revWait:days(rw/Math.max(1,L.length))}});
  /* weekly median of integration + all requests by creation week */
  for(let w=T0-2;w<34;w++){const L=R.made.filter(x=>!x.tag&&x.s!=="Support"&&Math.floor(x.t0/WEEK)===w).map(lt);o.wk[w]=q(L,.5)}
  return o}
/* ---------- steady-state experiments (factory from week 14, measure requests created 14-30) ---------- */
const ALL={"Integrations":true,"GC3":true,"Store apps":true,"Other":true,"Support":true};
function sene(t){let r=0;if(/Architect/.test(t))r+=3;if(/^Sr /.test(t))r+=2;else if(!/^Assoc /.test(t))r+=1;if(/part-time/.test(t))r-=5;return r}
const isRev=t=>/Architect|Technical Lead|Software Engineer|Site Reliability|QA Lead|Quality Assurance/.test(t)&&!/Assoc Software Engineer|^Software Engineer/.test(t);
function revPool(k){const out=[];ST.forEach(s=>{const c=MODEL.people.map((p,i)=>({i,p})).filter(x=>x.p.z===s&&isRev(x.p.title||"")).sort((a,b)=>sene(b.p.title)-sene(a.p.title));(k==="all"?c:c.slice(0,k)).forEach(x=>out.push(x.i))});return out}
function steady(extra,seed,auto){const c=Object.assign({M:MODEL.M,people:MODEL.people,weeks:34,ev:14,seed},auto===false?{}:{auto:auto||F,areas:ALL},extra||{});
  if(extra&&extra.M)c.M=Object.assign({},MODEL.M,extra.M);const R=S.run(c);const o={team:{},wk:{}};
  ST.forEach(s=>{const L=R.done.filter(x=>x.s===s&&!x.tag&&x.t0>=14*WEEK&&x.t0<30*WEEK);const lt=L.map(x=>days(x.t1-x.t0));let tot=0,wt={};
    L.forEach(x=>{tot+=x.t1-x.t0;for(const k in x.wait)wt[k]=(wt[k]||0)+x.wait[k]});let hrs=0;R.ppl.forEach(p=>{for(let w=14;w<30;w++)hrs+=p.hrs[w][s]||0});
    o.team[s]={med:q(lt,.5),p90:q(lt,.9),n:lt.length,share:Object.fromEntries(Object.entries(wt).map(([k,v])=>[k,v/tot])),hrs:hrs/16,rework:L.filter(x=>x.rounds).length/Math.max(1,L.length)}});
  for(let w=12;w<30;w++){const L=R.done.filter(x=>!x.tag&&x.s==="Integrations"&&Math.floor(x.t0/WEEK)===w).map(x=>days(x.t1-x.t0));o.wk[w]=q(L,.5)}
  return o}
const mult=x=>({mult:ST.map(s=>({s,from:14,to:34,x}))});
const EXP={
 base:[{},false], full:[{}],
 /* growth: same team, more work */
 grow125_today:[mult(1.25),false],grow15_today:[mult(1.5),false],
 grow15:[mult(1.5)],grow2:[mult(2)],grow25:[mult(2.5)],grow3:[mult(3)],grow4:[mult(4)],
 /* reviewers: only senior engineers may approve factory work */
 rev1:[{rev:revPool(1)}],rev2:[{rev:revPool(2)}],rev3:[{rev:revPool(3)}],revAll:[{rev:revPool("all")}],
 rev2_grow2:[Object.assign({rev:revPool(2)},mult(2))],revAll_grow2:[Object.assign({rev:revPool("all")},mult(2))],
 /* partner */
 partner05:[{M:{partnerMed:MODEL.M.partnerMed*.5}}],partner15:[{M:{partnerMed:MODEL.M.partnerMed*1.5}}],partner2:[{M:{partnerMed:MODEL.M.partnerMed*2}}],
 /* what can go wrong */
 halfStrength:[{},null,half],
 trust:[{trust:{m:3,weeks:12,from:14}}],
 rework15:[{fq:1.5}],rework2:[{fq:2}],rework3:[{fq:3}],
 outage:[{facDown:[18,20]}],
 surge_today:[{mult:[{s:"Support",from:18,to:22,x:3}]},false],surge:[{mult:[{s:"Support",from:18,to:22,x:3}]}],
 pessimistic:[{trust:{m:3,weeks:12,from:14},fq:1.5,M:{partnerMed:MODEL.M.partnerMed*1.5}},null,half],
 /* operations improvements */
 finish_today:[{finishFirst:true},false],finish:[{finishFirst:true}],
 finish_rev2:[{finishFirst:true,rev:revPool(2)}],
 finish_partner:[{finishFirst:true,M:{partnerMed:MODEL.M.partnerMed*.5}}]
};
const out={reps:REPS,plans:{},exp:{},pools:{rev1:revPool(1).length,rev2:revPool(2).length,rev3:revPool(3).length,revAll:revPool("all").length}};
const t=Date.now();
for(const k in PLANS){out.plans[k]=[];for(let r=0;r<REPS;r++)out.plans[k].push(runPlan(PLANS[k],5000+r));console.error(k,((Date.now()-t)/1000).toFixed(0)+'s')}
if(process.argv[3]!=='plans')for(const k in EXP){const [ex,au,lv]=EXP[k];out.exp[k]=[];for(let r=0;r<REPS;r++)out.exp[k].push(steady(ex,6000+r,au===false?false:(lv||F)));console.error(k,((Date.now()-t)/1000).toFixed(0)+'s')}
require('fs').writeFileSync('results2.json',JSON.stringify(out));
