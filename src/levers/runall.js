const E=require('./exp.js');const MODEL=require('./model.json');const ST=E.ST;const REPS=+process.argv[2]||100;
const F=E.FULL;
const CONF={
 base:{a:null},
 review:{a:{review:F.review}},
 qa:{a:{qa:F.qa,po:F.po}},
 build:{a:{scope:F.scope,dev:F.dev}},
 support:{a:{sup:F.sup}},
 coord:{a:{coord1:F.coord1,coord2:F.coord2}},
 full:{a:F,free:true},
 partner:{a:F,free:true,M:{partnerMed:MODEL.M.partnerMed*.5}}
};
const DOSE=[0,.2,.4,.6,.8,1];
function cfg(c){const x=E.cfgFor(c.a,c.free);if(c.M)x.M=Object.assign({},x.M,c.M);return x}
const out={reps:REPS,conf:{},dose:[],hist:{}};
const LB=[];const NB=36,lo=Math.log10(0.05),hi=Math.log10(200);for(let i=0;i<=NB;i++)LB.push(lo+(hi-lo)*i/NB);
const bin=lt=>{const h=new Array(NB).fill(0);lt.forEach(v=>{const x=Math.log10(Math.max(v,0.0501));let i=Math.floor((x-lo)/(hi-lo)*NB);i=Math.max(0,Math.min(NB-1,i));h[i]++});return h};
for(const k in CONF){const runs=[];const H={};ST.forEach(s=>H[s]=new Array(NB).fill(0));const LG={};ST.forEach(s=>LG[s]=[0,0,0]);
  for(let r=0;r<REPS;r++){const o=E.one(cfg(CONF[k]),2000+r);const red={};ST.forEach(s=>{const x=o[s];red[s]={med:+x.med.toFixed(3),mean:+x.mean.toFixed(3),p90:+x.p90.toFixed(3),n:x.n,rework:+x.rework.toFixed(4),hrs:+x.hrsWk.toFixed(1),share:Object.fromEntries(Object.entries(x.share).map(([a,b])=>[a,+b.toFixed(4)]))};
     if(k==='base'||k==='full'||k==='partner'){const h=bin(x.lt);h.forEach((v,i)=>H[s][i]+=v)}x.lt.forEach(v=>{const l=Math.log(Math.max(v,1e-3));LG[s][0]++;LG[s][1]+=l;LG[s][2]+=l*l})});runs.push(red)}
  out.conf[k]=runs;if(k==='base'||k==='full'||k==='partner')out.hist[k]=H;
  out.lognorm=out.lognorm||{};out.lognorm[k]=Object.fromEntries(ST.map(s=>{const [n,a,b]=LG[s];const mu=a/n;return[s,{mu:+mu.toFixed(4),sigma:+Math.sqrt(b/n-mu*mu).toFixed(4),n}]}));
  console.error(k,'done')}
for(const d of DOSE){const a={};for(const k in F)a[k]=F[k]*d;const m=[];for(let r=0;r<Math.round(REPS/2);r++){const o=E.one(cfg({a:d?a:null}),3000+r);m.push(+o.Integrations.med.toFixed(3))}out.dose.push({d,m});console.error('dose',d)}
out.bins=LB.map(x=>+x.toFixed(4));
require('fs').writeFileSync('results.json',JSON.stringify(out));
