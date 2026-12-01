(()=>{
"use strict";
/* ================= data ================= */
const SIM=SIMCORE(),MODEL=__MODEL__,K=__KEETA__,SEEDS=__SEEDS__,RES=__RES__,STAFF=__STAFF__,FREE=new Set(STAFF.free);
const {SC:SCN}=SCENEDEFS(K,14);
const AUTO={auto:{scope:.77,dev:.95,review:.7,qa:.7,po:.8,sup:.86,coord1:.5,coord2:1},areas:{"Integrations":true,"GC3":true,"Store apps":true,"Other":true,"Support":true},free:STAFF.free};
const EV=14,WK=40,ZN=["Integrations","GC3","Store apps","Support","Other"];
const ZNAME=["Integrations","GC3 / gOnline","Store apps","Support","Platform & data"];
const ZCOL=[0x2f7bd9,0x7d5fd3,0x0f9fb0,0xc2577a,0x6f8193];
const VIEW={ramadan:"Store apps",outage:"Integrations",support:"GC3",leaves:"Integrations",hire:"Integrations"};
const RATE=[13.97,17.2,13.3,9.0,13.3];
const COLNAME=["Waiting for an engineer","Waiting for review","Waiting for QA"];
const COLX=[-13,0,13];
const KIND={growth:"Opportunity",risk:"Risk",load:"Heavy load",choice:"Choice"};
const DAYN=["Mon","Tue","Wed","Thu","Fri"];
const SEC_PER_WEEK=8;
const $=id=>document.getElementById(id);
const cx=z=>(z-2)*48;
const calDays=h=>h/8*7/5;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const smooth=u=>u*u*u*(u*(u*6-15)+10);
const fmt$=n=>"$"+(n>=1000?(n/1000).toFixed(n>=10000?0:1)+"k":Math.round(n));
/* follow the dashboard's theme: it is stored under the same key on this origin */
try{const t0=localStorage.getItem("gt-theme");if(t0)document.documentElement.dataset.theme=t0}catch(e){}
addEventListener("message",e=>{const t=e.data&&e.data.gtTheme;if(!t||t===(isDark()?"dark":"light"))return;try{localStorage.setItem("gt-theme",t)}catch(_){}
  /* the 3D office is built for one theme, so reload it at the same film, week and view */
  const U=new URLSearchParams();if(P.S){U.set("s",P.S.sc.id==="custom"?"":P.S.sc.id);U.set("t",(P.simT/WK).toFixed(2));U.set("m",P.mode);if(!split())U.set("side",P.side)}
  location.replace(location.pathname+(P.S?(P.S.sc.id!=="custom"?"?"+U.toString():""):location.search))});
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches};

/* ================= simulation + analysis ================= */
function sideCfg(sc,side,seed){
  const base={M:MODEL.M,people:MODEL.people,weeks:34,ev:EV,seed,trace:true};
  if(sc.custom)return side==="today"?Object.assign({},base,sc.today):Object.assign({},base,AUTO,sc.autoCfg);
  if(side==="today")return Object.assign({},base,sc.today);
  return sc.autoOnly?Object.assign({},base,AUTO):Object.assign({},base,AUTO,sc.today,sc.auto||{});
}
function homeZones(cfg){const h=cfg.people.map(p=>ZN.indexOf(p.z));const add=[],leave=[];const DL={};for(const s in (cfg.delta||{}))DL[s]=(DL[s]||0)+cfg.delta[s];(cfg.hc||[]).forEach(x=>DL[x.s]=(DL[x.s]||0)+x.d);
  for(const s in DL){const d=DL[s],zi=ZN.indexOf(s);
    if(d<0){const idx=cfg.people.map((p,i)=>p.z===s?i:-1).filter(i=>i>=0);idx.slice(d).forEach(i=>leave.push(i))}
    else for(let k=0;k<d;k++){add.push(h.length);h.push(zi)}}
  return {h,add,leave,wk:(cfg.hc&&cfg.hc.length)?Math.min(...cfg.hc.map(x=>x.week)):EV}}
function analyse(tr,cfg,area){
  const T=cfg.weeks*WK,STEP=2,N=Math.ceil(T/STEP)+1,HZ=homeZones(cfg).h;
  const wait=ZN.map(()=>new Float32Array(N)),colsAt=ZN.map(()=>[new Float32Array(N),new Float32Array(N),new Float32Array(N)]);
  const cols=ZN.map(()=>[0,0,0]),st=new Map(),evDone=new Float32Array(N),help=new Float32Array(N),helpers=new Float32Array(N);
  const done=ZN.map(()=>[]),hrs=ZN.map(()=>new Float32Array(cfg.weeks)),arrW=new Float32Array(cfg.weeks),shipW=new Float32Array(cfg.weeks);
  const evN=(cfg.inject||[]).reduce((a,J)=>a+J.n,0);let evD=0,helpH=0;const cost=[0,1,2,3].map(()=>new Float32Array(N)),cc=[0,0,0,0],vol=new Float32Array(N);let vv=0;const helperSet=new Set();const evT=[];
  let k=0;const upto=t=>{while(k<N&&k*STEP<=t){for(let z=0;z<5;z++){wait[z][k]=cols[z][0]+cols[z][1]+cols[z][2];for(let c=0;c<3;c++)colsAt[z][c][k]=cols[z][c]}evDone[k]=evN?evD/evN:0;help[k]=helpH;for(let q=0;q<4;q++)cost[q][k]=cc[q];vol[k]=vv;helpers[k]=helperSet.size;k++}};
  for(const e of tr){const t=e[0];upto(t);const c=e[1],id=e[2];let s=st.get(id);
    if(c===0){s={z:e[3],tag:e[4],t0:t,q:-1};st.set(id,s);arrW[Math.min(cfg.weeks-1,Math.floor(t/WK))]++}
    else if(c===1){const q=e[3]<=1?0:e[3]-1;s.q=q;cols[s.z][q]++}
    else if(c===2){if(s.q>=0){cols[s.z][s.q]--;s.q=-1}const wk=Math.min(cfg.weeks-1,Math.floor(t/WK));hrs[s.z][wk]+=e[6];
      if(t>=EV*WK){cc[e[4]]+=e[6]*RATE[s.z];if(e[4]===0)vv++}if(HZ[e[3]]!==s.z&&s.z===area&&t>=EV*WK){helpH+=e[6];helperSet.add(e[3])}}
    else if(c===5){shipW[Math.min(cfg.weeks-1,Math.floor(t/WK))]++;if(s.tag){evD++;evT.push(t)}else done[s.z].push([t,calDays(t-s.t0)])}}
  upto(T);
  const lead=ZN.map(()=>new Float32Array(N));
  for(let z=0;z<5;z++){const D=done[z];let a=0,b=0,last=0;for(let i=0;i<N;i++){const t=i*STEP;while(b<D.length&&D[b][0]<=t)b++;while(a<b&&D[a][0]<t-80)a++;
      if(b-a>=3){const v=D.slice(a,b).map(x=>x[1]).sort((x,y)=>x-y);last=v[v.length>>1]}lead[z][i]=last}}
  evT.sort((a,b)=>a-b);
  const tq=f=>evN&&evT.length>=Math.ceil(f*evN)?evT[Math.ceil(f*evN)-1]:null;
  return {cost,vol,STEP,N,wait,colsAt,evDone,help,helpers,lead,hrs,arrW,shipW,evN,t50:tq(.5),t90:tq(.9)}}
const at=(arr,A,t)=>arr[clamp(Math.round(t/A.STEP),0,A.N-1)];

/* ================= chapters ================= */
function buildChapters(S,side){
  const A=S[side],other=S.today,z=S.area,W0=S.W0*WK,W1=S.W1*WK,E=EV*WK,auto=side==="auto",sc=S.sc,hire=sc.id==="hire";
  const mean=(arr,a,b)=>{let s=0,n=0;for(let t=a;t<b;t+=A.STEP){s+=at(arr,A,t);n++}return n?s/n:0};
  const pre=mean(A.wait[z],W0,E);
  let peakT=E,peakV=-1;for(let t=E;t<=W1;t+=A.STEP){const v=at(A.wait[z],A,t);if(v>peakV){peakV=v;peakT=t}}
  const dayOf=t=>Math.max(0,Math.round(calDays(t-E)));
  const ch=[];const add=(t,key,shot,title,text,card,m)=>ch.push({t,key,shot,title,text,card,at:m==null?t:m});
  const L=t=>at(A.lead[z],A,t),Lo=t=>at(other.lead[z],other,t);
  const Wn=t=>Math.round(at(A.wait[z],A,t)),Wo=t=>Math.round(at(other.wait[z],other,t));
  const sideName=auto?(hire?"Automate instead":"With automation"):(hire?"Hire two engineers":"Today");
  // 1 normal
  const arr=Math.round((A.arrW[S.W0]+A.arrW[S.W0+1])/2),ship=Math.round((A.shipW[S.W0]+A.shipW[S.W0+1])/2);
  if(!auto)add(W0,"normal","establish","An ordinary fortnight",
    `About <b>${arr}</b> requests reach engineering each week and about <b>${ship}</b> ship. Cards on each team's back wall are <b>waiting</b>; a card on a desk with a lit screen is <b>being worked on</b>. A screen in another team's colour means that engineer is helping another team. In ${ZNAME[z].toLowerCase()} a typical request takes <b>${L(E-1).toFixed(1)} days</b>, and most of that is waiting.`,true);
  else add(W0,"normal","factory",hire?"Same weeks, automation instead of hires":"Same weeks, with automation",
    `Same team${hire?", no new hires":""}, same event. In the model, automation switches on the week the event lands. The <b>software factory</b> (gold, front) drafts specs, code and tests; engineers review and approve instead of writing from scratch. Before that week, the floor runs exactly as it does today.`,true);
  // 2 event
  const evText=sc.what+(A.evN?` <b>${A.evN}</b> event tickets (blue) arrive${sc.id==="new_app"||sc.id==="country"?(auto?" in the first two weeks, because the factory drafts the spec up front":" spread over about ten weeks, as the real Keeta tickets did"):""}.`:"")+(auto?" <b>Automation is now on.</b>":"");
  add(E,"event",auto?"factoryEvent":"gate",sc.title,evText+(S.evZ!==z&&!auto?` Watch ${ZNAME[z].toLowerCase()}: that is where it bites.`:""),true);
  const evIdx=1;
  // 3 pressure / absorb
  const big=peakV>pre*1.3+5;
  if(big){const tp=E+clamp((peakT-E)*.4,30,Math.max(30,peakT-E-40));
    if(tp<peakT-25){const h=Math.round(at(A.help,A,tp)),hp=Math.round(at(A.helpers,A,tp));
      add(tp,"pressure","pressure","Pressure builds",`Day ${dayOf(tp)}: <b>${Wn(tp)}</b> requests are waiting in ${ZNAME[z].toLowerCase()}, up from about ${Math.round(pre)} before the event.`+(h>8?` ${hp} engineers from other teams have stepped in, <b>${h} hours</b> of help so far.`:"")+(auto?` Today, at this point: <b>${Wo(tp)}</b> waiting.`:""),false,tp)}
    let col=0,cv=-1;for(let c=0;c<3;c++){const v=at(A.colsAt[z][c],A,peakT);if(v>cv){cv=v;col=c}}
    const late=peakT>W1-70;if(late){peakT=W1-90;peakV=at(A.wait[z],A,peakT);cv=-1;for(let c=0;c<3;c++){const v=at(A.colsAt[z][c],A,peakT);if(v>cv){cv=v;col=c}}}
    add(Math.max(E+20,peakT-24),"peak","peak:"+col,"The bottleneck",`Day ${dayOf(peakT)}: <b>${Math.round(peakV)}</b> requests are waiting${late?", and the queue is still climbing":", the peak"}. The longest line is “${COLNAME[col].toLowerCase()}”, with <b>${Math.round(cv)}</b>. A typical request now takes <b>${L(peakT).toFixed(1)} days</b>.`+(auto?` Today at this point: ${Wo(peakT)} waiting, ${Lo(peakT).toFixed(1)} days.`:""),true,peakT)}
  else{const tp=E+60;add(tp,"absorb","pressure",auto?"Barely a ripple":"The team absorbs it",`Day ${dayOf(tp)}: <b>${Wn(tp)}</b> requests waiting in ${ZNAME[z].toLowerCase()} (about ${Math.round(pre)} before). A typical request takes <b>${L(tp).toFixed(1)} days</b>.`+(auto?` Today at this point: ${Wo(tp)} waiting, ${Lo(tp).toFixed(1)} days.`:""),false,tp)}
  // 4 knock-on
  let kz=-1,kr=0,kT=0,kv=0,kp=0;const vz=VIEW[sc.id]?ZN.indexOf(VIEW[sc.id]):-1;
  for(let j=0;j<5;j++){if(j===z)continue;const p=mean(A.wait[j],W0,E);let mv=0,mt=E;for(let t=E;t<=W1;t+=A.STEP){const v=at(A.wait[j],A,t);if(v>mv){mv=v;mt=t}}
    const r=(mv-p)/(p+5)+(j===vz?1:0);if(mv-p>6&&r>kr){kr=r;kz=j;kT=mt;kv=mv;kp=p}}
  if(kz>=0){const o=Math.round(at(other.wait[kz],other,kT));
    add(Math.max(E+30,kT-24),"knock","knock:"+kz,"The knock-on effect",`${ZNAME[kz]} feels it too: its queue rises to <b>${Math.round(kv)}</b> (about ${Math.round(kp)} normally). The same engineers split their time across teams, so one team's surge slows another's.`+(auto?` Today at this point: ${o}.`:""),false,kT)}
  // 5 finish
  if(A.evN){if(A.t90!=null&&A.t90<=W1)add(A.t90-12,"finish","finish","The finish line",`Day ${dayOf(A.t90)}: <b>90%</b> of the event work is done.`+(auto&&other.t90?` Today it took <b>${dayOf(other.t90)} days</b>.`:""));
    else add(W1-80,"finish","finish","Still going",`By day ${dayOf(W1)}, ${Math.round(at(A.evDone,A,W1)*100)}% of the event work is done.`)}
  else if(big){let tr=null;for(let t=peakT;t<=W1;t+=A.STEP)if(at(A.wait[z],A,t)<=pre*1.15+2){tr=t;break}
    if(tr)add(tr,"finish","finish","Back to normal",`Day ${dayOf(tr)}: queues in ${ZNAME[z].toLowerCase()} are back near normal.`+(auto&&S.today.recover?` Today it took until day ${S.today.recover}.`:""),false,tr);if(!auto)S.today.recover=tr?dayOf(tr):null}
  // 6 end
  const endText=A.evN?(A.t90!=null?`Event work 90% done on <b>day ${dayOf(A.t90)}</b>.`:`Event work ${Math.round(at(A.evDone,A,W1)*100)}% done by day ${dayOf(W1)}.`):`A typical request in ${ZNAME[vz>=0?vz:z].toLowerCase()} takes ${at(A.lead[vz>=0?vz:z],A,W1-1).toFixed(1)} days at the end of the period.`;
  add(W1-34,"end","end",auto?"Where it ends":"Where today ends",`${sideName}: ${endText} `+(auto?"The results come next.":"Next, the same weeks "+(hire?"with automation instead of new hires.":"with automation.")));
  // order, spacing
  ch.sort((a,b)=>a.t-b.t);for(let i=1;i<ch.length;i++){if(ch[i].t<ch[i-1].t+30)ch[i].t=ch[i-1].t+30}
  return ch.filter(c=>c.t<W1-8||c.key==="end")}

function buildAutoChapters(S){
  const A=S.auto,T=S.today,z=S.area,E=EV*WK,W0=S.W0*WK,W1=S.W1*WK,sc=S.sc,hire=sc.id==="hire";
  const dayOf=t=>Math.max(0,Math.round(calDays(t-E))),zn=ZNAME[z].toLowerCase();
  const w=(X,j,t)=>Math.round(at(X.wait[j],X,t)),l=(X,j,t)=>at(X.lead[j],X,t).toFixed(1);
  const a1=hire?"With two hires":"Today",a2=hire?"Automating instead":"With automation";
  const ch=[];const add=(t,key,shot,title,text,card)=>ch.push({t,key,shot,title,text,card});
  add(W0,"normal","factory",hire?"Same weeks, automation instead of hires":"Same weeks, with automation",
    `Same people, same random draws, same event${hire?", and no new hires":""}. The weeks before the event match today exactly. In the model, automation switches on the week the event lands: the <b>software factory</b> (gold, front) drafts specs, code and tests, and engineers review and approve instead of writing from scratch.`,true);
  add(E,"event","factoryEvent",sc.title,sc.what+(A.evN?` <b>${A.evN}</b> event tickets (blue) arrive${sc.id==="new_app"||sc.id==="country"?" in the first two weeks, because the factory drafts the spec up front":""}.`:"")+" <b>Automation is now on.</b>"+(sc.autoNote&&!/our assumption/.test(sc.autoNote)?"":""),true);
  T.ch.forEach(c=>{const m=c.at;
    if(c.key==="pressure"||c.key==="absorb"||c.key==="peak")add(c.t,c.key,c.shot,c.key==="peak"?"Same moment: today's peak":"Same point in time",
      `Day ${dayOf(m)}. ${a1}: <b>${w(T,z,m)}</b> waiting in ${zn}, <b>${l(T,z,m)} days</b> a request. ${a2}: <b>${w(A,z,m)}</b> waiting, <b>${l(A,z,m)} days</b>.`,c.key==="peak"),ch[ch.length-1].at=m;
    else if(c.key==="knock"){const kz=+c.shot.split(":")[1];add(c.t,"knock",c.shot,"Next door",`${ZNAME[kz]}: ${a1.toLowerCase()}, its queue reached <b>${w(T,kz,m)}</b> at this point. ${a2}: <b>${w(A,kz,m)}</b>.`);ch[ch.length-1].at=m}
    else if(c.key==="finish"&&!A.evN)add(c.t,"finish","finish","Back to normal",`Day ${dayOf(m)}: ${a1.toLowerCase()}, ${zn} is just getting back to normal. ${a2}, it has <b>${w(A,z,m)}</b> waiting and <b>${l(A,z,m)} days</b> a request.`)});
  if(A.evN){if(A.t90!=null&&A.t90<=W1)add(A.t90-12,"finish","finish","The finish line",`Day ${dayOf(A.t90)}: <b>90%</b> of the event work is done. ${a1} it took <b>${T.t90!=null?dayOf(T.t90)+" days":"longer than this window"}</b>.`,true);
    else add(W1-80,"finish","finish","Still going",`By day ${dayOf(W1)}, ${Math.round(at(A.evDone,A,W1)*100)}% of the event work is done.`)}
  add(W1-34,"end","end","Where it ends",`${a2}: `+(A.evN?(A.t90!=null?`event work 90% done on <b>day ${dayOf(A.t90)}</b>`:`event work ${Math.round(at(A.evDone,A,W1)*100)}% done`)+` (${a1.toLowerCase()}: ${T.t90!=null?"day "+dayOf(T.t90):"not yet"}).`:`a typical ${zn} request takes <b>${l(A,z,W1-1)} days</b> (${a1.toLowerCase()}: ${l(T,z,W1-1)}).`)+" The results come next.");
  ch.sort((a,b)=>a.t-b.t);for(let i=1;i<ch.length;i++){if(ch[i].t<ch[i-1].t+30)ch[i].t=ch[i-1].t+30}
  return ch.filter(c=>c.t<W1-8||c.key==="end")}

/* ================= three.js world ================= */
let R,scene,ctl,dark;let W=null,VS=null,CUR=null;const OFF=1400;let WA,WB;const G={};
function use(w){CUR=w;W=w.W;VS=w.VS}
function newVS(){return {tk:new Map(),cols:ZN.map(()=>[[],[],[]]),roof:ZN.map(()=>[]),busy:[],free:[],shipW:ZN.map(()=>0),fact:0}}
const SKIN=[0xf1c9a5,0xe0ac7e,0xc68642,0x8d5524,0xffdbac,0xd8a47f,0xa8714a];
const HAIR=[0x2b1d14,0x3b2a20,0x111111,0x5a3825,0x8a6a4a,0x1c1c1c];
const PANTS=[0x2f3542,0x3d3d4a,0x24303d,0x4a4238];
function initShared(){
  const cv=$("c");dark=isDark();
  try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){return false}
  R.setPixelRatio(Math.min(window.parent!==window?1.25:1.5,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=false;
  scene=new THREE.Scene();G.bg=new THREE.Color(dark?0x0e0e10:0xeef0f4);scene.background=G.bg;scene.fog=new THREE.Fog(G.bg,300,700);
  scene.add(new THREE.HemisphereLight(0xffffff,dark?0x1a1a22:0xd8d2c8,dark?.6:.78));
  const sun=G.sun=new THREE.DirectionalLight(0xfff6ea,dark?.8:1.0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-170,right:170,top:130,bottom:-130,near:10,far:600});sun.shadow.bias=-.0004;scene.add(sun);scene.add(sun.target);G.sunRel=new THREE.Vector3(-60,150,90);
  WA=buildWorld(0,"A");WB=buildWorld(OFF,"B");
  ctl=new THREE.OrbitControls(WA.cam,cv);ctl.enabled=false;ctl.enableDamping=true;ctl.screenSpacePanning=true;ctl.maxPolarAngle=1.42;ctl.minDistance=12;ctl.maxDistance=420;
  ctl.mouseButtons={LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE};ctl.touches={ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_ROTATE};
  G.ray=new THREE.Raycaster();G.mouse=new THREE.Vector2();
  return true}
/* ===== office layout ===== */
const ZL=[{x:-70,z:-29,w:66,d:40,pc:3,pr:2},{x:0,z:-29,w:52,d:40,pc:2,pr:2},{x:63,z:-29,w:52,d:40,pc:2,pr:2},{x:-86,z:25,w:34,d:34,pc:1,pr:1},{x:-32,z:25,w:60,d:34,pc:3,pr:2}];
const FX=34,FZ=24,ZMID=-3,DOOR=new THREE.Vector3(0,.6,50);
const ZX=z=>ZL[z].x,ZZ=z=>ZL[z].z,BZ=z=>ZL[z].z-ZL[z].d/2+1.2;
const BW=z=>Math.min(ZL[z].w-6,38),colX=(z,c)=>(c-1)*BW(z)/3;
const podC=(z,p)=>{const L=ZL[z],c=p%L.pc,r=Math.floor(p/L.pc);return {x:L.x+(c-(L.pc-1)/2)*19,z:L.z+6+(r-(L.pr-1)/2)*15}};
function seatOf(z,n){const p=podC(z,Math.floor(n/4)),k=n%4,s=k<2?1:-1,c=k%2;return {x:p.x+(c?2.5:-2.5),z:p.z+s*3.6,yaw:s>0?0:Math.PI,pod:p}}
function rot(yaw,lx,lz){const c=Math.cos(yaw),s=Math.sin(yaw);return [lx*c+lz*s,-lx*s+lz*c]}
function buildWorld(off,k){const w={k,off,VS:newVS(),side:"today",idx:0,LBL:[],pk:null,cam:new THREE.PerspectiveCamera(40,1,.5,2400),W:{}};
  w.cam.position.set(off,120,180);use(w);
  const root=new THREE.Group();root.position.x=off;scene.add(root);W.root=root;W.sun=G.sun;
  const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
  const add=(m,cast)=>{if(cast!==false)m.castShadow=true;m.receiveShadow=true;root.add(m);return m};
  W.hov=[];W.boards=[];W.divs=[];W.signs=[];
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,700),M(dark?0x141414:0xcdc8bf));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;root.add(ground);
  const wood=new THREE.Mesh(new THREE.PlaneGeometry(228,104),M(dark?0x2a241f:0xd8c6ab,{roughness:.8}));wood.rotation.x=-Math.PI/2;wood.position.set(0,.02,-1);wood.receiveShadow=true;root.add(wood);
  const glassM=new THREE.MeshStandardMaterial({color:dark?0x8fb4d8:0xcfe3f5,transparent:true,opacity:dark?.18:.3,roughness:.1});
  const frameM=M(dark?0x5a5a62:0xb4b7bf,{metalness:.4,roughness:.4}),wallM=M(dark?0x2c2c31:0xf6f6f4);
  // outer walls: back window wall (low), side walls, front with a door gap
  const bw=new THREE.Mesh(new THREE.BoxGeometry(228,3.2,.6),glassM);bw.position.set(0,1.6,-53);root.add(bw);{const fr=new THREE.Mesh(new THREE.BoxGeometry(228,.4,.8),frameM);fr.position.set(0,3.3,-53);root.add(fr)}
  [-114,114].forEach(x=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.6,3.2,104),wallM);m.position.set(x,1.6,-1);add(m)});
  [[-60,108],[60,108]].forEach(([x,l])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(l-12,3.2,.6),wallM);m.position.set(x>0?x+6:x-6,1.6,51);add(m)});
  const mat=new THREE.Mesh(new THREE.PlaneGeometry(14,6),new THREE.MeshBasicMaterial({color:dark?0x13314f:0xd7e8fb}));mat.rotation.x=-Math.PI/2;mat.position.set(0,.05,48);root.add(mat);
  const desk=new THREE.Mesh(new THREE.BoxGeometry(9,2.2,2.4),M(dark?0x4a4038:0xf4efe8));desk.position.set(-14,1.1,43);add(desk);
  // team areas
  ZN.forEach((s,z)=>{const L=ZL[z],col=new THREE.Color(ZCOL[z]),fl=new THREE.Color(dark?0x232327:0xf3f1ec).lerp(col,dark?.26:.24);
    const rug=new THREE.Mesh(new THREE.PlaneGeometry(L.w,L.d),M(fl,{roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(L.x,.05,L.z);rug.receiveShadow=true;root.add(rug);
    const edge=new THREE.Mesh(new THREE.BoxGeometry(L.w,.08,.35),new THREE.MeshBasicMaterial({color:col}));edge.position.set(L.x,.08,L.z+L.d/2);root.add(edge);
    const b=new THREE.Mesh(new THREE.BoxGeometry(BW(z)+2,1,.4),M(dark?0x2e2e33:0xffffff,{roughness:.35}));b.position.set(L.x,4,BZ(z));b.userData={k:"board",z};add(b);W.boards.push(b);W.hov.push(b);
    [-1,1].forEach(sg=>{const leg=new THREE.Mesh(new THREE.BoxGeometry(.35,1,.35),frameM);leg.position.set(L.x+sg*(BW(z)/2+1.2),4,BZ(z));root.add(leg);W.divs.push([leg,z])});
    [-.5,.5].forEach(f=>{const d=new THREE.Mesh(new THREE.BoxGeometry(.12,1,.5),new THREE.MeshBasicMaterial({color:dark?0x4a4a52:0xd4d6dc}));d.position.set(L.x+f*BW(z)/1.5,4,BZ(z)+.1);root.add(d);W.divs.push([d,z])});
    const sign=new THREE.Mesh(new THREE.BoxGeometry(Math.min(16,BW(z)*.55),2.2,.3),new THREE.MeshBasicMaterial({color:col}));sign.position.set(L.x,0,BZ(z)-.1);root.add(sign);W.signs.push([sign,z]);
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(BW(z)+2,.4,.5),new THREE.MeshBasicMaterial({color:col}));stripe.position.set(L.x,.25,BZ(z)+.1);root.add(stripe)});
  // meeting room (becomes the factory room on the automation side)
  const room=new THREE.Mesh(new THREE.BoxGeometry(30,5,24),glassM);room.position.set(FX,2.5,FZ);root.add(room);
  const redges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(30,5,24)),new THREE.LineBasicMaterial({color:dark?0x8a8a92:0x9aa0aa}));redges.position.set(FX,2.5,FZ);root.add(redges);W.redges=redges;
  const mt=W.mtable=new THREE.Group();const tb=new THREE.Mesh(new THREE.BoxGeometry(14,1.4,6),M(dark?0x4a4038:0xf4efe8));tb.position.y=.7;mt.add(tb);
  for(let i=0;i<6;i++){const ch=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.6,1.6),M(0x30333a));ch.position.set(-5+(i%3)*5,.8,i<3?-4.6:4.6);mt.add(ch)}mt.position.set(FX,0,FZ);mt.traverse(o=>{if(o.isMesh)o.castShadow=true});root.add(mt);
  // plants
  const PL=[];ZN.forEach((s,z)=>{const L=ZL[z];PL.push([L.x-L.w/2+2,BZ(z)+1.5],[L.x+L.w/2-2,BZ(z)+1.5])});PL.push([-110,46],[110,46],[110,-49],[-110,-49],[FX+17,FZ-13],[FX+17,FZ+13]);
  const pot=new THREE.InstancedMesh(new THREE.CylinderGeometry(.9,.7,1.4,12),M(dark?0x5a4a3c:0xd9cbb8),PL.length),leaf=new THREE.InstancedMesh(new THREE.SphereGeometry(1.5,10,8),M(0x3f8f4f,{roughness:.9}),PL.length);
  const m4=new THREE.Matrix4(),c=new THREE.Color();PL.forEach(([x,z],i)=>{pot.setMatrixAt(i,m4.makeTranslation(x,.7,z));leaf.setMatrixAt(i,m4.compose(new THREE.Vector3(x,2.4,z),new THREE.Quaternion(),new THREE.Vector3(1,1.25,1)))});add(pot);add(leaf);
  // partners building, outside the back windows
  const pb=new THREE.Mesh(new THREE.BoxGeometry(228,10,16),M(dark?0x24272d:0xdfe3ea,{roughness:.7}));pb.position.set(0,5,-74);pb.userData={k:"partner"};add(pb);W.hov.push(pb);
  for(let i=0;i<22;i++){const wn=new THREE.Mesh(new THREE.PlaneGeometry(6,3),new THREE.MeshBasicMaterial({color:dark?0x3a4a66:0xb9c7dc}));wn.position.set(-105+i*10,5,-65.95);root.add(wn)}
  // factory machine (automation side only)
  const fac=W.fac=new THREE.Group();const gold=W.goldM=M(0xd9a520,{metalness:.45,roughness:.35,emissive:0x2a1c00});
  const fb=new THREE.Mesh(new THREE.BoxGeometry(14,2.4,7),gold);fb.position.y=1.2;fb.castShadow=true;fb.userData={k:"factory"};fac.add(fb);W.hov.push(fb);
  const ft=new THREE.Mesh(new THREE.BoxGeometry(9,2.4,4.6),new THREE.MeshStandardMaterial({color:dark?0x4a5a78:0xcfe0f5,roughness:.15,transparent:true,opacity:.85}));ft.position.y=3.6;fac.add(ft);
  const ring=W.ring=new THREE.Mesh(new THREE.TorusGeometry(3.6,.22,10,64),gold);ring.rotation.x=Math.PI/2;ring.position.y=5.9;fac.add(ring);
  const glow=W.glow=new THREE.PointLight(0xffc24a,0,50);glow.position.y=6;fac.add(glow);
  fac.position.set(FX,0,FZ);fac.visible=false;root.add(fac);
  // a software factory unit in every team's area (automation side only): it drafts the work, engineers review it
  W.zf=ZN.map((s,z)=>{const L=ZL[z],g=new THREE.Group();g.position.set(L.x-L.w/2+4.4,0,BZ(z)+6);
    const body=new THREE.Mesh(new THREE.BoxGeometry(4.6,3.4,3),gold);body.position.y=1.7;body.castShadow=true;body.userData={k:"factory"};g.add(body);W.hov.push(body);
    const scrM=new THREE.MeshBasicMaterial({color:0x26303c}),scr=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.5),scrM);scr.position.set(0,2.2,1.52);g.add(scr);
    const bars=[];for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.PlaneGeometry(.5,1),new THREE.MeshBasicMaterial({color:0x7cf0c0}));b.position.set(-1.05+k*.7,2.2,1.53);g.add(b);bars.push(b)}
    const gear=new THREE.Mesh(new THREE.TorusGeometry(1.05,.26,6,8),M(0x3a3f48,{metalness:.6,roughness:.3}));gear.position.set(0,4.35,0);g.add(gear);
    const lampM=new THREE.MeshBasicMaterial({color:0x888888}),lamp=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),lampM);lamp.position.set(1.75,3.75,1.1);g.add(lamp);
    g.visible=false;root.add(g);return{g,scrM,bars,gear,lampM}});
  // the AI core in the central room, cabled to every team's factory unit (automation side only)
  const core=W.core=new THREE.Group();core.position.set(FX,0,FZ);core.visible=false;root.add(core);
  const ped=new THREE.Mesh(new THREE.CylinderGeometry(2.6,3.2,2.2,16),M(dark?0x2a2e36:0x3a3f48,{metalness:.5,roughness:.4}));ped.position.y=1.1;ped.castShadow=true;ped.userData={k:"factory"};core.add(ped);W.hov.push(ped);
  const gemM=new THREE.MeshBasicMaterial({color:0x3ddc84,wireframe:true}),gem=new THREE.Mesh(new THREE.IcosahedronGeometry(2,1),gemM);gem.position.y=5;core.add(gem);
  const gin=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1,0),new THREE.MeshBasicMaterial({color:0x1f9e5c}));gin.position.y=5;core.add(gin);
  const cRing=new THREE.Mesh(new THREE.TorusGeometry(3,.12,6,40),new THREE.MeshBasicMaterial({color:0xd9a520}));cRing.position.y=5;cRing.rotation.x=Math.PI/2;core.add(cRing);
  W.coreParts={gem,gin,ring:cRing,gemM};
  /* cables: up from the core, along the ceiling, down to each unit */
  const cabM=()=>new THREE.MeshBasicMaterial({color:dark?0x1d4d3a:0x2f7d5a,transparent:true,opacity:.75});
  const pulseG=new THREE.SphereGeometry(.42,8,6);
  W.cables=W.zf.map((u,z)=>{const p=u.g.position,H=11,pts=[new THREE.Vector3(FX,6.5,FZ),new THREE.Vector3(FX,H,FZ),new THREE.Vector3(FX,H,p.z),new THREE.Vector3(p.x,H,p.z),new THREE.Vector3(p.x,5,p.z)];
    const path=new THREE.CurvePath();for(let k=0;k<pts.length-1;k++)path.add(new THREE.LineCurve3(pts[k],pts[k+1]));
    const m=cabM(),tube=new THREE.Mesh(new THREE.TubeGeometry(path,48,.16,5,false),m);tube.visible=false;root.add(tube);
    const pulses=[0,1,2].map(()=>{const s=new THREE.Mesh(pulseG,new THREE.MeshBasicMaterial({color:0x7cf0c0}));s.visible=false;root.add(s);return s});
    return{path,tube,m,pulses,ph:Math.random()}});
  /* green zeros and ones falling into each unit while it drafts */
  const digit=ch=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.font="bold 54px ui-monospace,Menlo,monospace";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#39ff88";g.shadowColor="#39ff88";g.shadowBlur=10;g.fillText(ch,32,34);return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})};
  const DM=[digit("0"),digit("1")];
  W.zf.forEach(u=>{u.rain=[];for(let k=0;k<16;k++){const sp=new THREE.Sprite(DM[k%2].clone());sp.scale.set(1.1,1.1,1);sp.visible=false;sp.userData={x:(Math.random()-.5)*4.4,z:(Math.random()-.5)*2.6,v:4+Math.random()*4,y:5+Math.random()*7};u.g.add(sp);u.rain.push(sp)}
    /* pistons */
    u.pist=[-1.4,1.4].map(x=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,1.6,10),M(0x9aa3ad,{metalness:.7,roughness:.25}));c.position.set(x,3.9,-.9);u.g.add(c);return c})});
  // people & desks
  const H=homeZones({people:MODEL.people,delta:{Integrations:2}}).h;W.nP=H.length;W.H=H;W.seat=[];const per=[0,0,0,0,0];
  H.forEach((z,i)=>{W.seat[i]=seatOf(z,per[z]++)});
  W.desk=W.seat;const n=H.length;
  const IM=(geo,mat)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.castShadow=true;m.receiveShadow=true;root.add(m);return m};
  W.parts={top:IM(new THREE.BoxGeometry(4.7,.22,2.6),M(dark?0x4a4038:0xf4efe8,{roughness:.5})),legs:IM(new THREE.BoxGeometry(4.4,1.35,.25),M(dark?0x2b2b30:0xc9c9cf)),
    mon:IM(new THREE.BoxGeometry(2.1,1.25,.12),new THREE.MeshBasicMaterial()),stand:IM(new THREE.BoxGeometry(.25,.6,.25),M(0x55565c)),kb:IM(new THREE.BoxGeometry(1.5,.08,.5),M(dark?0x555555:0xe5e5ea)),
    seat:IM(new THREE.BoxGeometry(1.7,.25,1.6),M(0x30333a)),back:IM(new THREE.BoxGeometry(1.7,1.6,.22),M(0x30333a)),
    legL:IM(new THREE.CylinderGeometry(.22,.18,1.9,8),M(0xffffff)),legR:IM(new THREE.CylinderGeometry(.22,.18,1.9,8),M(0xffffff)),
    torso:IM(new THREE.CylinderGeometry(.55,.68,1.45,12),M(0xffffff,{roughness:.7})),head:IM(new THREE.SphereGeometry(.5,16,12),M(0xffffff,{roughness:.6})),
    hair:IM(new THREE.SphereGeometry(.53,16,10,0,Math.PI*2,0,Math.PI*.55),M(0xffffff,{roughness:.9})),
    armL:IM(new THREE.CylinderGeometry(.17,.15,1.35,8),M(0xffffff,{roughness:.7})),armR:IM(new THREE.CylinderGeometry(.17,.15,1.35,8),M(0xffffff,{roughness:.7})),
    bub:IM(new THREE.SphereGeometry(.7,12,8),new THREE.MeshBasicMaterial({color:0xffffff}))};
  const P_=W.parts;W.shirt=[];W.fz=[];
  H.forEach((z,i)=>{const sk=SKIN[(i*5)%SKIN.length],hr=HAIR[(i*7)%HAIR.length],pt=PANTS[i%PANTS.length],shirt=new THREE.Color(ZCOL[z]).lerp(new THREE.Color(i%3?0xffffff:0x000000),(i%4)*.08);
    P_.head.setColorAt(i,c.set(sk));P_.hair.setColorAt(i,c.set(hr));P_.legL.setColorAt(i,c.set(pt));P_.legR.setColorAt(i,c.set(pt));W.shirt[i]=shirt.clone();P_.torso.setColorAt(i,shirt);P_.armL.setColorAt(i,shirt);P_.armR.setColorAt(i,shirt);P_.mon.setColorAt(i,c.set(0x222226))});
  P_.torso.userData={k:"person"};P_.head.userData={k:"person"};W.hov.push(P_.torso,P_.head);
  W.vis=new Array(n).fill(true);W.anim=new Float32Array(n);W.ps=W.seat.map(s=>({x:s.x,z:s.z,yaw:s.yaw,mode:"sit",path:[],talk:0,ph:Math.random()*6}));W.walkers=0;
  placePeople(new Set(),new Set());
  W.MAX=2600;W.cards=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,1.0,.12),M(0xffffff,{roughness:.45}),W.MAX);W.cards.castShadow=true;
  for(let i=0;i<W.MAX;i++){W.cards.setMatrixAt(i,m4.makeScale(0,0,0));W.cards.setColorAt(i,c.set(0xf08c00))}root.add(W.cards);
  resetVS();ZN.forEach((s,z)=>{W.boards[z].scale.y=7;W.boards[z].position.y=3.5});
  return w}
