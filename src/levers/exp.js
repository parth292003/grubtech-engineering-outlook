const S=require('../simcore2.js');const MODEL=require('./model.json');const STAFF=require('./staff.json');
const ST=S.ST,WEEK=40,days=S.days;
const EVW=14,W=34,M0=14,M1=30;
const ALLA={"Integrations":true,"GC3":true,"Store apps":true,"Other":true,"Support":true};
const FULL={scope:.77,dev:.95,review:.7,qa:.7,po:.8,sup:.86,coord1:.5,coord2:1};
function cfgFor(auto,free){const c={M:MODEL.M,people:MODEL.people,weeks:W,ev:EVW};if(auto){c.auto=auto;c.areas=ALLA;if(free)c.free=STAFF.free}return c}
const q=(a,p)=>{const b=[...a].sort((x,y)=>x-y);const i=(b.length-1)*p,l=Math.floor(i);return b[l]+(b[Math.min(b.length-1,l+1)]-b[l])*(i-l)};
function one(cfg,seed){const R=S.run(Object.assign({},cfg,{seed}));const o={};
  ST.forEach(s=>{const L=R.done.filter(x=>x.s===s&&!x.tag&&x.t0>=M0*WEEK&&x.t0<M1*WEEK);const lt=L.map(x=>days(x.t1-x.t0));
    let wt={dev:0,review:0,qa:0,partner:0},wk=0,tot=0,rw=0;L.forEach(x=>{tot+=x.t1-x.t0;for(const k in x.wait)wt[k]=(wt[k]||0)+x.wait[k];for(const k in x.work)wk+=x.work[k];if(x.rounds)rw++});
    let hrs=0;R.ppl.forEach(p=>{for(let w=M0;w<M1;w++)hrs+=p.hrs[w][s]||0});
    o[s]={n:lt.length,med:q(lt,.5),mean:lt.reduce((a,b)=>a+b,0)/lt.length,p90:q(lt,.9),sd:Math.sqrt(lt.reduce((a,b)=>a+b*b,0)/lt.length-(lt.reduce((a,b)=>a+b,0)/lt.length)**2),
      share:{backlog:wt.dev/tot,review:wt.review/tot,qa:wt.qa/tot,partner:wt.partner/tot,work:wk/tot},rework:rw/L.length,hrsWk:hrs/(M1-M0),lt}});
  return o}
module.exports={one,cfgFor,FULL,ST,q};
if(require.main===module){const t=Date.now();const o=one(cfgFor(null),1);console.log(Date.now()-t,'ms',JSON.stringify(Object.fromEntries(ST.map(s=>[s,{n:o[s].n,med:o[s].med,mean:o[s].mean,p90:o[s].p90,share:o[s].share,rework:o[s].rework}]))));
const t2=Date.now();const a=one(cfgFor(FULL,true),1);console.log(Date.now()-t2,'ms',a.Integrations.med,a.Integrations.share)}
