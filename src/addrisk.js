const S=require('./simcore2.js');const MD=require('./model.json'),K=require('./keeta.json');const {SC,AUTO}=require('./scenedefs.js')(K,14);
const fs=require('fs');const RES=JSON.parse(fs.readFileSync('res.json'));const SEEDS=JSON.parse(fs.readFileSync('seeds.json'));
const base={M:MD.M,people:MD.people,weeks:34,ev:14};const days=S.days;
for(const sc of SC.filter(x=>x.kind==="factory")){const cf={today:Object.assign({},base,sc.today),auto:Object.assign({},base,AUTO,sc.today,sc.auto||{})};
  const o={};const per={today:[],auto:[]};
  for(const side of ["today","auto"]){const B=S.batch(cf[side],12);o[side]={proj:null,win:Object.fromEntries(S.ST.map(s=>[s,+B.win[s].med.toFixed(2)])),median:Object.fromEntries(S.ST.map(s=>[s,B.median[s]]))};
    for(let r=0;r<12;r++){const R=S.run(Object.assign({},cf[side],{seed:1000+r}));const L=R.done.filter(x=>x.s==="Integrations"&&!x.tag&&x.t0>=14*40&&x.t0<24*40).map(x=>days(x.t1-x.t0)).sort((a,b)=>a-b);per[side].push(L[L.length>>1])}}
  let best=0,be=1e9;for(let r=0;r<12;r++){const e=Math.abs(per.today[r]-o.today.win.Integrations)/o.today.win.Integrations+Math.abs(per.auto[r]-o.auto.win.Integrations)/o.auto.win.Integrations;if(e<be){be=e;best=r}}
  RES.sc[sc.id]=o;SEEDS[sc.id]={today:1000+best,auto:1000+best};console.log(sc.id,o.today.win.Integrations,o.auto.win.Integrations,'seed',1000+best,per.today[best].toFixed(2),per.auto[best].toFixed(2))}
fs.writeFileSync('res.json',JSON.stringify(RES));fs.writeFileSync('seeds.json',JSON.stringify(SEEDS));