function setPart(mesh,i,x,y,z,rx,yaw,rz,show){if(!show){mesh.setMatrixAt(i,_Z);return}_q.setFromEuler(_e.set(rx||0,yaw||0,rz||0,"YXZ"));_m.compose(_p.set(x,y,z),_q,_s);mesh.setMatrixAt(i,_m)}
function at3(px,pz,yaw,lx,ly,lz){const r=rot(yaw,lx,lz);return [px+r[0],ly,pz+r[1]]}
function placePeople(hidden,ghost){const P_=W.parts;
  for(let i=0;i<W.nP;i++){const s=W.seat[i],h=hidden.has(i),desk=!h||ghost.has(i);W.vis[i]=!h;const y=s.yaw;
    let q=at3(s.x,s.z,y,0,1.45,-2.3);setPart(P_.top,i,q[0],q[1],q[2],0,y,0,desk);q=at3(s.x,s.z,y,0,.68,-3.4);setPart(P_.legs,i,q[0],q[1],q[2],0,y,0,desk);
    q=at3(s.x,s.z,y,0,2.35,-3.15);setPart(P_.mon,i,q[0],q[1],q[2],0,y+Math.PI,0,desk);q=at3(s.x,s.z,y,0,1.82,-3.25);setPart(P_.stand,i,q[0],q[1],q[2],0,y,0,desk);
    q=at3(s.x,s.z,y,0,1.6,-1.8);setPart(P_.kb,i,q[0],q[1],q[2],0,y,0,desk);q=at3(s.x,s.z,y,0,1.0,.05);setPart(P_.seat,i,q[0],q[1],q[2],0,y,0,desk);q=at3(s.x,s.z,y,0,1.85,.85);setPart(P_.back,i,q[0],q[1],q[2],0,y,0,desk);
    if(h){const p=W.ps[i];p.mode="sit";p.path=[];p.x=s.x;p.z=s.z;p.yaw=s.yaw}
    pose(i,0)}
  Object.values(P_).forEach(o=>o.instanceMatrix.needsUpdate=true)}
