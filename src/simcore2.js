/* GrubTech engineering discrete event simulation (browser + node).
   Time in working hours (40 h week). Lead times reported in calendar days (x 7/5 / 8). */
function SIMCORE(){
const WEEK=40, ST=["Integrations","GC3","Store apps","Support","Other"];
const days=wh=>wh/8*7/5;
function rng(seed){let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(R){let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
/* binary heap */
function Heap(){const a=[];return{push(x){a.push(x);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p][0]<=a[i][0]&&!(a[p][0]===a[i][0]&&a[p][1]>a[i][1]))break;[a[p],a[i]]=[a[i],a[p]];i=p}},
 pop(){const top=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let m=i;const L=2*i+1,R=L+1;if(L<a.length&&(a[L][0]<a[m][0]||(a[L][0]===a[m][0]&&a[L][1]<a[m][1])))m=L;if(R<a.length&&(a[R][0]<a[m][0]||(a[R][0]===a[m][0]&&a[R][1]<a[m][1])))m=R;if(m===i)break;[a[m],a[i]]=[a[i],a[m]];i=m}}return top},get size(){return a.length}}}
/* cfg: {M (model params), people:[{z,share}], seed, weeks, warm, ev (event week), auto:{scope,dev,review,qa,po,sup,coord}, areas:{stream:bool}, spike, delta:{stream:int}, pull:int} */
function run(cfg){
  const P=cfg.M, R=rng(cfg.seed), T=cfg.weeks*WEEK, EV=cfg.ev*WEEK, A=cfg.auto||{}, areas=cfg.areas||{};
  const FA=(cfg.facAt!=null?cfg.facAt:cfg.ev)*WEEK;
  const coordFree=(A.coord1||0)*.10+(A.coord2||0)*.05;
  const SCH=cfg.sched||null,DOWN=cfg.facDown||null,TRUST=cfg.trust||null,FQ=cfg.fq||1,REV=cfg.rev?new Set(cfg.rev):null,FF=!!cfg.finishFirst;
  const down=t=>DOWN&&t>=DOWN[0]*WEEK&&t<DOWN[1]*WEEK;
  const aCache={};
  function aAt(s,t){if(down(t))return null;if(!SCH)return isFac(s,t)?A:null;const wk=Math.floor(t/WEEK),key=s+wk;if(key in aCache)return aCache[key];
    let o=null;for(const e of SCH)if(e.week*WEEK<=t&&(e.s==="*"||e.s===s||(Array.isArray(e.s)&&e.s.includes(s)))){o=Object.assign(o||{},e.lv)}
    return aCache[key]=o}
  function coordAt(t){if(down(t))return 0;if(!SCH)return t>=FA?coordFree:0;let c1=0,c2=0;for(const e of SCH)if(e.week*WEEK<=t){if(e.lv.coord1!=null)c1=e.lv.coord1;if(e.lv.coord2!=null)c2=e.lv.coord2}return c1*.10+c2*.05}
  const fAt=t=>P.f+coordAt(t);
  const ppl=cfg.people.map((p,i)=>({i,z:p.z,w:Object.assign({},p.share),last:p.z,busyUntil:0,on:true,hrs:new Array(cfg.weeks).fill(0).map(()=>({}))}));
  /* headcount changes at the event week */
  const HC=(cfg.hc||[]).slice();for(const s in (cfg.delta||{}))HC.push({s,d:cfg.delta[s],week:cfg.ev});
  const PU=(cfg.pulls||[]).slice();if(cfg.pull)PU.push({n:cfg.pull,week:cfg.ev,dur:6});
  const leaveAt={},hireAt={},pullW={},hcT=new Set();const leave=new Set(),pulled=new Set();
  HC.forEach(h=>{const t=h.week*WEEK;hcT.add(t);if(h.d<0){ppl.filter(p=>p.z===h.s&&!p.hire&&leaveAt[p.i]==null).slice(h.d).forEach(p=>{leaveAt[p.i]=t;leave.add(p.i)})}
    else for(let k=0;k<h.d;k++){const tmpl=ppl.find(p=>p.z===h.s)||ppl[0];const np={i:ppl.length,z:h.s,w:Object.assign({},tmpl.w),last:h.s,busyUntil:0,on:false,hire:true,hrs:new Array(cfg.weeks).fill(0).map(()=>({}))};ppl.push(np);hireAt[np.i]=t}});
  (cfg.leave||[]).forEach(l=>{const t=l.week*WEEK;hcT.add(t);leaveAt[l.i]=t;leave.add(l.i)});
  PU.forEach(u=>{ppl.filter(p=>p.z==="Integrations"&&leaveAt[p.i]==null&&!pullW[p.i]&&!p.hire).slice(0,u.n).forEach(p=>{pullW[p.i]=[u.week*WEEK,(u.week+(u.dur||6))*WEEK];pulled.add(p.i)})});
  const isLeft=(i,t)=>leaveAt[i]!=null&&t>=leaveAt[i];
  const q={};ST.forEach(s=>q[s]=[]);const H=Heap();let seq=0;const done=[];const idle=new Set(ppl.filter(p=>p.on).map(p=>p.i));
  const snaps=[];const TR=cfg.trace?[]:null;const MADE=cfg.keepAll?[]:null;let tid=0;
  const isFac=(s,t)=>t>=FA&&areas[s];const FREE=cfg.free&&cfg.auto?new Set(cfg.free):null;
  const MULT=cfg.mult||[];const rate=(s,t)=>{let x=P.streams[s].rate/WEEK*(s==="Support"&&t>=EV&&t<EV+3*WEEK?(cfg.spike||1):1);for(const m of MULT)if(m.s===s&&t>=m.from*WEEK&&t<m.to*WEEK)x*=m.x;return x};
  const push=(t,k,a)=>H.push([t,++seq,k,a]);
  function newTicket(s,t,opt){const p=P.streams[s];const w=opt?opt.w:p.k*P.workscale*Math.exp(Math.log(p.work)+P.sigma*gauss(R));const r=R();
    const tk={id:++tid,s,t0:t,w,tag:opt&&opt.tag,pr:s==="Support"?-1:opt&&opt.tag?0:(r<.2?0:r<.8?1:2),a:aAt(s,t),rounds:0,wait:{},work:{},steps:s==="Support"?["dev"]:["dev","review","qa"]};
    if(tk.a&&(tk.a.dev||0)>0&&s!=="Support")tk.steps.unshift("factory");
    if(p.partner&&R()<p.partner)tk.steps.splice(tk.steps.indexOf("dev")+1,0,"partner");
    if(MADE)MADE.push(tk);if(TR)TR.push([t,0,tk.id,ST.indexOf(s),tk.tag||0,tk.pr]);advance(tk,t)}
  function effort(tk,st){const w=tk.w,a=tk.a||{};
    if(tk.s==="Support")return w*(1-(a.sup||0));
    if(st==="dev")return tk.rounds?.25*w*(1-(a.dev||0)):.15*w*(1-(a.scope||0))+.40*w*(1-(a.dev||0));
    if(st==="review"){let m=1;if(TRUST&&tk.a&&(tk.a.dev||0)>0){const x=(tk.t0-TRUST.from*WEEK)/(TRUST.weeks*WEEK);m=1+(TRUST.m-1)*Math.max(0,Math.min(1,1-x))}return Math.max(.1*w,.25)*(1-(a.review||0))*m}
    if(st==="qa")return .25*w*(1-(a.qa||0))+.05*w*(1-(a.po||0));return 0}
  function advance(tk,t){if(!tk.steps.length){tk.t1=t;done.push(tk);if(TR)TR.push([t,5,tk.id]);return}
    const st=tk.steps.shift();
    if(st==="partner"){const d=Math.exp(Math.log(P.partnerMed)+gauss(R))*(cfg.partnerX&&t>=(cfg.partnerFrom!=null?cfg.partnerFrom:0)*WEEK&&(cfg.partnerTo==null||t<cfg.partnerTo*WEEK)?cfg.partnerX:1);tk.wait.partner=(tk.wait.partner||0)+d;tk.inPartner=true;if(TR)TR.push([t,3,tk.id,d]);push(t+d,"resume",tk)}
    else if(st==="factory"){tk.work.factory=.25;if(TR)TR.push([t,4,tk.id]);push(t+.25,"resume",tk)}
    else{tk.enq=t;tk.cur=st;const Q=q[tk.s];Q.push([FF?(st==="dev"&&!tk.rounds?20:st==="dev"?10:0)+tk.pr:tk.pr,++seq,tk,st]);Q.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);if(TR)TR.push([t,1,tk.id,st==="dev"?(tk.rounds?1:0):st==="review"?2:3]);dispatch(t)}}
  function finish(tk,st,t){const p=P.streams[tk.s],a=tk.a||{};const fq=(a.dev||0)>0?FQ:1;const rb=Math.min(.9,p.rb*(1-.6*(a.review||0))*fq),qb=Math.min(.9,p.qb*(1-.6*(a.qa||0))*fq);
    tk.cur=null;
    if(st==="review"&&R()<rb){tk.rounds++;tk.steps.unshift("dev","review");if(TR)TR.push([t,6,tk.id,2])}
    if(st==="qa"&&R()<qb){tk.rounds++;tk.steps.unshift("dev","review","qa");if(TR)TR.push([t,6,tk.id,3])}
    advance(tk,t)}
  function dispatch(t){let ids=Array.from(idle);const fr=FREE&&t>=FA+2*WEEK;if(fr)ids=ids.filter(i=>!FREE.has(i)).concat(ids.filter(i=>FREE.has(i)));for(const i of ids){const e=ppl[i];
      const ok=x=>!(REV&&(!cfg.revUntil||t<cfg.revUntil*WEEK)&&x[3]==="review"&&x[2].a&&(x[2].a.dev||0)>0&&!REV.has(i));let av=ST.filter(s=>q[s].length&&(!REV||q[s].some(ok)));if(fr&&FREE.has(i))av=av.filter(s=>q[s].length>=3);const pw=pullW[i];if(pw&&t>=pw[0]&&t<pw[1])av=av.filter(s=>s==="GC3");if(!av.length)continue;
      let s;if(av.includes("Support")&&(e.w.Support||0)>0&&R()<.8)s="Support";
      else{const ws=av.map(x=>(e.w[x]||0)+P.cross);let r=R()*ws.reduce((a,b)=>a+b,0);s=av[av.length-1];for(let k=0;k<av.length;k++){r-=ws[k];if(r<=0){s=av[k];break}}}
      const qi=REV?q[s].findIndex(ok):0;const [pr,_,tk,st]=q[s].splice(qi,1)[0];const d=effort(tk,st)+(e.last!==s?P.switchH:0);e.last=s;
      const wk=Math.min(cfg.weeks-1,Math.floor(t/WEEK));e.hrs[wk][s]=(e.hrs[wk][s]||0)+d;tk.eff=(tk.eff||0)+d;
      tk.wait[st]=(tk.wait[st]||0)+(t-tk.enq);const dur=d/fAt(t);tk.work[st]=(tk.work[st]||0)+dur;tk.cur=st+":work";
      idle.delete(i);if(TR)TR.push([t,2,tk.id,i,st==="dev"?(tk.rounds?1:0):st==="review"?2:3,dur,d]);push(t+dur,"free",[i,tk,st])}}
  ST.forEach(s=>push(-Math.log(R())/rate(s,0),"arr",s));(cfg.inject||[]).forEach(J=>{for(let i=0;i<J.n;i++)push(J.week*WEEK+(J.times?J.times[i]*8*5/7:J.spread*WEEK*i/J.n),"inj",{J,i})});push(WEEK,"snap");hcT.forEach(t=>push(t,"event",t));Object.values(pullW).forEach(w=>{push(w[0],"wake");push(w[1],"wake")});push(EV+3*WEEK,"wake");
  while(H.size){const [t,_,k,a]=H.pop();if(t>T)break;
    if(k==="arr"){newTicket(a,t);push(t-Math.log(R())/rate(a,t),"arr",a)}
    else if(k==="inj"){const J=a.J;newTicket(J.s,t,{w:(J.each?J.each[a.i]:J.hours/J.n*Math.exp(.5*gauss(R)-.125))/0.95,tag:J.tag})}
    else if(k==="free"){const [i,tk,st]=a;if(!isLeft(i,t))idle.add(i);finish(tk,st,t);dispatch(t)}
    else if(k==="resume"){a.inPartner=false;advance(a,t)}
    else if(k==="event"){for(const i in leaveAt)if(leaveAt[i]===a)idle.delete(+i);for(const i in hireAt)if(hireAt[i]===a){ppl[i].on=true;idle.add(+i)}dispatch(t)}
    else if(k==="wake")dispatch(t);
    else if(k==="snap"){const sn={};ST.forEach(s=>{const c={Backlog:0,Develop:0,Review:0,QA:0,Partner:0};q[s].forEach(([,,tk,st])=>{if(st==="dev")c[tk.rounds?"Develop":"Backlog"]++;else if(st==="review")c.Review++;else c.QA++});sn[s]=c});
      /* tickets with partner */
      snaps.push(sn);push(t+WEEK,"snap")}}
  /* partner + in-progress counts are added from done/active tickets cheaply via Little's law in aggregation */
  const TG=done.filter(x=>x.tag);const nInj=(cfg.inject||[]).reduce((a,J)=>a+J.n,0);const t0=(cfg.inject||[]).length?Math.min(...cfg.inject.map(J=>J.week*WEEK)):0;
  return {made:MADE,T,trace:TR,proj:nInj?{n:nInj,done:TG.length,days:TG.length>=Math.ceil(.9*nInj)?days(TG.map(x=>x.t1).sort((a,b)=>a-b)[Math.ceil(.9*nInj)-1]-t0):null,hours:TG.reduce((a,x)=>a+(x.eff||0),0),doneT:TG.map(x=>x.t1)}:null,done,snaps,ppl:ppl.map(p=>({z:p.z,hire:!!p.hire,left:leave.has(p.i),pulled:pulled.has(p.i),leaveAt:leaveAt[p.i],hireAt:hireAt[p.i],pullW:pullW[p.i],hrs:p.hrs}))};
}
const STAGE_OF={"wait:dev":"Backlog","work:dev":"Develop","work:factory":"Develop","wait:review":"Review","work:review":"Review","wait:qa":"QA","work:qa":"QA","wait:partner":"Partner"};
function batch(base,reps){
  const res=[];for(let r=0;r<reps;r++)res.push(run(Object.assign({},base,{seed:1000+r})));
  const W=base.weeks,EVw=base.ev,out={median:{},ci:{},p90:{},share:{},stageWait:{},queue:{},weekly:{},hours:{},lognorm:{},n:{}};
  ST.forEach(s=>{
    const meds=[],p90=[],all=[],sh={},sw={},sc={};
    res.forEach(R0=>{const L=R0.done.filter(x=>x.s===s&&!x.tag&&x.t0>=EVw*WEEK&&x.t0<(W-4)*WEEK);if(L.length<4)return;
      const lt=L.map(x=>days(x.t1-x.t0)).sort((a,b)=>a-b);meds.push(lt[lt.length>>1]);p90.push(lt[Math.floor(.9*lt.length)]);all.push(...lt);
      let tot=0;L.forEach(x=>{tot+=x.t1-x.t0;for(const k in x.wait){const g=STAGE_OF["wait:"+k];if(g){sh[g]=(sh[g]||0)+x.wait[k];if(k!=="partner")sw[g]=(sw[g]||0)+x.wait[k]}}for(const k in x.work){const g=STAGE_OF["work:"+k];if(g)sh[g]=(sh[g]||0)+x.work[k]}});
      sc.tot=(sc.tot||0)+tot;sc.n=(sc.n||0)+L.length});
    meds.sort((a,b)=>a-b);p90.sort((a,b)=>a-b);
    out.median[s]=meds[meds.length>>1];out.ci[s]=[meds[Math.floor(.05*meds.length)],meds[Math.ceil(.95*meds.length)-1]];out.p90[s]=p90[p90.length>>1];out.n[s]=all.length;
    out.share[s]={};for(const g in sh)out.share[s][g]=sh[g]/(sc.tot||1);
    out.stageWait[s]={};for(const g in sw)out.stageWait[s][g]=days(sw[g]/(sc.n||1));
    out.frac=out.frac||{};{const wi=Object.values(sw).reduce((a,b)=>a+b,0)/(sc.tot||1),pa=(sh.Partner||0)/(sc.tot||1);out.frac[s]={wait:wi,partner:pa,work:Math.max(0,1-wi-pa)}}
    const st_=Math.max(1,Math.floor(all.length/2500));out.samples=out.samples||{};out.samples[s]=all.filter((_,i)=>i%st_===0);
    const lg=all.filter(x=>x>0).map(Math.log),mu=lg.reduce((a,b)=>a+b,0)/lg.length;out.lognorm[s]={mu,sigma:Math.sqrt(lg.reduce((a,b)=>a+(b-mu)**2,0)/lg.length)};
    out.queue[s]=[];out.weekly[s]=[];out.hours[s]=[];
    for(let w=0;w<W;w++){const qq={Backlog:0,Develop:0,Review:0,QA:0,Partner:0};res.forEach(R0=>{const sn=R0.snaps[Math.min(R0.snaps.length-1,w)];if(sn)for(const g in sn[s])qq[g]+=sn[s][g]/res.length});
      /* partner and in-progress: Little's law from tickets in flight at week w */
      let pw=0,dv=0;res.forEach(R0=>{R0.done.forEach(x=>{if(x.s!==s)return;const a=x.t0,b=x.t1,t=w*WEEK;if(a<=t&&b>t){const tot=b-a,pt=(x.wait.partner||0)/tot,wt=((x.work.dev||0)+(x.work.factory||0))/tot;pw+=pt;dv+=wt}})});
      qq.Partner=pw/res.length;qq.Develop+=dv/res.length;out.queue[s].push(qq);
      const lw=[];res.forEach(R0=>R0.done.forEach(x=>{if(x.s===s&&Math.floor(x.t0/WEEK)===w)lw.push(days(x.t1-x.t0))}));lw.sort((a,b)=>a-b);out.weekly[s].push(lw.length>3?lw[lw.length>>1]:null);
      let hh=0;res.forEach(R0=>R0.ppl.forEach(p=>hh+=(p.hrs[w][s]||0)));out.hours[s].push(hh/res.length)}
  });
  if(res[0].proj){const P0=res.map(r=>r.proj),ds=P0.map(p=>p.days==null?999:p.days).sort((a,b)=>a-b),hs=P0.map(p=>p.hours).sort((a,b)=>a-b);
    out.proj={n:P0[0].n,days:ds[ds.length>>1],daysCI:[ds[Math.floor(.1*ds.length)],ds[Math.ceil(.9*ds.length)-1]],hours:hs[hs.length>>1],
      frac:Array.from({length:W},(_,w)=>P0.reduce((a,p)=>a+p.doneT.filter(t=>t<(w+1)*WEEK).length/p.n,0)/P0.length)}}
  /* other work in the 10 weeks after the event, excluding the event's own tickets */
  out.win={};ST.forEach(s=>{const v=[];res.forEach(R0=>{const L=R0.done.filter(x=>x.s===s&&!x.tag&&x.t0>=EVw*WEEK&&x.t0<(EVw+10)*WEEK).map(x=>days(x.t1-x.t0)).sort((a,b)=>a-b);if(L.length)v.push({med:L[L.length>>1],sum:L.reduce((a,b)=>a+b,0),n:L.length})});
    v.sort((a,b)=>a.med-b.med);out.win[s]={med:v.length?v[v.length>>1].med:null,sum:v.reduce((a,b)=>a+b.sum,0)/Math.max(1,v.length),n:v.reduce((a,b)=>a+b.n,0)/Math.max(1,v.length)}});
  out.people=res[0].ppl.map(p=>({z:p.z,hire:p.hire,left:p.left,pulled:p.pulled,hrs:p.hrs}));
  return out}
return {run,batch,ST,WEEK,days};
}
if(typeof module!=="undefined")module.exports=SIMCORE();
