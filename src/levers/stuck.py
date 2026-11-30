import json,math,statistics as S
from scipy import stats as sp
R=json.load(open('stuck_runs.json'));RT=R['rate'];P=R['runs']['plan'];ST=["Integrations","GC3","Store apps","Support","Other"]
def ci(xs):m=S.mean(xs);h=sp.t.ppf(.975,len(xs)-1)*S.stdev(xs)/math.sqrt(len(xs));return dict(mean=m,lo=m-h,hi=m+h)
out={'rate':RT,'reps':R['reps'],'plan':{s:S.mean([r['m1'][s] for r in P]) for s in ST},'today':{s:S.mean([r['m1'][s] for r in R['runs']['today']]) for s in ST},'rows':{}}
for k,runs in R['runs'].items():
    if k=='plan':continue
    dI=[r['m1']['Integrations']-p['m1']['Integrations'] for r,p in zip(runs,P)]
    dRD=[r['reqDays']-p['reqDays'] for r,p in zip(runs,P)]
    dH=[r['hrs']-p['hrs'] for r,p in zip(runs,P)]
    team={s:S.mean([r['m1'][s]-p['m1'][s] for r,p in zip(runs,P)]) for s in ST}
    hit=[s for s in ST if team[s]>max(.25,.1*out['plan'][s])]
    o=dict(dInt=ci(dI),pInt=float(sp.ttest_rel([r['m1']['Integrations'] for r in runs],[p['m1']['Integrations'] for p in P]).pvalue),
      dReqDays=ci(dRD),dHrs=ci(dH),cost=S.mean(dH)*RT,team=team,hit=hit,m1={s:S.mean([r['m1'][s] for r in runs]) for s in ST})
    out['rows'][k]=o
    print(f"{k:10s} dInt {o['dInt']['mean']:+.2f} p={o['pInt']:.2g}  reqDays {o['dReqDays']['mean']:+8.0f}  hrs {o['dHrs']['mean']:+7.0f} cost ${o['cost']:+8.0f}  hit {hit}  team {{{', '.join(f'{s[:5]}:{v:+.2f}' for s,v in team.items())}}}")
print('plan',{s:round(v,2) for s,v in out['plan'].items()});print('today',{s:round(v,2) for s,v in out['today'].items()})
json.dump(out,open('stuck.json','w'),separators=(',',':'))