function pose(i,tm){const P_=W.parts,p=W.ps[i],show=W.vis[i],y=p.yaw,busy=W.anim[i]>0;let q;
  if(p.mode==="sit"){const chill=!busy&&W.chill,lean=busy?.12:chill?-.34:-.1;
    q=at3(p.x,p.z,y,0,2.1,busy?-.15:.15);setPart(P_.torso,i,q[0],q[1],q[2],-lean,y,0,show);
    q=at3(p.x,p.z,y,0,3.15,busy?-.4:.15);setPart(P_.head,i,q[0],q[1],q[2],0,y,0,show);setPart(P_.hair,i,q[0],q[1]+.13,q[2],-.25,y,0,show);
    [-1,1].forEach(sg=>{q=at3(p.x,p.z,y,sg*.32,1.3,-.75);setPart(sg<0?P_.legL:P_.legR,i,q[0],q[1],q[2],Math.PI/2,y,0,show)});
    const ph=i*1.7,a=busy?Math.sin(tm*14+ph)*.08:0,b=busy?Math.sin(tm*14+ph+1.6)*.08:0;
    if(busy){q=at3(p.x,p.z,y,-.62,1.95+a,-.85);setPart(P_.armL,i,q[0],q[1],q[2],1.25,y,.1,show);q=at3(p.x,p.z,y,.62,1.95+b,-.85);setPart(P_.armR,i,q[0],q[1],q[2],1.25,y,-.1,show)}
    else if(chill){q=at3(p.x,p.z,y,-.62,3.05,.45);setPart(P_.armL,i,q[0],q[1],q[2],-2.5,y,.55,show);q=at3(p.x,p.z,y,.62,3.05,.45);setPart(P_.armR,i,q[0],q[1],q[2],-2.5,y,-.55,show)}
    else{q=at3(p.x,p.z,y,-.72,1.9,.1);setPart(P_.armL,i,q[0],q[1],q[2],.25,y,.15,show);q=at3(p.x,p.z,y,.72,1.9,.1);setPart(P_.armR,i,q[0],q[1],q[2],.25,y,-.15,show)}
    setPart(P_.bub,i,0,0,0,0,0,0,false)}
  else{const walk=p.mode==="walk",sw=walk?Math.sin(p.ph)*.5:0;
    q=at3(p.x,p.z,y,0,2.75,0);setPart(P_.torso,i,q[0],q[1],q[2],0,y,0,show);
    q=at3(p.x,p.z,y,0,3.8,0);setPart(P_.head,i,q[0],q[1],q[2],0,y,0,show);setPart(P_.hair,i,q[0],q[1]+.13,q[2],-.2,y,0,show);
    q=at3(p.x,p.z,y,-.3,1.0,0);setPart(P_.legL,i,q[0],q[1],q[2],sw,y,0,show);q=at3(p.x,p.z,y,.3,1.0,0);setPart(P_.legR,i,q[0],q[1],q[2],-sw,y,0,show);
    const g=p.mode==="talk"?Math.max(0,Math.sin(tm*3+i))*.9:0;
    q=at3(p.x,p.z,y,-.78,2.65,0);setPart(P_.armL,i,q[0],q[1],q[2],-sw*.8,y,.12,show);q=at3(p.x,p.z,y,.78,2.65+g*.25,-g*.3);setPart(P_.armR,i,q[0],q[1],q[2],sw*.8-g,y,-.12,show);
    const talk=p.mode==="talk"&&Math.sin(tm*2+i*1.3)>-.2;q=at3(p.x,p.z,y,.6,5.0,0);setPart(P_.bub,i,q[0],q[1],q[2],0,0,0,show&&talk)}}
/* walking: through the aisles between desk pods */
function gapX(z,x){const L=ZL[z];let best=L.x,bd=1e9;for(let c=0;c<=L.pc;c++){const gx=L.x+(c-L.pc/2)*19;const d=Math.abs(gx-x);if(d<bd){bd=d;best=gx}}return best}
function route(i,tz,tx){const s=W.seat[i],hz=W.H[i],st=rot(s.yaw,0,1.8),a={x:s.x+st[0],z:s.z+st[1]},g1=gapX(hz,a.x),bz=BZ(tz)+3.2,pts=[a,{x:g1,z:a.z}];
  if(hz!==tz){pts.push({x:g1,z:ZMID});const g2=gapX(tz,tx);pts.push({x:g2,z:ZMID},{x:g2,z:bz})}else pts.push({x:g1,z:bz});
  pts.push({x:tx,z:bz});return pts}
function startWalk(i,tz,tx,talk){const p=W.ps[i];if(p.mode!=="sit"||!W.vis[i])return false;const r=route(i,tz,tx);p.path=r.slice();p.back=r.slice().reverse().concat([{x:W.seat[i].x,z:W.seat[i].z}]);p.mode="walk";p.talk=talk;p.face=0;W.walkers++;return true}
function stepWalkers(dt,spd){const v=7*Math.min(2.2,Math.sqrt(Math.max(.5,spd)));
  for(let i=0;i<W.nP;i++){const p=W.ps[i];if(p.mode==="sit")continue;
    if(p.mode==="talk"){p.talk-=dt;p.yaw+=(0-p.yaw)*Math.min(1,dt*4);if(p.talk<=0){p.mode="walk";p.path=p.back;p.back=null}continue}
    const t=p.path[0];if(!t){if(p.back){p.mode="talk";continue}p.mode="sit";p.x=W.seat[i].x;p.z=W.seat[i].z;p.yaw=W.seat[i].yaw;W.walkers=Math.max(0,W.walkers-1);continue}
    const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz),stp=v*dt;p.ph+=dt*9;
    if(d<=stp){p.x=t.x;p.z=t.z;p.path.shift()}else{p.x+=dx/d*stp;p.z+=dz/d*stp;const ty=Math.atan2(-dx,-dz);let dy=ty-p.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;p.yaw+=dy*Math.min(1,dt*10)}}}
function resetWalkers(){if(!W.ps)return;W.ps.forEach((p,i)=>{const s=W.seat[i];p.mode="sit";p.path=[];p.back=null;p.x=s.x;p.z=s.z;p.yaw=s.yaw});W.walkers=0}
function huddle(z){const ids=[];for(let i=0;i<W.nP&&ids.length<5;i++)if(W.H[i]===z&&W.vis[i]&&W.ps[i].mode==="sit")ids.push(i);
  ids.forEach((i,k)=>startWalk(i,z,ZX(z)+(k-(ids.length-1)/2)*2.6,5.5))}
function dest(tk,o){const z=tk.z,x=ZX(z);
  switch(tk.st){
    case"q":{const j=tk.slot;return o.set(x+colX(z,tk.col)+((j%6)-2.5)*1.72,1.05+Math.floor(j/6)*1.18,BZ(z)+.35)}
    case"w":{const p=W.ps[tk.p],s=W.seat[tk.p];if(!p||!s)return o.set(x,1.6,ZZ(z));if(p.mode==="sit"){const q=at3(s.x,s.z,s.yaw,1.4,1.62,-2.2);return o.set(q[0],q[1],q[2])}const q=at3(p.x,p.z,p.yaw,.55,2.35,-.55);return o.set(q[0],q[1],q[2])}
    case"p":{const j=tk.slot;return o.set(x+((j%10)-4.5)*1.95,10.36+Math.floor(j/60)*.16,-80+Math.floor((j%60)/10)*2.3)}
    case"f":{const m=W.zf[tk.z].g.position;return o.set(m.x+((tk.id%3)-1)*1.15,3.75+((tk.id>>2)%2)*.35,m.z+.2)}
    case"d":return o.set(x,26,ZZ(z));
    default:return o.copy(DOOR)}}
function apply(e,anim){const c=e[1],id=e[2];let tk=VS.tk.get(id);
  if(c===0){if(!VS.free.length)return;tk={id,z:e[3],tag:e[4],st:"in",pos:new THREE.Vector3(),q:new THREE.Quaternion(),legs:[],i:VS.free.pop(),rw:false,fade:0,flash:0};
    tk.pos.set(ZX(e[3]),1.05,BZ(e[3])+.35);VS.tk.set(id,tk);return}
  if(!tk)return;
  if(c===6){tk.rw=true;tk.flash=1;return}
  leave(tk);
  if(c===1){tk.st="q";tk.col=e[3]<=1?0:e[3]-1;if(e[3]===1)tk.rw=true;const L=VS.cols[tk.z][tk.col];tk.slot=L.length;L.push(tk)}
  else if(c===2){tk.st="w";tk.p=e[3];tk.rw=false;VS.busy[e[3]]={id,z:tk.z,until:e[0]+e[5]};
    if(anim&&W.ps[e[3]]&&W.walkers<7){const cross=W.H[e[3]]!==tk.z,col=e[4];if(cross)startWalk(e[3],tk.z,ZX(tk.z)+colX(tk.z,col<=1?0:col-1),1.6)}}
  else if(c===3){tk.st="p";const L=VS.roof[tk.z];tk.slot=L.length;L.push(tk)}
  else if(c===4){tk.st="f";if(anim){VS.fact=1;VS.zfa[tk.z]=1}}
  else if(c===5){tk.st="d";const wk=Math.floor(e[0]/WK);if(wk===P.curWk)VS.shipW[tk.z]++}
  go(tk,anim)}
const FREEC=new THREE.Color(0xb3aa9c),FREECD=new THREE.Color(0x6b6862);
function freeT(side,S0){const S=S0||P.S,cf=S&&S[side+"Cfg"];if(!cf||!cf.free||!cf.auto)return Infinity;return((cf.facAt!=null?cf.facAt:cf.ev)+2)*WK}
function people(w,tm,dt,spd){const t=P.simT,P_=W.parts,c=tmpC;W.chill=w.side==="auto"&&t>=EV*WK;stepWalkers(dt,spd);const fT=freeT(w.side);let fc=false;
  for(let i=0;i<W.nP;i++){const b=VS.busy[i],busy=b&&b.until>t;W.anim[i]=busy?1:0;
    const fz=t>=fT&&FREE.has(i)&&!busy?1:0;if(W.fz[i]!==fz){W.fz[i]=fz;const sc=fz?(dark?FREECD:FREEC):W.shirt[i];P_.torso.setColorAt(i,sc);P_.armL.setColorAt(i,sc);P_.armR.setColorAt(i,sc);fc=true}
    if(busy)c.set(ZCOL[b.z]).multiplyScalar(1.3);else c.set(dark?0x1c1c20:0x2a2a2e);P_.mon.setColorAt(i,c);pose(i,tm)}
  ["torso","head","hair","armL","armR","legL","legR","bub"].forEach(k=>P_[k].instanceMatrix.needsUpdate=true);if(P_.mon.instanceColor)P_.mon.instanceColor.needsUpdate=true;
  if(fc)["torso","armL","armR"].forEach(k=>P_[k].instanceColor.needsUpdate=true)}
function initLabels(w){use(w);W.L={};const k=w.k;
  W.L.room=ZN.map((s,z)=>lab("room",`<b style="color:#${new THREE.Color(ZCOL[z]).getHexString()}">${ZNAME[z]}</b><span class="rs" id="rs${k}${z}"></span>`,new THREE.Vector3(ZX(z),.3,BZ(z)),{z}));
  W.L.col=[];ZN.forEach((s,z)=>COLNAME.forEach((n,c)=>W.L.col.push(lab("colh",n.replace("Waiting for ","Waiting for<br>"),new THREE.Vector3(ZX(z)+colX(z,c),8,BZ(z)+.3),{max:75,z,c}))));
  lab("bld","Partners (outside GrubTech)",new THREE.Vector3(-90,12.5,-67),{max:230,min:150});
  lab("bld","Entrance · requests come in",new THREE.Vector3(0,1,53),{max:200});
  W.L.room2=lab("bld","Meeting room",new THREE.Vector3(FX,6.5,FZ),{max:220});
  W.L.fac=lab("fac","Software factory",new THREE.Vector3(FX,9.4,FZ));W.L.fac.show=false;
  W.L.zf=ZN.map((s,z)=>{const L=ZL[z];return lab("fac","Factory",new THREE.Vector3(L.x-L.w/2+4.4,6.6,BZ(z)+6),{max:160})});
  W.L.ev=lab("ev","",new THREE.Vector3(0,30,-10));
  W.L.peak=lab("peak","",new THREE.Vector3());
  W.L.leave=lab("note","Left the team",new THREE.Vector3());W.L.hire=[lab("note","New hire",new THREE.Vector3()),lab("note","New hire",new THREE.Vector3())]}
function worldLabels(w){const S=P.S,t=P.simT,E=EV*WK;
  ZN.forEach((s,j)=>{const H=boardH(j),b=W.boards[j];b.scale.y+=(H-b.scale.y)*.1;b.position.y=b.scale.y/2});W.divs.forEach(([d,j])=>{d.scale.y=W.boards[j].scale.y;d.position.y=d.scale.y/2});
  W.signs.forEach(([sg,j])=>sg.position.y=W.boards[j].scale.y+1.6);
  W.L.col.forEach(o=>{o.pos.y=.5;o.pos.z=BZ(o.z)+1.6});W.L.room.forEach((o,j)=>{o.pos.set(ZX(j),W.boards[j].scale.y+1.6,BZ(j))});
  const ev=W.L.ev;ev.show=t>=E&&t<E+2.5*WK;if(ev.show){ev.d.innerHTML=S.sc.title;ev.pos.set(ZX(S.evZ),W.boards[S.evZ].scale.y+6,BZ(S.evZ))}
  let bz=0,bc=0,bv=0;ZN.forEach((s,j)=>{for(let c=0;c<3;c++){const n=VS.cols[j][c].length;if(n>bv){bv=n;bz=j;bc=c}}});
  const pk=W.L.peak;pk.show=bv>=12&&!ev.show;if(pk.show){pk.d.innerHTML=`Longest queue: <b>${bv}</b>`;pk.pos.set(ZX(bz)+colX(bz,bc),Math.ceil(bv/6)*1.18+2.4,BZ(bz))}
  const auto=w.side==="auto",DN=auto&&P.S&&P.S.autoCfg&&P.S.autoCfg.facDown,down=!!(DN&&t>=DN[0]*WK&&t<DN[1]*WK),on=auto&&t>=E&&!down;W.L.room2.show=true;W.fac.visible=false;W.L.fac.show=false;
  if(!VS.zfa)VS.zfa=[0,0,0,0,0];const tn=performance.now()/1000;W.zf.forEach((u,z)=>{u.g.visible=auto;W.L.zf[z].show=auto;if(!auto)return;const a=VS.zfa[z]=Math.max(0,VS.zfa[z]-.012);let nf=0;for(const tk of VS.tk.values())if(tk.st==="f"&&tk.z===z)nf++;const act=on?Math.max(a,Math.min(1,nf/2)):0;
    u.gear.rotation.z+=on?.02+act*.22:0;u.scrM.color.setHex(on?(act>.05?0x0f3a34:0x1b2a2a):0x26303c);u.bars.forEach((b,k)=>{b.visible=on;b.scale.y=on?.25+act*(.6+.5*Math.abs(Math.sin(tn*6+k*1.7))):0;b.position.y=1.7+b.scale.y*.5});u.lampM.color.setHex(!on?0x777777:act>.05?0x3ddc84:0xe0b040);
    u.act=act;u.pist.forEach((c,k)=>{c.position.y=3.9+(on?Math.sin(tn*(4+act*10)+k*Math.PI)*(.15+act*.45):0)});
    u.rain.forEach(sp=>{const d=sp.userData;sp.visible=on&&act>.05;if(!sp.visible)return;d.y-=d.v*.016*(1+act);if(d.y<3.6){d.y=11+Math.random()*3;d.x=(Math.random()-.5)*4.4}sp.position.set(d.x,d.y,d.z);sp.material.opacity=Math.min(1,(d.y-3.6)/2)});
    const cb=W.cables[z];cb.tube.visible=auto;cb.m.color.setHex(!on?0x55606a:act>.05?0x3ddc84:(dark?0x1d4d3a:0x2f7d5a));cb.pulses.forEach((pp,k)=>{pp.visible=on&&act>.05;if(!pp.visible)return;const f=((tn*.35*(1+act)+cb.ph+k/3)%1);cb.path.getPointAt(f,pp.position)});
    {const tx=down?"Factory · down":on?(act>.05?"Factory · drafting":"Factory · ready"):"Factory · off until the event";if(W.L.zf[z].d.textContent!==tx)W.L.zf[z].d.textContent=tx}});
  W.core.visible=auto;W.mtable.visible=!auto;{const tx=auto?(down?"AI core · down":"AI core"):"Meeting room";if(W.L.room2.d.textContent!==tx)W.L.room2.d.textContent=tx}
  if(auto){const C=W.coreParts,busy=W.zf.reduce((a,u)=>a+(u.act||0),0);C.gem.rotation.y+=on?.01+busy*.02:0;C.gem.rotation.x+=on?.004:0;C.gin.rotation.y-=on?.02+busy*.03:0;C.ring.rotation.z+=on?.015+busy*.02:0;C.gemM.color.setHex(down?0xd70015:on?0x3ddc84:0x6b7480);C.gin.material.color.setHex(on?(busy>.05?0x39ff88:0x1f9e5c):0x4a5058);const sc=1+(on?Math.sin(tn*3)*.04*(1+busy):0);C.gin.scale.setScalar(sc)}
  VS.fact=Math.max(0,VS.fact-.02);W.goldM.emissive.setHex(on?0x5a3c00:0x120c00);W.ring.rotation.z+=on?.04+VS.fact*.1:.005;W.ring.position.y=5.9+(on?Math.sin(performance.now()/400)*.25:0);W.glow.intensity=on?1.2+VS.fact*2:0;
  W.L.fac.d.textContent=on?"Software factory · on":"Software factory · off until the event";
  const hd=(t%8)/8,a=-1.1+2.2*hd;G.sunRel.set(Math.sin(a)*160,130+40*Math.cos(a),90);W.sun.color.setHSL(.1,.5*(1-Math.cos(a)*.7)*.5,dark?.7:.98)}
