import json,statistics as S
from scipy import stats as sp
R=json.load(open('results2.json'));X=json.load(open('stats2.json'));ST=["Integrations","GC3","Store apps","Support","Other"]
P=R['plans'];T=P['today']
def wk(k,w):return S.mean([r['wk'][str(w)] for r in P[k] if r['wk'].get(str(w)) is not None])
W90=range(14,27)
def ben90(k):return [S.mean([t['wk'][str(w)]-r['wk'][str(w)] for w in W90]) for t,r in zip(T,P[k])]
bb=S.mean(ben90('bigbang'))
NAMES={'bigbang':('Everything, everywhere at once','All levers in all teams from week 1.'),
 'overloaded_first':('Overloaded teams first','Whole flow in store apps and platform first, integrations at week 6, GC3 and support at week 12.'),
 'drafting_first':('Factory drafting first','Factory writes spec and code in all teams first; automated QA at week 6; review, coordination and support at week 12.'),
 'flow_by_team':('Free time everywhere, then team by team','Coordination time freed in all teams at once; whole flow in integrations, then store apps and platform, then GC3.'),
 'integrations_first':('Integrations first','Whole flow in integrations first, GC3 at week 6, everyone else at week 12.'),
 'pilot_then_all':('Half-strength pilot, then all','Integrations at half strength for six weeks, then the full factory everywhere.'),
 'time_first':('Coordination and triage first','Free coordination time and automate support triage first; QA and review at week 6; drafting at week 12.'),
 'tests_first':('Tests and QA first','Automated QA first, automated review at week 6, factory drafting at week 12.')}
plans=[]
for k in NAMES:
    b90=ben90(k);sv=X['plans'][k]['saved']
    plans.append(dict(id=k,name=NAMES[k][0],desc=NAMES[k][1],share90=S.mean(b90)/bb,share6=sv['mean']/X['plans']['bigbang']['saved']['mean'],
      wk=[round(wk(k,w),2) for w in range(12,34)],m1={s:round(X['plans'][k][s]['m1']['mean'],2) for s in ST},b90=b90))
plans.sort(key=lambda p:-p['share90'])
for i in range(len(plans)-1):plans[i+1]['pPrev']=float(sp.ttest_rel(plans[i]['b90'],plans[i+1]['b90']).pvalue)
for p in plans:del p['b90']
today=dict(wk=[round(wk('today',w),2) for w in range(12,34)],m1={s:round(X['plans']['today'][s]['m1']['mean'],2) for s in ST})
E=X['exp']
def g(k,s='Integrations',m='med'):return round(E[k][s][m]['mean'],2)
out=dict(reps=R['reps'],plans=plans,today=today,
 spill=json.load(open('spill.json')),
 waits={k:{g_:round(v,3) for g_,v in E[k]['Integrations']['share'].items()} for k in ['base','full','partner05','partner2']},
 growth=dict(today={m:{s:g(k,s) for s in ST} for m,k in [(1,'base'),(1.25,'grow125_today'),(1.5,'grow15_today')]},
             factory={m:{s:g(k,s) for s in ST} for m,k in [(1,'full'),(1.5,'grow15'),(2,'grow2'),(2.5,'grow25'),(3,'grow3'),(4,'grow4')]}),
 reviewers=dict(pools=R['pools'],r={k:dict(Int=g(k),p90=g(k,m='p90'),p=E[k]['Integrations'].get('vsFull',{}).get('p'),rev=round(E[k]['Integrations']['share']['review'],3),all={s:g(k,s) for s in ST}) for k in ['rev1','rev2','rev3','revAll','rev2_grow2','revAll_grow2','full']}),
 partner={k:dict(med=g(k),p90=g(k,m='p90'),share=round(E[k]['Integrations']['share']['partner'],2)) for k in ['partner05','full','partner15','partner2']},
 risks={k:dict(Int=g(k),p90=g(k,m='p90'),all={s:g(k,s) for s in ST},vsBase=E[k]['Integrations'].get('vsBase',{}).get('p'),vsFull=E[k]['Integrations'].get('vsFull',{}).get('p')) for k in ['base','full','halfStrength','trust','rework15','rework2','rework3','outage','surge_today','surge','pessimistic']},
 outageWk={k:{w:round(v,2) for w,v in E[k]['wk'].items()} for k in ['full','outage','trust']},
 ops={k:dict(Int=g(k),p90=g(k,m='p90'),all={s:g(k,s) for s in ST},vsBase=E[k]['Integrations'].get('vsBase',{}).get('p'),vsFull=E[k]['Integrations'].get('vsFull',{}).get('p'),dev=round(E[k]['Integrations']['share']['dev'],2)) for k in ['base','finish_today','full','finish','partner05','finish_partner']})
json.dump(out,open('pack2.json','w'),separators=(',',':'))
for p in plans:print(f"{p['name']:42s} 90d {p['share90']*100:5.1f}%  6mo {p['share6']*100:5.1f}%  p {p.get('pPrev',0):.2g}  m1 {p['m1']}")
print(len(json.dumps(out)))
