import json,math,statistics as S
from scipy import stats as sp
R=json.load(open('results2.json'));ST=["Integrations","GC3","Store apps","Support","Other"]
def ci(xs):
    xs=[x for x in xs if x is not None];m=S.mean(xs);sd=S.stdev(xs);n=len(xs);h=sp.t.ppf(.975,n-1)*sd/math.sqrt(n);return dict(mean=m,sd=sd,lo=m-h,hi=m+h,n=n)
def welch(a,b):
    a=[x for x in a if x is not None];b=[x for x in b if x is not None];t=sp.ttest_ind(a,b,equal_var=False);sa,sb=S.stdev(a),S.stdev(b)
    return dict(p=float(t.pvalue),d=(S.mean(a)-S.mean(b))/math.sqrt((sa*sa+sb*sb)/2))
P=R['plans'];base=P['today'];pk={}
for k,runs in P.items():
    saved=[b['reqDays']-r['reqDays'] for b,r in zip(base,runs)]
    o=dict(saved=ci(saved),reqDays=ci([r['reqDays'] for r in runs]),n=ci([r['n'] for r in runs]))
    for s in ST:
        o[s]=dict(m1=ci([r['team'][s]['m1'] for r in runs]),m2=ci([r['team'][s]['m2'] for r in runs]),p90=ci([r['team'][s]['p90'] for r in runs]),hrs=ci([r['team'][s]['hrs'] for r in runs]),revWait=ci([r['team'][s]['revWait'] for r in runs]))
    # worst team during first 90 days vs today
    o['worst']=max(((o[s]['m1']['mean']/pk_t if (pk_t:=S.mean([b['team'][s]['m1'] for b in base])) else 0),s) for s in ST)
    o['hrsTot']=sum(o[s]['hrs']['mean'] for s in ST)
    o['wk']={w:S.mean([r['wk'][w] for r in runs if r['wk'].get(w) is not None]) for w in runs[0]['wk']}
    if k!='today':o['vsToday']=welch([b['reqDays'] for b in base],[r['reqDays'] for r in runs])
    pk[k]=o
order=sorted([k for k in pk if k!='today'],key=lambda k:-pk[k]['saved']['mean'])
print('PLAN saved request-days (all teams, requests created wk14-34) | Int m1 m2 | worst team 90d ratio | eng hrs/wk')
for k in ['today']+order:
    o=pk[k];print(f"{k:20s} saved {o['saved']['mean']:8.0f} [{o['saved']['lo']:.0f},{o['saved']['hi']:.0f}]  Int {o['Integrations']['m1']['mean']:.2f}/{o['Integrations']['m2']['mean']:.2f}  GC3 {o['GC3']['m1']['mean']:.2f} SA {o['Store apps']['m1']['mean']:.2f} Oth {o['Other']['m1']['mean']:.2f}  worst {o['worst'][0]:.2f} {o['worst'][1]}  hrs {o['hrsTot']:.0f} revW {o['Integrations']['revWait']['mean']:.2f}")
E=R['exp'];ek={}
for k,runs in E.items():
    o={}
    for s in ST:
        o[s]=dict(med=ci([r['team'][s]['med'] for r in runs]),p90=ci([r['team'][s]['p90'] for r in runs]),hrs=ci([r['team'][s]['hrs'] for r in runs]),rework=S.mean([r['team'][s]['rework'] for r in runs]),
                  share={g:S.mean([r['team'][s]['share'].get(g,0) for r in runs]) for g in ['dev','review','qa','partner']})
        if k!='base':o[s]['vsBase']=welch([r['team'][s]['med'] for r in E['base']],[r['team'][s]['med'] for r in runs])
        if k!='full':o[s]['vsFull']=welch([r['team'][s]['med'] for r in E['full']],[r['team'][s]['med'] for r in runs])
    o['wk']={w:S.mean([r['wk'][w] for r in runs if r['wk'].get(w) is not None]) for w in runs[0]['wk']}
    ek[k]=o
print('\nEXP  median days per team (Int, GC3, SA, Sup, Oth) | Int p90 | Int wait shares')
for k,o in ek.items():
    print(f"{k:14s}",' '.join(f"{o[s]['med']['mean']:6.2f}" for s in ST),f"| p90 {o['Integrations']['p90']['mean']:6.1f} |",{g:round(v,2) for g,v in o['Integrations']['share'].items()},'p/full %.2g'%o['Integrations'].get('vsFull',{}).get('p',0))
print('pools',R['pools'])
for k in ['full','outage','trust']:print(k,{w:round(v,2) for w,v in ek[k]['wk'].items()})
json.dump(dict(plans=pk,order=order,exp=ek,pools=R['pools'],reps=R['reps']),open('stats2.json','w'))