function shotPose(key,u,out){const S=P.S,z=S.area,x=ZX(z),zc=ZZ(z),vp=viewports()[0],asp=vp.w/vp.h,mob=asp<1.05,far=mob?1.5:(asp<1.4?1.22:1);let p,t;const k=key.split(":");
  switch(k[0]){
    case"establish":{const ox=x*.35,a=-.45+.6*u,r=(165-14*u)*far,h=(92-14*u)*far;p=V(ox+Math.sin(a)*r,h,Math.cos(a)*r);t=V(ox,0,-6);break}
    case"factory":{const m=WA.W.zf[z].g.position,mx=m.x,mz=m.z;if(u<.5){const a=.9-1.3*(u/.5);p=V(mx+Math.sin(a)*34*far,16*far,mz+Math.cos(a)*34*far);t=V(mx,3,mz)}else{const v=smooth((u-.5)/.5),a=-.4;p=LP(V(mx+Math.sin(a)*34*far,16*far,mz+Math.cos(a)*34*far),V(-40*far,125*far,170*far),v);t=LP(V(mx,3,mz),V(0,0,-6),v)}break}
    case"gate":{const ex=ZX(S.evZ),ez=ZZ(S.evZ);p=LP(V(ex*.5+40,38*far,ez+100*far),V(ex+20,40*far,ez+66*far),u);t=LP(V(ex*.5,2,ez+38),V(ex,3,ez-4),u);break}
    case"factoryEvent":{const ex=ZX(S.evZ),ez=ZZ(S.evZ),mx=(FX+ex)/2,mz=(FZ+ez)/2;p=LP(V(mx+44,30,mz+70),V(mx+26,44*far,mz+64*far),u);t=LP(V(FX,3,FZ),V(mx,3,mz),u);break}
    case"pressure":p=LP(V(x-52,44,zc+54),V(x-38,34,zc+38),u).add(mob?V(-10,14,14):V(0,0,0));t=V(x+2,3,zc-6);break;
    case"peak":{const c=+k[1],wx=x+colX(z,c),bz=BZ(z),sg=c<2?1:-1;use(WA);const H=Math.min(14,boardH(z)*.5)+1.5;p=LP(V(wx+sg*22,16,bz+38),V(wx+sg*14,11,bz+27),u);if(mob||far>1)p.add(V(0,8,20));t=V(wx-sg*1.5,H,bz);break}
    case"knock":{const kx=ZX(+k[1]),kz=ZZ(+k[1]);p=LP(V(kx-14,110*far,kz+92*far),V(kx-4,60*far,kz+50*far),u);t=V(kx,0,kz-4);break}
    case"finish":p=LP(V(x+42,32,zc+52),V(x+28,26,zc+42),u).add(mob||far>1?V(6,10,18):V(0,0,0));t=V(x-4,3,zc-2);break;
    case"end":p=LP(V(x+10,44,zc+62),V(0,215*far,165*far),smooth(u));t=LP(V(x,0,zc),V(0,0,-8),smooth(u));break;
    default:p=V(0,140*far,190*far);t=V(0,0,-6)}
  out.p=p;out.t=t;return out}

const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1),_Z=new THREE.Matrix4().makeScale(0,0,0);
// pose: busy typing (lean in, hands on keys) vs idle (lean back, arms down)
const split=()=>P.mode==="split"&&!!P.S;
const active=()=>split()?[WA,WB]:[WA];
function stageRect(){const r=$("stage").getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}}
function viewports(){const s=stageRect();if(!split())return [s];const port=s.h>s.w*1.05;
  return port?[{x:s.x,y:s.y,w:s.w,h:s.h/2,port},{x:s.x,y:s.y+s.h/2,w:s.w,h:s.h/2,port}]:[{x:s.x,y:s.y,w:s.w/2,h:s.h},{x:s.x+s.w/2,y:s.y,w:s.w/2,h:s.h}]}
function resize(){R.setSize(innerWidth,innerHeight,false)}

/* ================= visual state ================= */
const FACT=new THREE.Vector3(FX,4.2,FZ),UP=new THREE.Quaternion(),FLAT=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
function resetVS(){VS.tk.clear();VS.cols=ZN.map(()=>[[],[],[]]);VS.roof=ZN.map(()=>[]);VS.busy=new Array(W.nP||0).fill(null);VS.free=[];for(let i=(W.MAX||0)-1;i>=0;i--)VS.free.push(i);VS.shipW=ZN.map(()=>0);VS.fact=0;VS.zfa=[0,0,0,0,0];
  if(W.cards){for(let i=0;i<W.MAX;i++)W.cards.setMatrixAt(i,_Z);W.cards.instanceMatrix.needsUpdate=true}}
const qOf=st=>st==="q"||st==="d"?UP:FLAT;
function leave(tk){if(tk.st==="q"){const L=VS.cols[tk.z][tk.col];L.splice(tk.slot,1);for(let j=tk.slot;j<L.length;j++)L[j].slot=j}
  else if(tk.st==="p"){const L=VS.roof[tk.z];L.splice(tk.slot,1);for(let j=tk.slot;j<L.length;j++)L[j].slot=j}}
function go(tk,anim){tk.legs.length=0;
  if(tk.st==="f")return;
  if(tk.st==="d"){if(!anim)release(tk);return}
  if(!anim){dest(tk,tk.pos);tk.q.copy(qOf(tk.st))}}
function release(tk){if(tk.i!=null){W.cards.setMatrixAt(tk.i,_Z);VS.free.push(tk.i)}VS.tk.delete(tk.id)}
const tmpV=new THREE.Vector3(),tmpM=new THREE.Matrix4(),tmpS=new THREE.Vector3(),tmpC=new THREE.Color();
function animate(dt,spd){const sf=Math.sqrt(Math.max(1,spd));
  for(const tk of VS.tk.values()){
    if(tk.legs.length){const L=tk.legs[0];
      if(!L.on){L.on=true;L.from=tk.pos.clone();L.u=0;const d=L.f?FACT:dest(tk,tmpV);const dist=L.from.distanceTo(d);L.dur=clamp(.45+dist/75,.45,1.7)/sf;L.arc=Math.min(16,dist*.22);L.wait=0}
      const to=L.f?FACT:dest(tk,tmpV);if(L.u<1){L.u=Math.min(1,L.u+dt/L.dur);const u=ease(L.u);tk.pos.lerpVectors(L.from,to,u);tk.pos.y+=L.arc*Math.sin(Math.PI*u)}
      else{tk.pos.copy(to);if(L.f){L.wait+=dt;if(L.wait<.3/sf)continue;L.done=true}tk.legs.shift()}}
    else if(tk.st!=="d")dest(tk,tk.pos);
    tk.q.slerp(qOf(tk.st),Math.min(1,dt*6));
    if(tk.st==="d"&&!tk.legs.length){tk.fade+=dt*2.2*sf;if(tk.fade>=1){release(tk);continue}}
    if(tk.flash>0)tk.flash=Math.max(0,tk.flash-dt*.8)}}
function drawCards(){const s=tmpS;
  for(const tk of VS.tk.values()){const k=tk.tag?1.25:1;s.set(k*(1-tk.fade),k*(1-tk.fade),k*(1-tk.fade));tmpM.compose(tk.pos,tk.q,s);W.cards.setMatrixAt(tk.i,tmpM);
    tmpC.set(tk.st==="d"?0x2fb350:tk.tag?0x0a6ae0:tk.rw?0xe0322a:(tk.st==="q"?0xf08c00:0xe06a00));if(tk.flash>0)tmpC.lerp(new THREE.Color(0xff2d2d),tk.flash);W.cards.setColorAt(tk.i,tmpC)}
  W.cards.instanceMatrix.needsUpdate=true;if(W.cards.instanceColor)W.cards.instanceColor.needsUpdate=true}
/* ================= labels ================= */
function lab(cls,html,pos,opt){const d=document.createElement("div");d.className="l3 "+cls;d.innerHTML=html;$("lab"+CUR.k).appendChild(d);const o=Object.assign({d,pos,show:true,max:9999},opt||{});CUR.LBL.push(o);return o}
function drawLabels(w,vp,on){const v=tmpV,box=$("lab"+w.k);box.style.display=on?"":"none";if(!on)return;
  box.style.left=vp.x+"px";box.style.top=vp.y+"px";box.style.width=vp.w+"px";box.style.height=vp.h+"px";
  for(const o of w.LBL){if(!o.show){o.d.style.display="none";continue}v.copy(o.pos);v.x+=w.off;const dist=w.cam.position.distanceTo(v);v.project(w.cam);
    if(v.z>1||dist>o.max||(o.min&&dist<o.min)||Math.abs(v.x)>1.02||Math.abs(v.y)>1.05){o.d.style.display="none";continue}
    if(o.z!=null&&o.d.classList.contains("room")){const rs=o.d.querySelector(".rs");if(rs)rs.style.display=dist>190?"none":""}o.d.style.display="";o.d.style.transform=`translate(${((v.x+1)/2*vp.w).toFixed(1)}px,${((1-v.y)/2*vp.h).toFixed(1)}px) translate(-50%,-50%)`}}

/* ================= player ================= */
const P={S:null,mode:"split",side:"today",simT:0,playing:false,speed:1,cine:true,curWk:-1,ch:-1,hold:0,ended:false,slowUntil:0};
function sideLabel(side){const hire=P.S&&P.S.sc.id==="hire";return side==="auto"?(hire?"Automate instead":"With the software factory"):(hire?"Hire two engineers":"Today")}
function loadScene(id,cb){if(id!=="custom"&&!VB[id]){fetch("vb/"+id+".json").then(r=>r.json()).then(j=>{VB[id]=j;loadScene(id,cb)}).catch(()=>{VB[id]={};loadScene(id,cb)});return}
const sc=SCN.find(s=>s.id===id);const area=ZN.indexOf(VIEW[id]||sc.area),evZ=ZN.indexOf(sc.area);
  const S={sc,area,evZ,W0:EV-2,W1:sceneSpan(sc)};
  ["today","auto"].forEach(side=>{const cfg=sideCfg(sc,side,SEEDS[id][side]);const out=SIM.run(cfg);S[side+"Tr"]=out.trace;S[side+"Cfg"]=cfg;S[side]=analyse(out.trace,cfg,area);S[side+"HZ"]=homeZones(cfg);if(sc.market)S[side].mk=mkTrack(out.trace,sc.market.nb,sc.market.apps.length)});
  S.today.ch=buildChapters(S,"today");S.auto.ch=buildAutoChapters(S);S.splitCh=buildSplitChapters(S);
  if(sc.custom)sc.evs.slice(1).forEach(e=>{const t=(EV+e.w-1)*WK,d=BE[e.id],txt=d.what(e.p),c={t,at:t,key:"ev2",shot:"pressure",card:true,title:"Week "+e.w+": "+(e.id==="market"?"Enter "+MKTS[e.p.m][0]:d.name),text:txt,say:"Week "+e.w+". "+txt};
    [S.today.ch,S.auto.ch,S.splitCh].forEach(L=>{L.push(Object.assign({},c));L.sort((x,y)=>x.t-y.t)})});
  addIntro(S);addFillers(S);addStaff(S);addRisk(S);
  P.S=S;P.counted=false;$("tScene").textContent=sc.title;["lobby","result","finale"].forEach(x=>$(x).classList.remove("on"));
  buildTimeline();start();titleCard(GROUP[id].k+" · what if",sc.title,3.2);P.slowUntil=performance.now()+2600;if(cb)cb()}
function staffTot(){let n=0,t=0,e=0,p=0;Object.values(STAFF.staff).forEach(o=>{n+=o.N+o.prod;t+=o.tech+o.prod;e+=o.N;p+=o.prod});return{n,t,e,p,f:t-n}}
function addRisk(S){const rk=S.sc.risk;if(!rk)return;const id=S.sc.id,E=EV*WK;
  const put=(L,m,t,key,title,text,say)=>{for(let i=L.length-1;i>=0;i--)if(L[i].key==="fill"&&Math.abs(L[i].t-t)<40)L.splice(i,1);L.forEach(c=>{if(c.key!=="intro"&&c.key!=="end"&&c.key!==key&&Math.abs(c.t-t)<24)c.t=t+26,c.at=c.t});
    L.push({t,at:t,key,shot:"establish",card:true,title,text,say,vk:id+"/"+m+"/"+key});L.sort((a,b)=>a.t-b.t)};
  const t1=rk.w*WK+.3*WK;
  [["auto",S.auto.ch],["split",S.splitCh]].forEach(([m,L])=>{put(L,m,t1,"risk",rk.title,rk.text,rk.text);const e=L.find(c=>c.key==="end"),t2=(e?e.t:S.W1*WK-34)-.6;
    for(let i=L.length-1;i>=0;i--)if(L[i].key==="fill"&&Math.abs(L[i].t-t2)<40)L.splice(i,1);L.push({t:t2,at:t2,key:"fix",shot:"establish",card:true,title:"What to do about it",text:rk.fix,say:"What to do about it. "+rk.fix,vk:id+"/"+m+"/fix"});L.sort((a,b)=>a.t-b.t)})}
function addStaff(S){const fT=freeT("auto",S);if(!isFinite(fT)||fT>=S.W1*WK-60)return;const id=S.sc.id,T=staffTot();
  const text=`With the factory running, the floor needs <b>${T.n}</b> of its ${T.t} people at under 80% load: ${T.e} in engineering and QA (senior engineers who build with the factory, technical leads who review and approve, QA leads who test and release) plus the ${T.p} product and delivery roles. The other <b>${T.f}</b>, shown in grey, are free for new work. They are called in only when a queue backs up.`;
  const say=`Who's needed now. With the factory running, the floor needs ${T.n} of its ${T.t} people: ${T.e} in engineering and Q A, plus the ${T.p} product and delivery roles. The engineers kept are the senior ones who build with the factory, the technical leads who review and approve, and the Q A leads who test and release. The other ${T.f}, shown in grey, are free for new work. They're called in only when a queue backs up.`;
  [["auto",S.auto.ch],["split",S.splitCh]].forEach(([m,L])=>{let t=fT+WK*.4;const near=L.filter(c=>c.key!=="fill"&&Math.abs(c.t-t)<30);if(near.length)t=Math.max(...near.map(c=>c.t))+32;
    for(let i=L.length-1;i>=0;i--)if(L[i].key==="fill"&&Math.abs(L[i].t-t)<40)L.splice(i,1);
    L.push({t,at:t,key:"staff",shot:"establish",card:true,title:"Who the factory needs",text,say,vk:id+"/"+m+"/staff"});L.sort((x,y)=>x.t-y.t)})}
function buildSplitChapters(S){const hire=S.sc.id==="hire";const ch=S.auto.ch.map(c=>Object.assign({},c));
  ch[0]=Object.assign(ch[0],{title:"Side by side",text:`<b>Left: ${hire?"two new hires":"today"}.</b> <b>Right: ${hire?"no hires, automation instead":"the same weeks with the software factory"}.</b> Same people, same random draws, so until the event lands both floors move in lockstep. In the model, the factory switches on the week the event lands: it drafts specs, code and tests, and engineers review and approve.`});
  const ev=ch.find(c=>c.key==="event");if(ev)ev.text=S.sc.what+(S.auto.evN?` <b>${S.auto.evN}</b> event tickets (blue) land on both floors.`:"")+` Left: ${hire?"the two hires join":"today's set-up"}. Right: ${hire?"automation switches on instead":"the factory switches on"}. Watch where the cards pile up.`;
  const T=S.today,A=S.auto,z=S.area,zn=ZNAME[z].toLowerCase().replace("gc3 / gonline","G C 3"),E=EV*WK,id=S.sc.id;
  const dayOf=t=>Math.max(0,Math.round(calDays(t-E))),wv=(X,j,t)=>Math.round(at(X.wait[j],X,t)),lv=(X,j,t)=>{const v=at(X.lead[j],X,t);return v>=10?Math.round(v)+"":v.toFixed(1)};
  const L=hire?"With the two new hires":"On the left, today",Rr=hire?"with automation instead":"with the factory";
  const nw=n=>n===0?"nothing is waiting":n===1?"one request is waiting":n+" requests are waiting";
  ch.forEach(c=>{const m=c.at!=null?c.at:c.t;
    if(c.key==="normal")c.say=hire?"First, two ordinary weeks. Both offices look the same, because nothing has happened yet.":"First, two ordinary weeks. Both offices look the same, because nothing has happened yet. Watch the whiteboards: that's where waiting work piles up.";
    else if(c.key==="event")c.say=S.sc.what.replace(/GC3/g,"G C 3")+(A.evN?` That's ${A.evN} new pieces of work, shown in blue.`:"")+(hire?" On the left, the two hires join. On the right, automation switches on.":" On the left, the team handles it the way it does today. On the right, the factory switches on.")+" Watch where the folders pile up.";
    else if(c.key==="pressure"||c.key==="absorb"||c.key==="peak")c.say=`Day ${dayOf(m)}. ${L}: ${nw(wv(T,z,m))} in ${zn}, and each one takes about ${lv(T,z,m)} days. On the right, ${rr(nw(wv(A,z,m)))}, and a request takes about ${lv(A,z,m)} days.`+(c.key==="peak"?" This is where today's set-up hurts most.":"");
    else if(c.key==="knock"){const kz=+c.shot.split(":")[1];c.say=`Next door, ${ZNAME[kz].replace("GC3 / gOnline","G C 3")} feels it too. Today its queue reaches ${wv(T,kz,m)}. ${Rr[0].toUpperCase()+Rr.slice(1)}, it's ${wv(A,kz,m)}.`}
    else if(c.key==="finish"){if(A.evN&&A.t90!=null)c.say=`Day ${dayOf(A.t90)}. ${Rr[0].toUpperCase()+Rr.slice(1)}, ninety percent of the work is done.`+(T.t90!=null?` Today, the same work takes until day ${dayOf(T.t90)}.`:" Today, it still isn't finished.");
      else c.say=`Day ${dayOf(m)}. Today, ${zn} is only now getting back to normal. ${Rr[0].toUpperCase()+Rr.slice(1)}, ${nw(wv(A,z,m))}.`}
    else if(c.key==="end"){c.say=A.evN&&A.t90!=null&&T.t90!=null?`So here's the difference. ${Rr[0].toUpperCase()+Rr.slice(1)}, this is done on day ${dayOf(A.t90)}. Today, it's day ${dayOf(T.t90)}. Let's look at the result.`:`So here's the difference. ${Rr[0].toUpperCase()+Rr.slice(1)}, a typical ${zn} request takes about ${lv(A,z,S.W1*WK-1)} days. Today, it's ${lv(T,z,S.W1*WK-1)}. Let's look at the result.`}});
  function rr(x){return x}
  if(S.sc.market){const mk=S.sc.market,nm=mk.name.replace("the ",""),MT=T.mk,MF=A.mk,dd=x=>Math.round(calDays(x-E)),W1=S.W1*WK;
    let out=ch.filter(c=>c.key!=="finish"&&c.key!=="end");
    if(MF.open<W1)out.push({t:MF.open-6,key:"open1",shot:"finish",card:true,title:"Open for business",
      text:`Day ${dd(MF.open)}. With the factory, GrubTech opens in ${nm}: <b>${mk.apps[0]}</b> is live and restaurants start going live. Today, the first app is still being built.`,
      say:`Day ${dd(MF.open)}. On the right, GrubTech is open in ${nm}. ${mk.apps[0]} is live, and the first restaurants start trading. On the left, the first app is still being built.`});
    if(MT.open<W1)out.push({t:MT.open-6,key:"open2",shot:"pressure",card:true,title:"Today opens, at last",
      text:`Day ${dd(MT.open)}. Today, ${nm} finally opens. With the factory, <b>${locsLive(MF,MT.open)}</b> restaurant locations are already live and ${appsLive(MF,MT.open)} of ${mk.apps.length} apps are connected.`,
      say:`Day ${dd(MT.open)}. On the left, ${nm} finally opens. On the right, ${locsLive(MF,MT.open)} restaurant locations are already live, and ${appsLive(MF,MT.open)===mk.apps.length?"all "+mk.apps.length+" apps are":appsLive(MF,MT.open)+" apps are"} connected.`});
    const te=W1-34;out.push({t:te,key:"end",shot:"end",title:"Where it ends",
      text:`By day ${dd(te)}: today, <b>${locsLive(MT,te)}</b> of ${mk.locs} locations are live; with the factory, <b>${locsLive(MF,te)}</b>. And the rest of the integration work kept moving.`,
      say:`So here's the difference. With the factory, GrubTech opens in ${nm} about ${Math.round((dd(MT.open)-dd(MF.open))/7)} weeks sooner, and the rest of the integration work keeps moving. Let's look at the numbers.`});
    out.sort((a,b)=>a.t-b.t);for(let i=1;i<out.length;i++)if(out[i].t<out[i-1].t+30)out[i].t=out[i-1].t+30;
    ch.length=0;out.filter(c=>c.t<W1-8||c.key==="end").forEach(c=>ch.push(c))}
  return ch}
