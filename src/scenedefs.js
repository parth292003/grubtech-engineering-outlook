function SCENEDEFS(K,EV){
const AUTO={auto:{scope:.77,dev:.95,review:.7,qa:.7,po:.8,sup:.86,coord1:.5,coord2:1},areas:{"Integrations":true,"GC3":true,"Store apps":true,"Other":true,"Support":true}};
const epicEach=K.epicHours/K.hours.length;const keetaEach=K.hours.map(h=>h+epicEach);
const keeta=(tag,shift=0,compress=false)=>({s:"Integrations",n:K.offsets.length,week:EV+shift,times:compress?K.offsets.map((o,i)=>i*10/K.offsets.length):K.offsets,each:keetaEach,tag});
const SC=[
 {id:"new_app",title:"A new delivery app launches",kind:"growth",area:"Integrations",what:"Your team builds a new connector, the same size as the 2025 Keeta rebuild: 55 tickets and about 440 logged hours.",
  src:"Jira epic INT-7763: tickets created over 72 days, 439 logged hours, 7 people, 73 days to go-live.",
  today:{inject:[keeta("ev")]},auto:{inject:[keeta("ev",0,true)]},autoNote:"With automation, the factory drafts the specification and tests from the partner's documents up front, so the work is defined in the first two weeks instead of over ten (our assumption)."},
 {id:"api_change",title:"A delivery app changes its API",kind:"risk",area:"Integrations",what:"A partner ships a breaking change. Fifteen fixes land on integrations in one week.",
  src:"Size from Jira: integration bugs average 4 logged hours. Count of 15 is our estimate.",
  today:{inject:[{s:"Integrations",n:15,week:EV,spread:1,hours:60,tag:"ev"}]}},
 {id:"chain",title:"A big restaurant chain signs",kind:"growth",area:"Store apps",what:"Onboarding a large chain: 40 menu, POS and store-app tickets plus 10 integration tickets.",
  src:"Size from Jira averages: store-app tickets 15 logged hours, integration tickets 7. Ticket counts are our estimate.",
  today:{inject:[{s:"Store apps",n:40,week:EV,spread:3,hours:600,tag:"ev"},{s:"Integrations",n:10,week:EV,spread:3,hours:70,tag:"ev"}]}},
 {id:"country",title:"Entering a new country",kind:"growth",area:"Integrations",what:"Three local delivery apps to connect at once, each the size of the Keeta build.",
  src:"Each connector replays Jira epic INT-7763. Three at once is our scenario.",
  today:{inject:[keeta("ev"),keeta("ev",1),keeta("ev",2)]},auto:{inject:[keeta("ev",0,true),keeta("ev",1,true),keeta("ev",2,true)]},autoNote:"With automation, each connector's specification is drafted up front (our assumption)."},
 {id:"ramadan",title:"Ramadan peak",kind:"load",area:"Support",what:"Four weeks of heavy trading: twice the incidents, and 30% more store-app and integration requests.",
  src:"Normal volumes from Jira (282 incidents in six months). The size of the peak is our estimate.",
  today:{mult:[{s:"Support",from:EV,to:EV+4,x:2},{s:"Store apps",from:EV,to:EV+4,x:1.3},{s:"Integrations",from:EV,to:EV+4,x:1.3}]}},
 {id:"outage",title:"A major outage on a big app",kind:"risk",area:"Support",what:"One week of four times the normal incidents, plus ten urgent integration fixes.",
  src:"Normal incident rate from Jira. The size of the outage is our estimate.",
  today:{mult:[{s:"Support",from:EV,to:EV+1,x:4}],inject:[{s:"Integrations",n:10,week:EV,spread:.5,hours:40,tag:"ev"}]}},
 {id:"leaves",title:"A key integration engineer leaves",kind:"risk",area:"Integrations",what:"Integrations goes from 19 to 18 people, with no replacement for the rest of the period.",
  src:"Headcount from the team map (19 people whose main area is integrations).",today:{delta:{"Integrations":-1}}},
 {id:"gc3",title:"Moving the remaining partners to GC3",kind:"load",area:"Integrations",what:"A migration push the size of the 24 largest GC3 adaptation tickets: about 1,910 hours, over four weeks.",
  src:"Team map, 23 Sep: the 24 largest GC3 adaptation tickets carried about 1,910 logged hours.",
  today:{inject:[{s:"Integrations",n:24,week:EV,spread:4,hours:1910,tag:"ev"}]}},
 {id:"support",title:"A support ticket surge",kind:"load",area:"Support",what:"Two weeks of three times the normal incidents.",
  src:"Normal incident rate from Jira. The size of the surge is our estimate.",today:{mult:[{s:"Support",from:EV,to:EV+2,x:3}]}},
 {id:"webhooks",title:"Securing the 12 order webhooks",kind:"risk",area:"Integrations",what:"Add caller authentication to the 12 aggregator order webhooks that have none today.",
  src:"Team map: epic with 12 tickets, all To Do. About 8 hours each is our estimate.",today:{inject:[{s:"Integrations",n:12,week:EV,spread:1,hours:96,tag:"ev"}]}},
 {id:"hire",title:"Hire two engineers, or automate?",kind:"choice",area:"Integrations",what:"Left: add two integration engineers. Right: no new hires, automation instead.",
  src:"Headcount and pay from the team map. Hiring cost uses the integrations average of about $2,200 a person a month.",
  today:{delta:{"Integrations":2}},autoOnly:true}
];

/* factory risks: today runs as normal; the factory side gets the problem (the partner slow-down hits both sides) */
SC.push(
 {id:"fac_down",title:"The factory goes down for two weeks",kind:"factory",area:"Integrations",what:"Three weeks after go-live the factory stops for two weeks, and every request is built by hand again.",
  src:"The outage is our scenario; everything else is the same simulation of your 66 people.",today:{},auto:{facDown:[EV+3,EV+5]},
  risk:{w:EV+3,title:"The factory stops",text:"The factory is down. Every request is now scoped, built and tested by hand, as today. Watch the queues on the right.",
   fix:"Keep a manual path ready and the factory's work in version control, so a stop costs speed for two weeks, not a backlog."}},
 {id:"fac_approvers",title:"Only one approver a team",kind:"factory",area:"Integrations",what:"Only the most senior engineer in each team may approve the factory's work: four approvers for the whole floor.",
  src:"Approvers are the most senior title in each team map. The limit is our scenario.",today:{},auto:{rev:[25,6,0,26]},
  risk:{w:EV+1,title:"Four people sign off everything",text:"Every piece of factory work now waits for one of four senior people to approve it. Watch the review whiteboards on the right.",
   fix:"Name at least three approvers in each team before go-live; in the simulation that runs as fast as no limit at all."}},
 {id:"fac_partner",title:"Partners take twice as long",kind:"factory",area:"Integrations",what:"From the event week, delivery-app and POS partners take twice as long to answer, test and certify. It hits both sides.",
  src:"Partner turnaround in the model is fitted to Jira; the doubling is our scenario.",today:{partnerX:2,partnerFrom:EV},
  risk:{w:EV+2,title:"The partner sets the pace",text:"Partners now take twice as long. Today that is lost in the queues. With the factory, the internal queues are gone, so the partner is most of what is left.",
   fix:"Give partners sandboxes and automatic contract tests; halving their turnaround cuts the slowest 1 in 10 integration requests from 9.5 to 5.6 days."}},
 {id:"fac_trust",title:"Engineers don't trust the factory yet",kind:"factory",area:"Integrations",what:"At go-live, approvers re-check everything the factory makes and take three times as long, easing back to normal over twelve weeks.",
  src:"The size and length of the slow start are our scenario.",today:{},auto:{trust:{m:3,weeks:12,from:EV}},
  risk:{w:EV,title:"Checking everything three times",text:"Approvers re-check every piece of factory work, so reviews take three times as long at first. Watch how fast it settles.",
   fix:"Start in the overloaded teams and approve against test results, not by redoing the work; trust builds within a quarter."}});

const MK={spain:["Spain",["Glovo","Uber Eats","Just Eat"],250],portugal:["Portugal",["Glovo","Uber Eats","Bolt Food"],120],uk:["the United Kingdom",["Deliveroo","Uber Eats","Just Eat"],300],germany:["Germany",["Lieferando","Uber Eats","Wolt"],200]};
for(const k in MK){const [nm,apps,locs]=MK[k],nb=Math.round(locs/10),bt=[];
  for(let b=0;b<nb;b++){const wk=EV+1+b*14/nb;bt.push({s:"Store apps",n:1,week:wk,spread:0,hours:15,tag:"b"+b},{s:"Integrations",n:1,week:wk,spread:0,hours:7,tag:"b"+b})}
  SC.push({id:"market_"+k,market:{key:k,name:nm,apps,locs,nb},title:"Enter "+nm.replace("the United Kingdom","the UK"),kind:"growth",area:"Integrations",
    what:`GrubTech enters ${nm}: ${apps.length} delivery apps to connect (${apps.join(", ")}) and ${locs} restaurant locations to onboard, signed in groups of ten over about 14 weeks.`,
    src:"Each connector replays Jira epic INT-7763 (the 2025 Keeta build). Onboarding per group of ten locations: one store-app ticket (15 h, Jira average) and one integration mapping ticket (7 h, Jira average). The market, apps and location count are our scenario.",
    today:{inject:[keeta("c0"),keeta("c1",1),keeta("c2",2)].concat(bt)},auto:{inject:[keeta("c0",0,true),keeta("c1",1,true),keeta("c2",2,true)].concat(bt)},
    autoNote:"With automation, each connector's specification is drafted up front (our assumption)."})}
return {SC,AUTO};}
if(typeof module!=='undefined')module.exports=SCENEDEFS;