function chList(){const S=P.S;return split()?S.splitCh:S[P.side].ch}
function start(){P.playing=true;P.ended=false;P.hold=0;if(split()){WA.side="today";WB.side="auto"}else{WA.side=P.side="today"}applyMode();seek(P.S.W0*WK,true);camShot(true);updPlay()}
function applyMode(){const sp=split();WB.W.root.visible=sp;document.body.classList.toggle("split",sp);
  $("tSide").textContent=sp?"Side by side":sideLabel(WA.side);$("tSide").classList.toggle("auto",!sp&&WA.side==="auto");
  [WA,WB].forEach(w=>{w.W.fac.visible=false;w.W.L.fac.show=false});
  $("mode").querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.m===P.mode));
  $("shB").hidden=!sp;if(P.S)buildTimeline()}
function setSide(side,t){P.side=side;WA.side=side;applyMode();seek(t,true);camShot(false)}
function setMode(m){if(m===P.mode)return;P.mode=m;if(!P.S){applyMode();return}const t=P.simT;if(split()){WA.side="today";WB.side="auto"}else{WA.side=P.side="today"}applyMode();seek(t);camShot(false)}
function seek(t,narr){const S=P.S;P.curWk=Math.floor(t/WK);
  for(const w of active()){use(w);resetVS();resetWalkers();w.hud=t>=EV*WK;w.idx=0;const tr=S[w.side+"Tr"];while(w.idx<tr.length&&tr[w.idx][0]<=t){apply(tr[w.idx],false);w.idx++}}
  P.simT=t;const ch=chList();P.ch=-1;for(let i=0;i<ch.length;i++)if(ch[i].t<=t)P.ch=i;while(P.ch>0&&ch[P.ch-1].t===ch[P.ch].t)P.ch--;if(P.ch>=0){showCaption(ch[P.ch],false);if(narr)VO.chapter(ch[P.ch])}else showCaption(null);
  camShot(true);for(const w of active()){use(w);peopleState(w);drawCards()}}
function peopleState(w){const S=P.S,HZ=S[w.side+"HZ"],t=P.simT,hidden=new Set(),ghost=new Set();
  for(let i=MODEL.people.length;i<W.nP;i++){if(!(HZ.add.includes(i)&&t>=HZ.wk*WK))hidden.add(i)}
  HZ.leave.forEach(i=>{if(t>=HZ.wk*WK){hidden.add(i);ghost.add(i)}});
  const key=[...hidden].join(",");if(key!==w.pk){w.pk=key;placePeople(hidden,ghost)}
  const L=W.L.leave;L.show=HZ.leave.length>0&&t>=HZ.wk*WK&&t<(HZ.wk+3)*WK;if(L.show){const d=W.desk[HZ.leave[0]];L.pos.set(d.x,4.6,d.z+2)}
  W.L.hire.forEach((o,k)=>{const i=HZ.add[k];o.show=i!=null&&t>=HZ.wk*WK&&t<(HZ.wk+3)*WK;if(o.show){const d=W.desk[i];o.pos.set(d.x,4.6,d.z+2)}})}
function finish(){P.playing=false;P.ended=true;updPlay();countFilm();showResult()}
function step(dtReal){const S=P.S;if(!S)return P.speed;
  let spd=P.speed;const now=performance.now();if(now<P.slowUntil)spd*=.3;
  if(P.hold>0){P.hold-=dtReal;if(P.hold<=0){if(!split()&&P.side==="today")setSide("auto",S.W0*WK);else finish()}return spd}
  if(!P.playing)return spd;
  let t1=Math.min(S.W1*WK,P.simT+dtReal*spd*WK/SEC_PER_WEEK);
  const ch=chList();P.held=false;if(VO.on&&VO.busy()&&ch[P.ch+1]){const nt=ch[P.ch+1].t;if(nt-P.simT<WK)t1=P.simT+(t1-P.simT)*.35;if(t1>=nt-.5){t1=Math.max(P.simT,nt-.5);P.held=true}}
  const wk=Math.floor(t1/WK);if(wk!==P.curWk){P.curWk=wk;active().forEach(w=>w.VS.shipW=ZN.map(()=>0))}
  for(const w of active()){use(w);const tr=S[w.side+"Tr"];while(w.idx<tr.length&&tr[w.idx][0]<=t1){apply(tr[w.idx],true);w.idx++}}
  P.simT=t1;while(P.ch+1<ch.length&&ch[P.ch+1].t<=t1&&!(VO.on&&VO.busy())){P.ch++;showCaption(ch[P.ch],true);camShot(false)}
  if(t1>=S.W1*WK&&!(VO.on&&VO.busy())){if(!split()&&P.side==="today"){P.hold=3.2;const h=S.sc.id==="hire"?"Now the same weeks with automation, and no new hires":"Now the same weeks, with the software factory";titleCard("Replay",h,3.0);VO.say("replay",h)}else P.hold=1.2}
  return spd}



/* the briefing at the start of every film: what happens, for how long, who does what, how to read the office */
const ROLE="Five teams share the floor: integrations connects the delivery apps, G C 3 runs ordering, store apps handles menus and point-of-sale, support takes restaurant incidents, and platform keeps the rest running.";
function addIntro(S){[["split",S.splitCh],["today",S.today.ch],["auto",S.auto.ch]].forEach(([m,L])=>L.forEach((c,i)=>{if(!c.vk)c.vk=S.sc.id+"/"+m+"/"+i}));const id=S.sc.id,hire=id==="hire",wks=S.W1-S.W0,dys=Math.round(calDays(wks*WK)),zn=ZNAME[S.area].replace("GC3 / gOnline","G C 3").toLowerCase().replace("g c 3","G C 3");
  const what=S.sc.what.replace(/GC3/g,"G C 3");
  const span=`We watch ${wks} weeks, about ${dys} days, starting two weeks before it happens.`;
  const read="Each folder is a request: on a whiteboard it's waiting, on a desk it's being worked on. Blue folders are this event's work.";
  const fac="With the factory, a gold unit in each team drafts the work, and engineers review it.";
  const watch=`Watch ${zn}: that's where it lands.`;
  const mk=(m,txt)=>({t:S.W0*WK,at:S.W0*WK,key:"intro",shot:"establish",title:"What you're about to see",text:txt,say:txt,vk:id+"/"+m+"/intro"});
  const sp=`Here's the scenario. ${what} ${span} ${ROLE} ${read} ${hire?"On the left, GrubTech hires two more integration engineers. On the right, no new hires: the software factory instead.":"On the left is GrubTech as it works today. On the right, the very same weeks with the software factory."} ${fac} ${watch}`;
  const td=`Here's the scenario. ${what} ${span} ${ROLE} ${read} ${hire?"First, you'll see GrubTech with two new integration engineers. Then the same weeks with automation instead.":"First, you'll see GrubTech as it works today. Then we replay the same weeks with the software factory."} ${watch}`;
  const au=`Now the same ${wks} weeks, with the same requests arriving, but with the software factory switched on when the event lands. ${fac} ${watch}`;
  [S.splitCh,S.today.ch,S.auto.ch].forEach(L=>L.forEach(c=>{if(c.t<=S.W0*WK+1){c.t=S.W0*WK+.9*WK;c.at=c.t}}));
  S.splitCh.unshift(mk("split",sp));S.today.ch.unshift(mk("today",td));S.auto.ch.unshift(mk("auto",au))}
/* spoken status lines that fill long quiet stretches between chapters */
function addFillers(S){const id=S.sc.id,E=EV*WK,end=S.W1*WK,z=S.area,T=S.today,A=S.auto,G=1.1*WK;
  const zn=ZNAME[z].replace("GC3 / gOnline","GC3").toLowerCase().replace("gc3","GC3"),dayOf=t=>Math.max(0,Math.round(calDays(t-E)));
  const wv=(X,t)=>Math.round(at(X.wait[z],X,t)),lv=(X,t)=>{const v=at(X.lead[z],X,t);return v>=10?String(Math.round(v)):v.toFixed(1)};
  const nw=n=>n===0?"nothing is waiting":n===1?"one request is waiting":n+" requests are waiting";
  const mk=S.sc.market,na=mk?mk.apps.length:0;
  function line(m,t,k){const d=dayOf(t);
    if(t<E)return{title:"A normal week",body:k%2?"Requests arrive, wait on the whiteboards, and engineers pick them up one at a time. Nothing unusual yet.":"Both offices are busy with ordinary work: fixes, menu changes and small requests. Watch the whiteboards."};
    if(mk&&T.mk&&A.mk){const aT=appsLive(T.mk,t),aF=appsLive(A.mk,t),lT=locsLive(T.mk,t),lF=locsLive(A.mk,t);
      if(m==="split")return{title:"Day "+d,body:`With the factory, ${aF} of ${na} ${na>1?"apps are":"app is"} live and ${lF} restaurant locations are trading. Today, ${aT} ${aT===1?"app is":"apps are"} live and ${lT} locations.`};
      const X=m==="auto"?A.mk:T.mk,a=appsLive(X,t),l=locsLive(X,t);return{title:"Day "+d,body:`${a} of ${na} ${na>1?"apps are":"app is"} live so far, and ${l} restaurant locations are trading. In ${zn}, ${nw(wv(m==="auto"?A:T,t))}.`}}
    if(m==="split"){const tt=wv(T,t),ff=wv(A,t);return{title:"Day "+d,body:k%2?`In ${zn}, ${nw(tt)} today, against ${ff} with the factory. A request takes about ${lv(T,t)} days today, and ${lv(A,t)} with the factory.`:`Still in ${zn}: today ${nw(tt)}; with the factory, ${nw(ff)}. That's ${lv(T,t)} days a request against ${lv(A,t)}.`}}
    const X=m==="auto"?A:T,pr=X.evN?Math.round(at(X.evDone,X,t)*100):null;
    return{title:"Day "+d,body:`In ${zn}, ${nw(wv(X,t))}, and a request takes about ${lv(X,t)} days.`+(pr!=null&&pr<100?` ${pr} percent of the event work is done.`:"")}}
  [["split",S.splitCh],["today",S.today.ch],["auto",S.auto.ch]].forEach(([m,L])=>{L.forEach((c,i)=>{if(!c.vk)c.vk=id+"/"+m+"/"+i});const add=[];let k=0;
    for(let i=0;i<L.length;i++){const a=L[i].t,b=i+1<L.length?L[i+1].t:end,gap=b-a;if(gap<1.7*WK)continue;const n=Math.floor(gap/G)-1;
      for(let j=1;j<=n;j++){const t=a+gap*j/(n+1);const l=line(m,t,k++);add.push({t,at:t,key:"fill",shot:"pressure",title:l.title,text:l.body,say:l.title+". "+l.body,vk:id+"/"+m+"/f"+Math.round(t)})}}
    L.push(...add);L.sort((x,y)=>x.t-y.t)})}
/* ================= captions & title cards ================= */
function showCaption(c,fresh){if(!c){$("capK").textContent="";$("capH").textContent="";$("capP").innerHTML="";return}
  const S=P.S,L=chList(),i=L.indexOf(c),n=L.length;
  $("capK").textContent=`Chapter ${i+1} of ${n} · ${split()?"Side by side":sideLabel(P.side)}`;$("capH").textContent=c.title;$("capP").innerHTML=c.text;
  const box=$("capBox");box.classList.remove("in");void box.offsetWidth;box.classList.add("in");
  if(fresh){VO.chapter(c);if(c.card){titleCard(c.key==="event"?GROUP[S.sc.id].k:("Chapter "+(i+1)),c.title,2.6);P.slowUntil=performance.now()+2200}}}
function titleCard(k,h,sec){$("tcK").textContent=k;$("tcH").textContent=h;const t=$("tc");t.classList.add("on");clearTimeout(P.tcT);P.tcT=setTimeout(()=>t.classList.remove("on"),sec*1000)}

/* ================= voiceover ================= */
const SAYFIX=t=>t.replace(/\bUber\b/g,"Oober").replace(/\bGlovo\b/g,"Glowvo").replace(/\blive\b/g,"lyve").replace(/\bDiDi\b/g,"Dee Dee").replace(/\bBaemin\b/g,"Bay-min").replace(/\bMeituan\b/g,"May-twahn").replace(/GC3 \/ gOnline|GC3/g,"G C 3");
/* custom scenarios have no recorded clips: use the most natural female English voice the device offers */
let _bv=null;function bestVoice(){if(_bv)return _bv;if(!window.speechSynthesis)return null;const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));if(!vs.length)return null;
  const male=/Daniel|Alex|Fred|Arthur|Aaron|Guy|David|Mark|George|Ryan|Eric|Tom|Oliver|Rishi|Thomas|male/i;
  const pref=[/Ava.*(Premium|Enhanced)|Zoe.*(Premium|Enhanced)|Samantha.*(Premium|Enhanced)/i,/(Aria|Jenny|Ava|Emma|Sonia|Libby|Natasha).*(Natural|Online)/i,/Natural|Neural|Premium|Enhanced/i,/Google US English/i,/Google UK English Female/i,/Samantha|Ava|Allison|Susan|Zoe|Karen|Moira|Tessa|Serena|Victoria/i];
  for(const r of pref){const v=vs.find(x=>r.test(x.name)&&!male.test(x.name));if(v)return _bv=v}
  return _bv=vs.find(x=>!male.test(x.name))||vs[0]}
if(window.speechSynthesis){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{_bv=null;bestVoice()}}
const VB={},LIVE=new Set();let LBLF=0;
const VO={on:true,cur:null,
  busy(){const c=this.cur;return !!(c&&!c.ended&&(c._pend||!c.play||!c.paused))},
  key(c){const S=P.S;return c.vk||(S.sc.id+"/"+(split()?"split":P.side)+"/"+chList().indexOf(c))},
  chapter(c){if(!this.on||!P.S)return;this.play(this.key(c),c.say||(c.title+". "+c.text.replace(/<[^>]+>/g,"")))},
  say(k,text){if(!this.on||!P.S)return;this.play(P.S.sc.id+"/"+k,text)},
  play(k,text){this.stop();const src=(VB[k.split("/")[0]]||{})[k];
    if(src){const a=new Audio(src);a.volume=.95;a._pend=true;a.onplaying=()=>{a._pend=false};this.cur=a;LIVE.add(a);a.onended=()=>LIVE.delete(a);a.play().catch(()=>{LIVE.delete(a);if(this.cur===a)this.cur=null})}
    else if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(SAYFIX(text.replace(/·/g,",")));u.rate=1.02;const v=bestVoice();if(v)u.voice=v;u.rate=.98;u.pitch=1.02;
      const st={ended:false,paused:false};u.onend=u.onerror=()=>st.ended=true;this.cur=st;speechSynthesis.speak(u)}},
  stop(){LIVE.forEach(a=>{a.pause();a._pend=false});LIVE.clear();if(this.cur&&this.cur.pause)this.cur.pause();if(window.speechSynthesis)speechSynthesis.cancel();this.cur=null},
  toggle(){this.on=!this.on;if(!this.on)this.stop();$("bVo").textContent=this.on?"Voice on":"Voice off";$("bVo").setAttribute("aria-pressed",this.on)}};


/* ================= CEO walk: first-person view of the floor ================= */
const POV={on:false,free:false,x:0,z:46,yaw:Math.PI,pitch:-.12,path:[],stop:0,look:null,i:0,keys:{},last:0,drag:null};
const EYE=6.2,POVB={x0:-110,x1:98,z0:-46,z1:48};
function povBoard(z){return{p:{x:ZX(z)+(((POV.i*37)%3)-1)*7,z:BZ(z)+14},look:{x:ZX(z),y:5,z:BZ(z)},what:"the "+ZNAME[z]+" whiteboard"}}
function povFactory(){const z=P.S?P.S.area:0,m=WA.W.zf[z].g.position;return{p:{x:m.x+9,z:m.z+10},look:{x:m.x,y:3,z:m.z},what:"the software factory"}}
function povBehind(i){const s=WA.W.seat[i];if(!s)return null;const b=at3(s.x,s.z,s.yaw,1.2,0,4.6),l=at3(s.x,s.z,s.yaw,0,2.6,-2.2);return{p:{x:b[0],z:b[2]},look:{x:l[0],y:l[1],z:l[2]},what:"an engineer at work",pi:i}}
/* where is the action right now? newest chapter first, then people on the event's work, then the longest queue */
function povAction(chFocus){const S=P.S,V=WA.VS,t=P.simT;POV.i++;
  if(chFocus!=null)return chFocus==="fac"?povFactory():povBoard(chFocus);
  const cand=[];V.busy.forEach((b,i)=>{if(!b||b.until<=t)return;const tk=V.tk.get(b.id);if(tk&&tk.tag&&i!==POV.lastP)cand.push(i)});
  const q=ZN.map((_,z)=>V.cols[z][0].length+V.cols[z][1].length+V.cols[z][2].length),qz=q.indexOf(Math.max(...q));
  const step=POV.i%3;
  if(step!==2&&cand.length){const near=cand.sort((a,b)=>Math.hypot(WA.W.seat[a].x-POV.x,WA.W.seat[a].z-POV.z)-Math.hypot(WA.W.seat[b].x-POV.x,WA.W.seat[b].z-POV.z))[Math.min(cand.length-1,POV.i%2)];const o=povBehind(near);if(o){POV.lastP=near;return o}}
  if(step===2&&split()&&POV.i%6===5)return povFactory();
  return povBoard(q[qz]>0?qz:S.area)}
function povGo(st){POV.path=[{x:POV.x,z:ZMID},{x:st.p.x,z:ZMID},st.p];if(Math.abs(POV.z-ZMID)<2)POV.path.shift();POV.look=st.look;POV.stop=0;POV.dwell=st.pi!=null?5:6.5}
function povPlan(chFocus){povGo(povAction(chFocus))}
function povChFocus(){const ch=chList()[P.ch];if(!ch)return null;const sh=ch.shot||"";if(sh.startsWith("knock"))return +sh.split(":")[1];if(sh==="factory")return "fac";return P.S.area}
/* desks block the way in free walk */
function povBlocked(x,z){for(let k=0;k<ZL.length;k++){const L=ZL[k];for(let p=0;p<L.pc*L.pr;p++){const c=podC(k,p);if(Math.abs(x-c.x)<7.5&&Math.abs(z-c.z)<6.8)return true}}return false}
function setPov(on){POV.on=on;document.body.classList.toggle("pov",on);$("bPov").textContent=on?"Leave the floor":"Walk the floor";$("povHint").hidden=!on;
  [WA,WB].forEach(w=>{w.cam.fov=on?64:40;w.cam.updateProjectionMatrix()});
  if(on){if(!P.cine)setCine(true);POV.free=false;POV.x=0;POV.z=46;POV.yaw=Math.PI;POV.pitch=-.12;POV.i=0;POV.ch=-2;POV.path=[];POV.last=performance.now();povHint()}else camShot(false)}
function povHint(){$("povHint").innerHTML=POV.free?`Walking freely: <b>↑ ↓</b> to walk, <b>← →</b> to turn, drag to look. <button class="btn" id="povRes">Resume the tour</button>`:`Guided walk: you're the CEO, following the action: the team the event hits, people working on it, the longest queues. Take over with the <b>arrow keys</b> or by dragging.`;
  const b=$("povRes");if(b)b.onclick=()=>{POV.free=false;POV.path=[];POV.ch=-2;povHint()}}
function povTake(){if(!POV.free){POV.free=true;POV.path=[];povHint()}}
function povUpdate(ca){const now=performance.now(),dt=Math.min(.05,(now-POV.last)/1000);POV.last=now;let moving=false;
  if(POV.free){const k=POV.keys,f=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0),r=(k.d?1:0)-(k.a?1:0),turn=(k.arrowright?1:0)-(k.arrowleft?1:0);
    POV.yaw-=turn*dt*1.8;const sp=16*dt;if(f||r){moving=true;const nx=POV.x+(-Math.sin(POV.yaw)*f+Math.cos(POV.yaw)*r)*sp,nz=POV.z+(-Math.cos(POV.yaw)*f-Math.sin(POV.yaw)*r)*sp;if(!povBlocked(nx,nz)){POV.x=nx;POV.z=nz}else if(!povBlocked(nx,POV.z))POV.x=nx;else if(!povBlocked(POV.x,nz))POV.z=nz}}
  else{if(POV.ch!==P.ch){POV.ch=P.ch;povPlan(povChFocus())}
    if(!POV.path.length){POV.stop+=dt;if(POV.stop>(POV.dwell||6)||!POV.look)povPlan(null)}
    if(POV.path.length){const t=POV.path[0],dx=t.x-POV.x,dz=t.z-POV.z,d=Math.hypot(dx,dz),sp=11*dt;
      if(d<.6)POV.path.shift();else{moving=true;POV.x+=dx/d*Math.min(sp,d);POV.z+=dz/d*Math.min(sp,d);const want=Math.atan2(-dx,-dz);let dy=want-POV.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));POV.yaw+=dy*Math.min(1,dt*3);POV.pitch+=(-.1-POV.pitch)*Math.min(1,dt*2)}}
    else if(POV.look){const dx=POV.look.x-POV.x,dz=POV.look.z-POV.z,want=Math.atan2(-dx,-dz)+Math.sin(POV.stop*.4)*.08;let dy=want-POV.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));POV.yaw+=dy*Math.min(1,dt*2);
      const wp=Math.atan2(POV.look.y-EYE,Math.hypot(dx,dz));POV.pitch+=(wp-POV.pitch)*Math.min(1,dt*2)}}
  POV.x=clamp(POV.x,POVB.x0,POVB.x1);POV.z=clamp(POV.z,POVB.z0,POVB.z1);
  const bob=moving?Math.sin(now/170)*.12:0;ca.position.set(POV.x,EYE+bob,POV.z);
  const cp=Math.cos(POV.pitch);CAM.tgt.set(POV.x-Math.sin(POV.yaw)*cp*10,EYE+Math.sin(POV.pitch)*10,POV.z-Math.cos(POV.yaw)*cp*10);ca.lookAt(CAM.tgt)}
function povWire(){$("bPov").onclick=()=>setPov(!POV.on);
  addEventListener("keydown",e=>{if(!POV.on||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){POV.keys[k]=true;povTake();e.preventDefault()}});
  addEventListener("keyup",e=>{POV.keys[e.key.toLowerCase()]=false});
  const st=$("stage");st.addEventListener("pointerdown",e=>{if(!POV.on)return;POV.drag={x:e.clientX,y:e.clientY,yaw:POV.yaw,pitch:POV.pitch,touch:e.pointerType==="touch"}});
  addEventListener("pointermove",e=>{const d=POV.drag;if(!POV.on||!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)povTake();
    POV.yaw=d.yaw-dx*.005;if(d.touch){POV.keys.w=dy<-20;POV.keys.s=dy>20}else POV.pitch=clamp(d.pitch-dy*.004,-.9,.5)});
  addEventListener("pointerup",()=>{if(POV.drag&&POV.drag.touch){POV.keys.w=POV.keys.s=false}POV.drag=null})}
/* ================= camera ================= */
const CAM={from:null,start:0,dur:2.6,tgt:new THREE.Vector3()};
const V=(x,y,z)=>new THREE.Vector3(x,y,z),LP=(a,b,u)=>a.clone().lerp(b,u);
function boardH(z){let m=0;for(let c=0;c<3;c++)m=Math.max(m,VS.cols[z][c].length);return Math.max(7,Math.ceil(m/6)*1.18+2.2)}
function camShot(cut){CAM.from={p:WA.cam.position.clone(),t:CAM.tgt.clone()};CAM.start=performance.now();CAM.cut=cut}
function camUpdate(){const S=P.S,ca=WA.cam;
  if(POV.on&&S){povUpdate(ca)}
  else if(P.cine&&S){const ch=chList(),c=ch[P.ch]||{key:"x",shot:"establish",t:S.W0*WK};
    const nx=ch[P.ch+1]?ch[P.ch+1].t:S.W1*WK,u=clamp((P.simT-c.t)/Math.max(1,nx-c.t),0,1),o={};shotPose(c.shot,u,o);
    const b=CAM.cut?1:smooth(clamp((performance.now()-CAM.start)/(CAM.dur*1000),0,1));
    if(CAM.from&&b<1){ca.position.lerpVectors(CAM.from.p,o.p,b);CAM.tgt.lerpVectors(CAM.from.t,o.t,b)}else{ca.position.copy(o.p);CAM.tgt.copy(o.t)}
    const nowR=performance.now();CAM.drift=(CAM.drift||0)+(P.held||!P.playing?0:0)+(P.held?Math.min(.05,(nowR-(CAM.lastR||nowR))/1000):-Math.min(CAM.drift||0,.02));CAM.lastR=nowR;
    if(CAM.drift>0){const ang=CAM.drift*.06,dx=ca.position.x-CAM.tgt.x,dz=ca.position.z-CAM.tgt.z,c=Math.cos(ang),s_=Math.sin(ang);ca.position.x=CAM.tgt.x+dx*c-dz*s_;ca.position.z=CAM.tgt.z+dx*s_+dz*c}
    ca.lookAt(CAM.tgt)}
  else if(!P.cine)ctl.update();
  WB.cam.position.copy(ca.position);WB.cam.position.x+=OFF;WB.cam.quaternion.copy(ca.quaternion)}
function setCine(on){if(!on&&POV.on)setPov(false);P.cine=on;ctl.enabled=!on;document.body.classList.toggle("free",!on);$("bCam").textContent=on?"Free camera":"Cinematic camera";
  if(on)camShot(false);else{ctl.target.copy(CAM.tgt);ctl.update()}}

/* ================= money: groups, cost ================= */
const PIPE="https://claude.ai/artifact/N6hYuP8sWkFtoUjS52WFAq#pipeline",DASH="https://claude.ai/artifact/N6hYuP8sWkFtoUjS52WFAq";
const GROUP={new_app:{g:"grow",k:"New market"},chain:{g:"grow",k:"New market"},country:{g:"grow",k:"New market"},
  gc3:{g:"save",k:"Operations"},support:{g:"save",k:"Operations"},ramadan:{g:"save",k:"Operations"},hire:{g:"save",k:"Operations"},leaves:{g:"save",k:"Operations"},
  outage:{g:"win",k:"Operations"},api_change:{g:"win",k:"Operations"},webhooks:{g:"win",k:"Operations"}};
["spain","portugal","uk","germany"].forEach(k=>GROUP["market_"+k]={g:"grow",k:"New market"});
["fac_down","fac_approvers","fac_partner","fac_trust"].forEach(k=>GROUP[k]={g:"fac",k:"Factory risk"});
let MKT="spain";try{MKT=localStorage.getItem("gt_mkt")||"spain"}catch(e){}
const ORDER_BASE=["MARKET","new_app","chain","gc3","support","ramadan","hire","leaves","outage","api_change","webhooks","fac_down","fac_approvers","fac_partner","fac_trust"];
const ORDER_IDS=()=>ORDER_BASE.map(x=>x==="MARKET"?"market_"+MKT:x);
function assumpInit(){}
const isWin=id=>["new_app","chain","country"].includes(id);
const RUNH=139941*.043/160;
const STG=["Building","Rework (sent back)","Code review","QA testing"];
function costAt(S,side,t){const A=S[side],o=[0,1,2,3].map(q=>at(A.cost[q],A,t));o.push(side==="auto"?Math.max(0,t-EV*WK)*RUNH:0);return o}
function costCmp(S,t){const T=costAt(S,"today",t),F=costAt(S,"auto",t),vT=at(S.today.vol,S.today,t),vF=at(S.auto.vol,S.auto,t);
  if(vT<5||vF<5)return null;const k=vF/vT,base=T.slice(0,4).map(v=>v*k);base.push(0);return {base,F,vF,saved:base.map((b,i)=>b-F[i]),tot:base.reduce((a,b)=>a+b,0)-F.reduce((a,b)=>a+b,0)}}
const daysSooner=id=>{const r=RES.sc[id];return r&&r.today.proj?r.today.proj.days-r.auto.proj.days:0};
const k$=v=>v>=1e6?"$"+(v/1e6).toFixed(2)+"M":v>=1000?"$"+(v/1000).toFixed(v>=1e4?0:1)+"k":"$"+Math.round(v);
/* market tracking: when each delivery app goes live, when each group of ten restaurants goes live */
function mkTrack(tr,nb,na){na=na||3;const st=new Map(),grp={};for(const e of tr){if(e[1]===0)st.set(e[2],e[4]);else if(e[1]===5){const g=st.get(e[2]);if(g)(grp[g]=grp[g]||[]).push(e[0])}}
  const c90=g=>{const a=(grp[g]||[]).sort((x,y)=>x-y);return a.length>=50?a[Math.ceil(.9*55)-1]:Infinity};
  const apps=Array.from({length:na},(_,i)=>"c"+i).map(c90),open=Math.min(...apps);
  const live=[];for(let b=0;b<nb;b++){const a=grp["b"+b]||[];live.push(a.length>=2?Math.max(open,Math.max(...a)):Infinity)}
  return {apps:apps.sort((x,y)=>x-y),open,live:live.sort((x,y)=>x-y)}}
const appsLive=(m,t)=>m.apps.filter(x=>x<=t).length,locsLive=(m,t)=>m.live.filter(x=>x<=t).length*10;
/* per-scene cost saving (background, for the lobby) */
const PRE={};let preBusy=false;
function sceneSpan(sc){const r=RES.sc[sc.id];const pd=r.today.proj?r.today.proj.days:null;if(sc.custom){let sp=Math.max(6,sc.lastW-EV+5);if(pd&&pd<900)sp=Math.max(sp,sc.firstW-EV+Math.ceil(pd/7)+2);if(sc.market)sp=Math.max(sp,sc.market.W-EV+18);return Math.min(33,EV+clamp(sp,6,19))}let span=sc.today.mult?Math.max(...sc.today.mult.map(m=>m.to))-EV+3:8;if(pd)span=Math.max(6,Math.ceil(pd/7)+2);if(sc.market)span=18;return Math.min(33,EV+clamp(span,6,18))}
function precompute(){if(preBusy)return;preBusy=true;const todo=["gc3","support","ramadan","leaves"].filter(id=>!PRE[id]);
  const next=()=>{const id=todo.shift();if(!id){preBusy=false;return}const sc=SCN.find(s=>s.id===id),area=ZN.indexOf(VIEW[id]||sc.area),S={sc,area};
    ["today","auto"].forEach(side=>{const cfg=sideCfg(sc,side,SEEDS[id][side]);const out=SIM.run(cfg);S[side]=analyse(out.trace,cfg,area)});
    const W1=sceneSpan(sc),c=costCmp(S,W1*WK-1);PRE[id]={saved:c?c.tot:0,weeks:W1-EV};if($("lobby").classList.contains("on"))buildLobby();setTimeout(next,30)};
  setTimeout(next,400)}
/* running totals across films (engineer time only) */
const TOT={films:{}};try{Object.assign(TOT,JSON.parse(localStorage.getItem("gt_tot")||"{}"))}catch(e){}
function countFilm(){const S=P.S;if(!S||P.counted)return;P.counted=true;const c=costCmp(S,S.W1*WK-1);TOT.films[S.sc.id]={cost:c?Math.max(0,c.tot):0};try{localStorage.setItem("gt_tot",JSON.stringify(TOT))}catch(e){}}
function totals(){let cost=0,n=0;for(const id in TOT.films){n++;cost+=TOT.films[id].cost}return {cost,n}}
/* bottom strip */
function moneyStrip(t){const S=P.S,id=S.sc.id,c=t>EV*WK?costCmp(S,t):null,el=$("money");let h="";const r=RES.sc[id];
  if(S.sc.market){const mT=S.today.mk,mF=S.auto.mk,d=x=>x===Infinity?"not yet":"day "+Math.round(calDays(x-EV*WK));
    h+=`<div class="mn big"><span>Restaurant locations live in ${S.sc.market.name.replace("the ","")}</span><b><span class="o">${locsLive(mT,t)}</span> today · <span class="g">${locsLive(mF,t)}</span> with the factory</b><em>Market opens: today ${d(mT.open)}, factory ${d(mF.open)}</em></div>`}
  else if(r&&r.today.proj&&GROUP[id].g!=="save"){const dd=daysSooner(id);h+=`<div class="mn big"><span>${GROUP[id].g==="grow"?"Goes live":"Restaurants back to normal"}</span><b class="g">${Math.max(0,dd).toFixed(0)} days sooner</b><em>Median of 12 runs: ${r.today.proj.days.toFixed(0)} days today, ${r.auto.proj.days.toFixed(0)} with the factory</em></div>`}
  h+=`<div class="mn"><span>Engineer time saved so far</span><b class="${c&&c.tot>=0?"g":""}">${c?k$(Math.max(0,c.tot)):"—"}</b><button class="lnk" data-open2="stagePop">per stage</button></div>`;
  h+=`<div class="mn tot"><span>The workflow, step by step</span><b>Workflow pipeline</b><a class="lnk" href="${PIPE}" target="_blank" rel="noopener">open ↗</a></div>`;
  el.innerHTML=h;el.querySelectorAll("[data-open2]").forEach(b=>b.onclick=()=>openOv(b.dataset.open2));
  if($("stagePop").classList.contains("on"))stageTable(t)}
function stageTable(t){const S=P.S,c=costCmp(S,t),k=k$;let h=`<h3>Cost of the work since the event</h3><p class="sub2">Engineer time at each team's pay rate, all teams. The same work priced at today's cost per request, against what it took with the factory. The full step-by-step picture is in the <a href="${PIPE}" target="_blank" rel="noopener">workflow pipeline</a>.</p>`;
  if(!c||t<=EV*WK){$("stageBody").innerHTML=h+`<p class="sub2">Starts counting when the event lands.</p>`;return}
  h+=`<table><tr><th></th><th>Today's way</th><th>Factory</th><th>Saved</th></tr>`;
  STG.forEach((n,q)=>{const d=c.saved[q];h+=`<tr><td>${n}</td><td>${k(c.base[q])}</td><td>${k(c.F[q])}</td><td class="${d>=0?"g":"r"}">${d>=0?"":"−"}${k(Math.abs(d))}</td></tr>`});
  h+=`<tr><td>Factory running cost</td><td>—</td><td>${k(c.F[4])}</td><td class="r">−${k(c.F[4])}</td></tr><tr class="tot"><td>Total</td><td>${k(c.base.reduce((a,b)=>a+b,0))}</td><td>${k(c.F.reduce((a,b)=>a+b,0))}</td><td class="g">${k(c.tot)}</td></tr></table><p class="sub2">${Math.round(c.vF)} new requests built with the factory since the event. Model estimate, this run.</p>`;
  $("stageBody").innerHTML=h}
function openOv(id){if(id==="finale")renderFinale();if(id==="stagePop"&&P.S)stageTable(P.simT);$(id).classList.add("on")}
/* summary: grow, save, win */
function renderFinale(){const m=RES.sc["market_"+MKT],sp=SCN.find(s=>s.id==="market_"+MKT).market,b=RES.base.median.Integrations,a=RES.autoBase.median.Integrations,o=RES.sc.outage;
  $("fBody").innerHTML=`<div class="fbig3">
   <div><span>New market</span><b>${Math.round(m.auto.market.open)} days</b><em>to open in ${sp.name.replace("the ","")} with the factory, against ${Math.round(m.today.market.open)} today. By day 90, ${m.auto.market.l90} of ${sp.locs} locations live, against ${m.today.market.l90}.</em></div>
   <div><span>Operations: capacity</span><b>76%</b><em>of engineering work that the factory can take on once mature. Year one: about 32%.</em></div>
   <div><span>Operations: speed</span><b>~7 → ~1 day</b><em>for a typical integration ticket, waits included (estimate from the Software Factory Impact Report). Outage fixes: ${o.today.proj.days.toFixed(0)} → ${o.auto.proj.days.toFixed(0)} days to 90% fixed.</em></div></div>
  <p class="src">Market and outage figures: medians of 12 runs of our simulation of GrubTech's 66 engineers, fitted to six months of Jira. Capacity: GrubTech's end-to-end workflow pipeline, step by step.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn pri" href="${PIPE}" target="_blank" rel="noopener" style="text-decoration:none">See the workflow step by step ↗</a><a class="btn" href="${DASH}" target="_blank" rel="noopener" style="text-decoration:none">Open the dashboard ↗</a></div>`}
/* result card */
function showResult(){const S=P.S,sc=S.sc,r=RES.sc[sc.id],z=S.area,vz=VIEW[sc.id]?ZN.indexOf(VIEW[sc.id]):z,hire=sc.id==="hire",id=sc.id,g=GROUP[id].g;
  const a=hire?"Hire two engineers":"Today",b=hire?"Automate instead":"With the factory";
  let rows=`<tr><th></th><th>${a}</th><th>${b}</th><th>Difference</th></tr>`;const row=(l,x,y,d,gg)=>rows+=`<tr><td>${l}</td><td>${x}</td><td>${y}</td><td class="${gg?"g":""}">${d}</td></tr>`;
  if(sc.market){const T=r.today.market,U=r.auto.market,L=sc.market.locs;
    row("Days until the market opens (first app live)",T.open.toFixed(0),U.open.toFixed(0),"−"+(T.open-U.open).toFixed(0)+" days",true);
    row(`Days until all ${sc.market.apps.length} apps are live`,T.all.toFixed(0),U.all.toFixed(0),"−"+(T.all-U.all).toFixed(0)+" days",true);
    row("Restaurant locations live by day 60",T.l60+" of "+L,U.l60+" of "+L,"+"+(U.l60-T.l60),U.l60>T.l60);
    row("Restaurant locations live by day 90",T.l90+" of "+L,U.l90+" of "+L,"+"+(U.l90-T.l90),U.l90>T.l90)}
  else if(r.today.proj){const T=r.today.proj,U=r.auto.proj;row(g==="grow"?"Days until it goes live (90% of the work done)":"Days until the work is 90% done",T.days.toFixed(0),U.days.toFixed(0),(T.days-U.days>=1?"−"+(T.days-U.days).toFixed(0)+" days":"about the same"),T.days-U.days>=1);
    row("Engineer hours on the event work",T.hours.toLocaleString(),U.hours.toLocaleString(),"−"+(T.hours-U.hours).toLocaleString()+" h",true)}
  if(g==="fac")row("Typical integrations request if nothing goes wrong (days)",RES.base.win.Integrations.toFixed(1),RES.autoBase.win.Integrations.toFixed(1),"for reference",false);
  const zs=[z];if(vz!==z)zs.unshift(vz);
  zs.forEach(j=>{const s=ZN[j],x=r.today.win[s],y=r.auto.win[s];row(`Typical other ${ZNAME[j].toLowerCase()} request, next 10 weeks (days)`,x.toFixed(1),y.toFixed(1),(x-y>.05?"−":"+")+Math.abs(x-y).toFixed(1)+" days",x-y>.05)});
  const C1=costCmp(S,S.W1*WK-1);
  let head="";if(sc.market)head=`Open in <b>${r.auto.market.open.toFixed(0)} days</b>, not ${r.today.market.open.toFixed(0)} · by day 60, <b class="g">${r.auto.market.l60}</b> locations live against ${r.today.market.l60}`;
  else if(g==="grow")head=`Live <b>${daysSooner(id).toFixed(0)} days sooner</b>`;
  else if(g==="win"&&r.today.proj&&daysSooner(id)>=2)head=`Fixed <b>${daysSooner(id).toFixed(0)} days sooner</b> · fewer broken days for restaurants`;
  else if(g==="fac")head=`Even with this problem: <b>${r.today.win.Integrations.toFixed(1)} → ${r.auto.win.Integrations.toFixed(1)} days</b> a request`;
  else if(g==="win")head=`Everything behind the fixes: <b>${r.today.win.Integrations.toFixed(1)} → ${r.auto.win.Integrations.toFixed(1)} days</b> a request`;
  else if(hire)head=`Automation beats two hires: <b>${r.today.win.Integrations.toFixed(1)} → ${r.auto.win.Integrations.toFixed(1)} days</b> a request`;
  else head=`<b class="g">${k$(C1?Math.max(0,C1.tot):0)}</b> of engineer time saved in ${S.W1-EV} weeks`;
  $("rG").textContent={grow:"New market",save:"Operations: workload",win:"Operations: reliability",fac:"What can go wrong"}[g];
  $("rH").innerHTML=head;$("rT").textContent=sc.title;$("rTab").innerHTML=rows;
  const N={new_app:"The model checks out against reality: the real 2025 Keeta build took 73 days; the model gives 68.",gc3:"The migration crowds out other integration work today; with the factory it runs alongside it.",leaves:"One leaver stays within the model's normal variation. The risk is two or three leaving, or one leaving mid-launch.",hire:"Two more engineers shave under a day off a typical request. Automation takes it under two days, with no new hires.",ramadan:"Store apps feel the peak most; support itself copes.",support:"A support surge spills into GC3 and store apps, where the fixes land.",outage:"Urgent fixes jump the queue either way; the factory clears them faster and protects the work behind them.",webhooks:"Small job, real risk: worth doing now either way.",api_change:"The fixes finish in about two weeks either way; the difference is everything queued behind them.",chain:"A big chain mostly loads store apps; integrations carries the connector part."};
  $("rN").innerHTML=(sc.risk?`<b>What to do about it.</b> ${sc.risk.fix}<br>`:"")+(sc.market?`Today, opening a market stops other integration work for months. With the factory, it runs alongside it. ${sc.src}`:(N[id]||""))+(C1?`<br><span class="sub2">In this film the work done with the factory would have cost ${k$(C1.base.reduce((a,b)=>a+b,0))} of engineer time the old way; it took ${k$(C1.F.reduce((a,b)=>a+b,0))}, including the factory's running cost.</span>`:"");
  $("result").classList.add("on")}
/* lobby */
function buildLobby(){const T=totals();
  const head=id=>{const r=RES.sc[id],g=GROUP[id].g,sc=SCN.find(s=>s.id===id);
    if(sc.market)return `Opens in ${r.auto.market.open.toFixed(0)} days, not ${r.today.market.open.toFixed(0)}`;
    if(g==="grow")return `Live ${daysSooner(id).toFixed(0)} days sooner`;
    if(g==="win"&&r.today.proj&&daysSooner(id)>=2)return `Fixed ${daysSooner(id).toFixed(0)} days sooner`;
    if(g==="win")return `Other work: ${r.today.win.Integrations.toFixed(1)} → ${r.auto.win.Integrations.toFixed(1)} days a request`;
    if(g==="fac")return `Even so: ${r.today.win.Integrations.toFixed(1)} → ${r.auto.win.Integrations.toFixed(1)} days a request`;
    if(id==="hire")return `${r.today.win.Integrations.toFixed(1)} → ${r.auto.win.Integrations.toFixed(1)} days a request, no hires`;
    return PRE[id]?`${k$(Math.max(0,PRE[id].saved))} engineer time saved in ${PRE[id].weeks} weeks`:"working out the saving…"};
  const card=id=>{const s=SCN.find(x=>x.id===id),g=GROUP[id].g;
    const sel=s.market?`<span class="mks">${["spain","portugal","uk","germany"].map(k=>`<i data-mk="${k}" class="${k===MKT?"on":""}">${SCN.find(x=>x.id==="market_"+k).market.name.replace("the United Kingdom","UK")}</i>`).join("")}</span>`:"";
    return `<button class="lcard${s.market?" hero":""}" data-id="${id}"><small>${s.market?"The new-market case":GROUP[id].k}</small><b>${s.market?"Enter a new European market":s.title}</b>${sel}<span>${s.what}</span><em class="${g}">${head(id)}</em><span class="go">▶ Watch${TOT.films[id]?" again":" film"}</span></button>`};
  const col=(g,title,sub)=>`<div class="lcol ${g}"><h2>${title}</h2><p>${sub}</p><div class="lcards">${ORDER_IDS().filter(id=>GROUP[id].g===g).map(card).join("")}</div></div>`;
  $("lgrid").innerHTML=col("grow","New market","New markets, new apps and new chains: how fast engineering can take them on.")+col("save","Operations: workload","Heavy loads and team changes: where engineer time goes.")+col("win","Operations: reliability","When things break: how fast fixes reach restaurants.")+col("fac","What can go wrong with the factory","Problems after go-live: the problem plays on the right, today on the left, and each film ends on the fix.");
  $("lgrid").querySelectorAll(".lcard").forEach(b=>b.onclick=e=>{const mk=e.target.closest("[data-mk]");if(mk){e.stopPropagation();MKT=mk.dataset.mk;try{localStorage.setItem("gt_mkt",MKT)}catch(_){}buildLobby();return}loadScene(b.dataset.id)});
  $("ltot").innerHTML=`<div><span>Films watched</span><b>${T.n} of ${ORDER_IDS().length}</b></div><div><span>Engineer time saved in those films</span><b class="g">${k$(T.cost)}</b></div><div><span>The workflow, step by step</span><b><a href="${PIPE}" target="_blank" rel="noopener" style="color:var(--blue);text-decoration:none">Workflow pipeline ↗</a></b></div>`;
  precompute()}

/* ================= HUD ================= */
let hudT=0;
function roomStats(w){const S=P.S,A=S[w.side],wk=Math.min(33,Math.floor(P.simT/WK)),C=RES.meta.capacity;
  ZN.forEach((s,j)=>{const el=$("rs"+w.k+j);if(!el)return;let n=0;for(let c=0;c<3;c++)n+=w.VS.cols[j][c].length;const ld=A.hrs[j][wk]/C[s];const st=STAFF.staff[s],fr=P.simT>=freeT(w.side)&&st;el.innerHTML=`${n} waiting · <em style="color:${ld>1?"var(--red)":ld>.8?"var(--orange)":"var(--green)"}">${Math.round(ld*100)}% load</em>`+(fr?`<i class="need">${st.N+st.prod} of ${st.tech+st.prod} needed · ${st.tech-st.N} free for new work</i>`:"")})}
function sideStats(w,el){const S=P.S,A=S[w.side],t=P.simT,z=S.area;
  if(S.sc.market){const m=A.mk,mk=S.sc.market;el.innerHTML=`<div class="shT ${w.side}">${sideLabel(w.side)}</div><div class="shK"><div><b>${appsLive(m,t)}/${mk.apps.length}</b><span>apps live</span></div><div><b>${locsLive(m,t)}</b><span>of ${mk.locs} locations live</span></div><div><b>${at(A.lead[z],A,t).toFixed(1)}</b><span>days an integration request</span></div></div>`;return}let wq=0;for(let c=0;c<3;c++)wq+=w.VS.cols[z][c].length;const f=A.evN?at(A.evDone,A,t):null;
  el.innerHTML=`<div class="shT ${w.side}">${sideLabel(w.side)}</div><div class="shK"><div><b>${wq}</b><span>waiting in ${ZNAME[z].toLowerCase()}</span></div><div><b>${at(A.lead[z],A,t).toFixed(1)}</b><span>days a request</span></div>${f!=null?`<div><b>${Math.round(f*100)}%</b><span>event work done</span></div>`:`<div><b>${w.VS.shipW.reduce((a,b)=>a+b,0)}</b><span>shipped this week</span></div>`}</div>`}
function cnt(L){const m=new Map();L.forEach(x=>m.set(x,(m.get(x)||0)+1));return[...m].map(([k,v])=>v>1?k+" ×"+v:k).join(", ")}
function shortT(t){return t.replace("Software Engineer","SWE").replace("Technical Lead","Tech Lead").replace("Software Architect","Architect").replace(", Specialist","").replace("QA Engineer","QA Eng").replace("App Support Engineer","Support Eng").replace("Site Reliability Engineer","SRE").replace("Manager, Quality Assurance","QA Manager")}
function renderStaff(){const T=staffTot();let h=`<button class="sx" aria-label="Close">×</button><div class="sh"><b>${T.n} of ${T.t} needed</b><span>${T.f} free for new work</span></div>`;
  ZN.forEach((s,z)=>{const o=STAFF.staff[s],all=Object.values(o.roles).flat();if(o.prod)all.push(...o.prodTitles);h+=`<div class="sr" title="Kept: ${cnt(all.map(shortT))}"><span class="st">${ZNAME[z].replace(" / gOnline","").replace(" & data","")}</span><span class="dots">${"<i></i>".repeat(o.N+o.prod)}${"<i class=f></i>".repeat(o.tech-o.N)}</span><b>${o.N+o.prod}/${o.tech+o.prod}</b></div>`});
  h+=`<p class="src">All ${T.t} people on the floor. Hover a team for job titles. Model estimate; free is not a cut.</p>`;
  $("staffP").innerHTML=h;$("staffP").querySelector(".sx").onclick=()=>{$("staffP").hidden=true;$("bStaff").setAttribute("aria-expanded",false)}}
function staffBtn(){const S=P.S,b=$("bStaff");if(!S){b.hidden=true;return}const sh=(split()||P.side==="auto")&&P.simT>=freeT("auto");if(b.hidden===sh){b.hidden=!sh;if(!sh){$("staffP").hidden=true;b.setAttribute("aria-expanded",false)}}}
function hud(){const S=P.S;staffBtn();if(!S)return;const t=P.simT,E=EV*WK,wk=Math.floor(t/WK),h=t-wk*WK;
  $("clkP").innerHTML=`<b>Week ${wk-S.W0+1} · ${DAYN[Math.min(4,Math.floor(h/8))]} ${String(9+Math.floor(h%8)).padStart(2,"0")}:00</b><span>${t<E?`${Math.ceil((E-t)/WK)} week${Math.ceil((E-t)/WK)>1?"s":""} before the event`:`Day ${Math.round(calDays(t-E))} after the event`}</span>`;
  active().forEach(roomStats);sideStats(WA,$("shA"));if(split())sideStats(WB,$("shB"));
  moneyStrip(t);
  const x=tlX(t);["ph","ph2"].forEach((id,r)=>{const e=$(id);if(!e)return;const on=split()||(r===0?P.side==="today":P.side==="auto");e.setAttribute("x1",on?x:-10);e.setAttribute("x2",on?x:-10);e.setAttribute("y1",TL.rowY[r]-2);e.setAttribute("y2",TL.rowY[r]+TL.rowH+2)})}
/* ================= timeline ================= */
const TL={};
function tlX(t){const S=P.S;return TL.x0+(t-S.W0*WK)/((S.W1-S.W0)*WK)*TL.w}
function buildTimeline(){const S=P.S;if(!S)return;const svg=$("tlsvg"),Wd=svg.clientWidth||800,mob=Wd<560;
  Object.assign(TL,{x0:mob?64:116,w:Wd-(mob?64:116)-14,rowY:[12,40],rowH:20});svg.setAttribute("viewBox",`0 0 ${Wd} 72`);
  const z=S.area;let mx=8;["today","auto"].forEach(sd=>{for(let t=S.W0*WK;t<=S.W1*WK;t+=4)mx=Math.max(mx,at(S[sd].wait[z],S[sd],t))});
  let h="";const hire=S.sc.id==="hire",sp=split();
  ["today","auto"].forEach((sd,r)=>{const A=S[sd],y0=TL.rowY[r],H=TL.rowH;let d="";
    for(let t=S.W0*WK;t<=S.W1*WK;t+=4){const v=at(A.wait[z],A,t);d+=(d?"L":"M")+tlX(t).toFixed(1)+","+(y0+H-v/mx*H).toFixed(1)}
    const col=r?"var(--green)":"var(--orange)";
    h+=`<rect class="tlrow" data-side="${sd}" x="${TL.x0}" y="${y0-4}" width="${TL.w}" height="${H+8}" rx="6"/>`;
    h+=`<path d="${d}L${tlX(S.W1*WK)},${y0+H}L${TL.x0},${y0+H}Z" fill="${col}" opacity=".16"/><path d="${d}" fill="none" stroke="${col}" stroke-width="1.6"/>`;
    h+=`<text x="${TL.x0-10}" y="${y0+H/2+4}" text-anchor="end" class="tll">${r?(hire?"Automate":(mob?"Factory":"Software factory")):(hire?"Hire two":"Today")}</text>`;
    const L=sp?(r?S.splitCh:[]):A.ch;L.forEach((c,i)=>{h+=`<g class="tlc" data-side="${sd}" data-i="${i}"><circle cx="${tlX(c.t)}" cy="${sp?TL.rowY[0]-4:y0-4}" r="${c.card?5:4}" fill="${c.key==="event"?"var(--blue)":"var(--card)"}" stroke="${c.key==="event"?"var(--blue)":"var(--sub)"}" stroke-width="1.4"/><title>${c.title}</title></g>`})});
  const ex=tlX(EV*WK);h+=`<line x1="${ex}" x2="${ex}" y1="4" y2="64" stroke="var(--blue)" stroke-dasharray="3 3"/><text x="${ex}" y="71" text-anchor="middle" class="tll" style="fill:var(--blue)">Event</text>`;
  for(let w=S.W0;w<=S.W1;w+=(mob?4:2)){if(Math.abs(w-EV)<(mob?2:1))continue;const x=tlX(w*WK);h+=`<text x="${x}" y="71" text-anchor="middle" class="tlw">W${w-S.W0+1}</text>`}
  h+=`<line id="ph" stroke="var(--text)" stroke-width="2"/><line id="ph2" stroke="var(--text)" stroke-width="2"/>`;
  svg.innerHTML=h;
  svg.querySelectorAll(".tlc").forEach(g=>g.onclick=e=>{e.stopPropagation();const sd=g.dataset.side,c=(split()?S.splitCh:S[sd].ch)[+g.dataset.i];VO.stop();closeOv();P.hold=0;if(!split()&&sd!==P.side)setSide(sd,c.t-1);else seek(c.t-1,true);P.playing=true;updPlay()});
  const tAt=x=>{const b=svg.getBoundingClientRect(),sx=(x-b.left)/b.width*Wd;return clamp(S.W0*WK+(sx-TL.x0)/TL.w*(S.W1-S.W0)*WK,S.W0*WK,S.W1*WK-1)};
  svg.querySelectorAll(".tlrow").forEach(rw=>{rw.onpointerdown=e=>{e.preventDefault();const t=tAt(e.clientX);
    VO.stop();closeOv();P.hold=0;if(!split()&&rw.dataset.side!==P.side)setSide(rw.dataset.side,t);else seek(t);
    let lastS=0;const mv=ev=>{const now=performance.now();if(now-lastS<60)return;lastS=now;seek(tAt(ev.clientX))},up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up)};
    addEventListener("pointermove",mv);addEventListener("pointerup",up)}})}

/* ================= hover ================= */
function hover(e){if(!P.S||!G.ray)return;const vps=viewports(),ws=active();let wi=-1;vps.forEach((v,i)=>{if(e.clientX>=v.x&&e.clientX<v.x+v.w&&e.clientY>=v.y&&e.clientY<v.y+v.h)wi=i});
  const tip=$("tip");if(wi<0){tip.hidden=true;return}
  const w=ws[wi],vp=vps[wi];use(w);G.mouse.set((e.clientX-vp.x)/vp.w*2-1,-(e.clientY-vp.y)/vp.h*2+1);G.ray.setFromCamera(G.mouse,w.cam);
  const hit=G.ray.intersectObjects(W.hov,false)[0];if(!hit){tip.hidden=true;return}const u=hit.object.userData,S=P.S,A=S[w.side],t=P.simT;let h="";
  if(u.k==="person"){const i=hit.instanceId,home=W.H[i],title=i<MODEL.people.length?MODEL.people[i].title:"Integration engineer (new hire)",bz=VS.busy[i];
    h=`<b>${title}</b><br>${ZNAME[home]}<br>`+(bz&&bz.until>t?`Working on a ${ZNAME[bz.z].toLowerCase()} request${bz.z!==home?" <b>(helping another team)</b>":""}`+(FREE.has(i)&&t>=freeT(CUR.side)?"<br><b>Called in: a queue backed up</b>":""):FREE.has(i)&&t>=freeT(CUR.side)?"<b>Free for new work.</b> The factory covers the routine requests this role used to take; called in only when a queue backs up.":"Free right now")+`<br><span class="f">Job title from GrubTech's team map</span>`}
  else if(u.k==="board"){const z=u.z;h=`<b>${ZNAME[z]} · whiteboard</b><br>`+COLNAME.map((n,c)=>`${n}: <b>${VS.cols[z][c].length}</b>`).join("<br>")+`<br>Typical request now: <b>${at(A.lead[z],A,t).toFixed(1)} days</b>`}
  else if(u.k==="partner"){let n=0;VS.roof.forEach(L=>n+=L.length);h=`<b>Partners</b><br>${n} requests waiting on a delivery app or partner. Outside GrubTech's control; automation does not shorten this wait.`}
  else if(u.k==="factory")h=w.side==="auto"?`<b>Software factory</b><br>${t>=EV*WK?"On":"Switches on when the event lands"}. Drafts the spec, the code and the tests for each new request; engineers review and approve. Share of each step it takes over: scope 77%, code 95%, review 70%, QA 70% (our estimates).`:"";
  if(!h){tip.hidden=true;return}tip.innerHTML=h;tip.hidden=false;const tw=tip.offsetWidth,hh=tip.offsetHeight;let x=e.clientX+14,y=e.clientY+14;if(x+tw>innerWidth-8)x=e.clientX-tw-14;if(y+hh>innerHeight-8)y=e.clientY-hh-14;tip.style.left=x+"px";tip.style.top=y+"px"}

/* ================= controls ================= */
function closeOv(){["result","finale","stagePop"].forEach(x=>$(x).classList.remove("on"))}
function updPlay(){$("bPlay").innerHTML=P.playing?"❚❚":"▶";$("bPlay").setAttribute("aria-label",P.playing?"Pause":"Play");if(!P.playing){if(VO.cur&&VO.cur.pause)VO.cur.pause();if(window.speechSynthesis)speechSynthesis.pause()}else{if(VO.cur&&VO.cur.paused&&!VO.cur.ended&&VO.cur.play)VO.cur.play().catch(()=>{});if(window.speechSynthesis)speechSynthesis.resume()}}
function wire(){
  $("bPlay").onclick=()=>{if(P.ended){closeOv();start();return}P.playing=!P.playing;updPlay()};
  $("speed").querySelectorAll("button").forEach(b=>b.onclick=()=>{P.speed=+b.dataset.s;$("speed").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))});
  $("mode").querySelectorAll("button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));
  $("bVo").onclick=()=>VO.toggle();
  addEventListener("pointerdown",e=>{const p=$("staffP");if(!p.hidden&&!e.target.closest("#staffP,#bStaff")){p.hidden=true;$("bStaff").setAttribute("aria-expanded",false)}});
  $("bStaff").onclick=()=>{const p=$("staffP"),o=p.hidden;if(o)renderStaff();p.hidden=!o;$("bStaff").setAttribute("aria-expanded",o)};
  $("bCam").onclick=()=>setCine(!P.cine);povWire();
  $("bSkip").onclick=()=>{const S=P.S;if(!S)return;VO.stop();const n=chList()[P.ch+1];if(n)seek(n.t-1,true);else if(!split()&&P.side==="today")setSide("auto",S.W0*WK);else finish()};
  $("bScenes").onclick=()=>{P.playing=false;updPlay();VO.stop();closeOv();buildLobby();$("lobby").classList.add("on")};
  $("rAgain").onclick=()=>{closeOv();start()};
  $("rNext").onclick=()=>{VO.stop();const O=ORDER_IDS(),i=O.indexOf(P.S.sc.id);loadScene(O[(i+1)%O.length])};
  $("rAll").onclick=()=>{closeOv();buildLobby();$("lobby").classList.add("on")};
  $("lmode").querySelectorAll("button").forEach(b=>b.onclick=()=>{P.mode=b.dataset.m;$("lmode").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))});
  document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openOv(b.dataset.open));
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).classList.remove("on"));
  const cv=$("c");cv.addEventListener("pointerdown",e=>{const s=stageRect();if(P.cine&&P.S&&e.clientY>s.y&&e.clientY<s.y+s.h)setCine(false)});cv.addEventListener("pointermove",hover);cv.addEventListener("pointerleave",()=>$("tip").hidden=true);
  addEventListener("keydown",e=>{if(e.target.tagName==="INPUT")return;if(e.code==="Space"){e.preventDefault();$("bPlay").click()}});
  addEventListener("resize",()=>{resize();if(P.S)buildTimeline()})}

/* ================= main loop ================= */
let last=performance.now();
function loop(now){const dt=Math.min(.06,(now-last)/1000);last=now;const tm=now/1000;
  if(P.S){const spd=step(dt);for(const w of active()){use(w);animate(dt,P.playing?spd:1);drawCards();peopleState(w);people(w,P.playing?tm:0,P.playing&&P.hold<=0?dt:0,spd);worldLabels(w)}camUpdate();
    if(now-hudT>110){hudT=now;hud()}}
  else{const a=now/9000;WA.cam.position.set(Math.sin(a)*190,95,Math.cos(a)*190);WA.cam.lookAt(0,0,-6);use(WA);people(WA,tm,0,1)}
  const vps=P.S?viewports():[{x:0,y:0,w:innerWidth,h:innerHeight}],ws=active(),H=innerHeight;
  R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);R.setClearColor(G.bg,1);R.clear();R.setScissorTest(true);
  ws.forEach((w,i)=>{const v=vps[i];w.cam.aspect=v.w/v.h;w.cam.updateProjectionMatrix();G.sun.position.copy(G.sunRel);G.sun.position.x+=w.off;G.sun.target.position.set(w.off,0,0);G.sun.target.updateMatrixWorld();
    R.setViewport(v.x,H-v.y-v.h,v.w,v.h);R.setScissor(v.x,H-v.y-v.h,v.w,v.h);R.render(scene,w.cam);if(LBLF%2===0)drawLabels(w,v,!!P.S)});LBLF++;
  if(!split())drawLabels(WB,vps[0],false);
  requestAnimationFrame(loop)}

/* ================= what-if builder ================= */
const MKTS={spain:["Spain",["Glovo","Just Eat","Uber Eats"]],portugal:["Portugal",["Uber Eats","Glovo","Bolt Food"]],uk:["the UK",["Just Eat","Deliveroo","Uber Eats"]],germany:["Germany",["Lieferando","Wolt","Uber Eats"]],
 france:["France",["Uber Eats","Deliveroo","Just Eat"]],india:["India",["Zomato","Swiggy"]],saudi:["Saudi Arabia",["HungerStation","Jahez","Keeta"]],uae:["the UAE",["Talabat","Deliveroo","Careem"]],
 egypt:["Egypt",["Talabat"]],usa:["the USA",["DoorDash","Uber Eats","Grubhub"]],brazil:["Brazil",["iFood"]],korea:["South Korea",["Baemin","Coupang Eats","Yogiyo"]],
 mexico:["Mexico",["DiDi Food","Rappi"]],colombia:["Colombia",["Rappi","DiDi Food"]],argentina:["Argentina",["PedidosYa","Glovo","Rappi"]],china:["China",["Meituan","Alibaba","JD.com"]],indonesia:["Indonesia",["Grab"]]};
const LOCS=250;
const KE=K.epicHours/K.hours.length,KEACH=K.hours.map(h=>h+KE);
const kt=(tag,W,fac)=>({s:"Integrations",n:K.offsets.length,week:W,times:fac?K.offsets.map((o,i)=>i*10/K.offsets.length):K.offsets,each:KEACH,tag});
const opt=(a)=>a.map(x=>Array.isArray(x)?x:[x,String(x)]);
const BE={
 market:{name:"Enter a new market",area:"Integrations",kind:"growth",ps:[["m","Country",Object.keys(MKTS).map(k=>[k,MKTS[k][0].replace(/^the /,"")]),"spain"]],
  what:p=>`GrubTech enters ${MKTS[p.m][0]}: ${MKTS[p.m][1].length} delivery ${MKTS[p.m][1].length>1?"apps":"app"} to connect (${MKTS[p.m][1].join(", ")}) and ${LOCS} restaurant locations to onboard.`,
  build:(W,side,p)=>{const apps=MKTS[p.m][1],nb=LOCS/10,inj=apps.map((a,i)=>kt("c"+i,W+i,side==="auto"));for(let b=0;b<nb;b++){const wk=W+1+b*14/nb;inj.push({s:"Store apps",n:1,week:wk,spread:0,hours:15,tag:"b"+b},{s:"Integrations",n:1,week:wk,spread:0,hours:7,tag:"b"+b})}return{inject:inj}}},
 new_app:{name:"A new delivery app to connect",area:"Integrations",kind:"growth",what:()=>"A new delivery app to connect: 55 requests, the size of the 2025 Keeta build.",build:(W,side)=>({inject:[kt("ev",W,side==="auto")]})},
 chain:{name:"A big restaurant chain signs",area:"Store apps",kind:"growth",what:()=>"A big chain signs: 40 store-app and 10 integration requests over three weeks.",
  build:W=>({inject:[{s:"Store apps",n:40,week:W,spread:3,hours:600,tag:"ev"},{s:"Integrations",n:10,week:W,spread:3,hours:70,tag:"ev"}]})},
 api_change:{name:"A delivery app changes its API",area:"Integrations",kind:"risk",what:()=>"A partner ships a breaking change: 15 integration fixes in one week.",build:W=>({inject:[{s:"Integrations",n:15,week:W,spread:1,hours:60,tag:"ev"}]})},
 outage:{name:"A major outage",area:"Integrations",kind:"risk",what:()=>"A big app goes down: four times the incidents for a week, plus 10 urgent fixes.",build:W=>({mult:[{s:"Support",from:W,to:W+1,x:4}],inject:[{s:"Integrations",n:10,week:W,spread:.5,hours:40,tag:"ev"}]})},
 gc3:{name:"Move partners to GC3",area:"Integrations",kind:"load",what:()=>"The GC3 migration: 24 large requests, about 1,910 hours, over four weeks.",build:W=>({inject:[{s:"Integrations",n:24,week:W,spread:4,hours:1910,tag:"ev"}]})},
 webhooks:{name:"Secure the 12 order webhooks",area:"Integrations",kind:"risk",what:()=>"Securing the 12 order webhooks: 12 integration requests.",build:W=>({inject:[{s:"Integrations",n:12,week:W,spread:1,hours:96,tag:"ev"}]})},
 ramadan:{name:"Ramadan peak",area:"Store apps",kind:"load",what:()=>"Ramadan: four weeks of twice the incidents and 30% more requests.",
  build:W=>({mult:[{s:"Support",from:W,to:W+4,x:2},{s:"Store apps",from:W,to:W+4,x:1.3},{s:"Integrations",from:W,to:W+4,x:1.3}]})},
 support:{name:"A support ticket surge",area:"Support",kind:"load",what:()=>"Support tickets surge: three times the incidents for two weeks.",build:W=>({mult:[{s:"Support",from:W,to:W+2,x:3}]})},
 leaves:{name:"Integration engineers leave",area:"Integrations",kind:"risk",ps:[["n","How many",opt([1,2,3]),1]],what:p=>`${p.n===1?"An integration engineer leaves":p.n+" integration engineers leave"}, with no replacement.`,build:(W,s,p)=>({hc:[{s:"Integrations",d:-p.n,week:W}]})},
 hire:{name:"Hire engineers (today's side only)",area:"Integrations",kind:"choice",only:"today",ps:[["n","How many",opt([1,2,3]),2]],what:p=>`Today's side hires ${p.n} integration ${p.n===1?"engineer":"engineers"}; the factory side hires no one.`,build:(W,s,p)=>({hc:[{s:"Integrations",d:p.n,week:W}]})},
 pull:{name:"Engineers pulled onto GC3",area:"Integrations",kind:"load",ps:[["n","How many",opt([2,3,4,5]),3]],what:p=>`${p.n} integration engineers work only on GC3 for six weeks.`,build:(W,s,p)=>({pulls:[{n:p.n,week:W,dur:6}]})},
 f_down:{name:"Factory problem: it goes down for two weeks",area:"Integrations",kind:"risk",only:"auto",what:()=>"The factory stops for two weeks; every request on the factory side is built by hand.",build:W=>({facDown:[W,W+2]})},
 f_rev:{name:"Factory problem: one approver a team",area:"Integrations",kind:"risk",only:"auto",what:()=>"Only the most senior person in each team may approve factory work: four approvers in all.",build:()=>({rev:[25,6,0,26]})},
 f_partner:{name:"Partners take twice as long",area:"Integrations",kind:"risk",what:()=>"From this week, partners take twice as long to answer, test and certify, on both sides.",build:W=>({partnerX:2,partnerFrom:W})},
 f_trust:{name:"Factory problem: engineers don't trust it",area:"Integrations",kind:"risk",only:"auto",what:()=>"Approvers re-check all factory work at three times the effort, easing over 12 weeks.",build:W=>({trust:{m:3,weeks:12,from:W}})},
 f_rework:{name:"Factory problem: its work loops back twice as often",area:"Integrations",kind:"risk",only:"auto",what:()=>"Factory drafts fail review or QA twice as often as planned.",build:()=>({fq:2})},
 custom:{name:"Your own event",area:null,kind:"load",ps:[["s","Team",ZN.map((z,i)=>[z,ZNAME[i]]),"Integrations"],["n","Requests",opt([5,10,20,40,80]),20],["h","Hours each",opt([2,4,8,16,40]),8],["sp","Over",opt([[1,"1 week"],[2,"2 weeks"],[4,"4 weeks"],[6,"6 weeks"]]),2]],
  what:p=>`${p.n} requests for ${ZNAME[ZN.indexOf(p.s)]}, about ${p.h} hours each, arriving over ${p.sp} ${p.sp===1?"week":"weeks"}.`,build:(W,s,p)=>({inject:[{s:p.s,n:p.n,week:W,spread:p.sp,hours:p.n*p.h,tag:"ev"}]})}};
let BEVS=[{id:"market",w:1,p:{m:"spain"}}];
const pdefs=id=>{const o={};(BE[id].ps||[]).forEach(([k,,,d])=>o[k]=d);return o};
function bRender(){const L=$("bEv");
  L.innerHTML=BEVS.length?BEVS.map((e,k)=>{const d=BE[e.id];return `<div class="brow"><div class="bn"><b>${d.name}</b><span>${d.what(e.p)}</span></div><div class="bp">${(d.ps||[]).map(([pk,lab,os])=>`<label>${lab}<select data-k="${k}" data-p="${pk}">${os.map(([v,l])=>`<option value="${v}"${v==e.p[pk]?" selected":""}>${l}</option>`).join("")}</select></label>`).join("")}<label>Week<select data-k="${k}" data-p="__w">${[1,2,3,4,5,6,7,8,9,10].map(w=>`<option${w===e.w?" selected":""}>${w}</option>`).join("")}</select></label></div><button class="bx" data-k="${k}" aria-label="Remove">×</button></div>`}).join(""):'<p class="sub2">No events yet. Add one below.</p>';
  L.querySelectorAll("select").forEach(s=>s.onchange=()=>{const e=BEVS[s.dataset.k],pk=s.dataset.p,v=isNaN(+s.value)?s.value:+s.value;if(pk==="__w")e.w=v;else e.p[pk]=v;bRender()});
  L.querySelectorAll(".bx").forEach(b=>b.onclick=()=>{BEVS.splice(+b.dataset.k,1);bRender()});$("bRun").disabled=!BEVS.length}
function customScene(){
  const evs=BEVS.slice().sort((a,b)=>a.w-b.w),first=evs[0],today={inject:[],mult:[],hc:[],pulls:[]},autoC={inject:[],mult:[],hc:[],pulls:[]};
  evs.forEach(e=>{const d=BE[e.id],W=EV+e.w-1;[["today",today],["auto",autoC]].forEach(([side,c])=>{if(d.only&&d.only!==side)return;const b=d.build(W,side,e.p);for(const k in b)c[k]=Array.isArray(c[k])?c[k].concat(b[k]):b[k]})});
  const mk=evs.find(e=>e.id==="market");const fd=BE[first.id],area=fd.area||first.p.s;
  const title=evs.length===1?(first.id==="market"?"Enter "+MKTS[first.p.m][0]:fd.name):evs.map(e=>e.id==="market"?"Enter "+MKTS[e.p.m][0]:BE[e.id].name).join(", then ");
  const sc={id:"custom",custom:true,title,kind:fd.kind,area,what:BE[first.id].what(first.p),today,autoCfg:autoC,evs,firstW:EV+first.w-1,lastW:EV+evs[evs.length-1].w-1,
    src:"Your scenario. Event sizes are our estimates unless stated; arrivals, effort and waits come from GrubTech's Jira and team map."};
  if(mk){const apps=MKTS[mk.p.m][1];sc.market={key:mk.p.m,name:MKTS[mk.p.m][0],apps,locs:LOCS,nb:LOCS/10,W:EV+mk.w-1}}
  return sc}
function computeCustom(sc){const base={M:MODEL.M,people:MODEL.people,weeks:34,ev:EV};const out={};
  ["today","auto"].forEach(side=>{const cfg=Object.assign({},base,sideCfg(sc,side,1000));delete cfg.trace;delete cfg.seed;const b=SIM.batch(cfg,8);
    const W=x=>{const r={};for(const k in x)r[k]=+(x[k].med||0);return r};const o={proj:b.proj?{days:b.proj.days,hours:Math.round(b.proj.hours)}:null,win:W(b.win),median:b.median};
    if(sc.market){const E=sc.market.W*WK,per=[];for(let r=0;r<8;r++){const R=SIM.run(Object.assign({},cfg,{seed:1000+r,trace:true}));const m=mkTrack(R.trace,sc.market.nb,sc.market.apps.length);
        const dd=x=>isFinite(x)?calDays(x-E):null,at_=d=>m.live.filter(x=>isFinite(x)&&calDays(x-E)<=d).length*10;per.push({open:dd(m.open),all:dd(m.apps[m.apps.length-1]),l60:at_(60),l90:at_(90)})}
      const md=a=>{a=a.filter(x=>x!=null).sort((x,y)=>x-y);return a.length?a[a.length>>1]:999};o.market={open:md(per.map(x=>x.open)),all:md(per.map(x=>x.all)),l60:md(per.map(x=>x.l60)),l90:md(per.map(x=>x.l90))}}
    out[side]=o});
  RES.sc.custom=out;SEEDS.custom={today:1001,auto:1001};GROUP.custom={g:sc.kind==="growth"?"grow":sc.kind==="risk"?"win":"save",k:"Your what-if"};
  const i=SCN.findIndex(s=>s.id==="custom");if(i>=0)SCN.splice(i,1);SCN.push(sc)}
function initBuilder(){$("bAdd").innerHTML=Object.keys(BE).map(id=>`<option value="${id}">${BE[id].name}</option>`).join("");
  $("bAddB").onclick=()=>{if(BEVS.length>=5)return;const id=$("bAdd").value;BEVS.push({id,w:Math.min(10,(BEVS.length?Math.max(...BEVS.map(e=>e.w)):0)+2),p:pdefs(id)});bRender()};
  $("bRun").onclick=()=>{$("bSt").textContent="Simulating…";$("bRun").disabled=true;setTimeout(()=>{const sc=customScene();computeCustom(sc);$("bSt").textContent="";$("bRun").disabled=false;loadScene("custom")},30)};
  bRender()}

/* ================= boot ================= */
const EMB=window.parent!==window;if(EMB)document.documentElement.classList.add("emb");
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="https://claude.ai/artifact/N6hYuP8sWkFtoUjS52WFAq"]');if(!a||!EMB)return;e.preventDefault();parent.postMessage({gtGo:(a.hash||"#overview").slice(1)},"*")});
function boot(){buildLobby();wire();assumpInit();initBuilder();
  if(!window.THREE||!THREE.OrbitControls||!initShared()){$("noGL").hidden=false;return}
  initLabels(WA);initLabels(WB);WB.W.root.visible=false;resize();applyMode();
  requestAnimationFrame(loop);
  const U=new URLSearchParams(location.search),q=U.get("s");if(U.get("sp"))P.speed=+U.get("sp");if(U.get("m"))P.mode=U.get("m");if(U.get("vo")==="0")VO.on=false;
  if(U.get("o"))openOv(U.get("o"));
  if(q&&SEEDS[q]&&!U.get("t")){const sc=SCN.find(s=>s.id===q);if(sc.market){MKT=sc.market.key}$("dT").textContent=sc.market?"Enter a new European market: "+sc.market.name.replace("the ",""):sc.title;$("dW").textContent=sc.what;$("deep").classList.add("on");$("dGo").onclick=()=>{$("deep").classList.remove("on");loadScene(q)};$("dAll").onclick=()=>{$("deep").classList.remove("on")};return}
  if(q&&SEEDS[q]){loadScene(q,()=>{if(U.get("t")){const side=U.get("side");if(side&&!split())setSide(side,+U.get("t")*WK);else seek(+U.get("t")*WK)}})}}
window.__P=P;window.__D=()=>({WA,WB,STAFF});boot();
})();
