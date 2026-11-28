import json,math,statistics as S
from scipy import stats as sp
R=json.load(open('results.json'))
ST=["Integrations","GC3","Store apps","Support","Other"]
def summ(xs):
    m=S.mean(xs);sd=S.stdev(xs);n=len(xs);t=sp.t.ppf(.975,n-1);return dict(mean=m,sd=sd,n=n,ci=[m-t*sd/math.sqrt(n),m+t*sd/math.sqrt(n)])
res={}
for k,runs in R['conf'].items():
    res[k]={}
    for s in ST:
        med=[r[s]['med'] for r in runs]; p90=[r[s]['p90'] for r in runs]; rw=[r[s]['rework'] for r in runs]
        sh={g:S.mean([r[s]['share'][g] for r in runs]) for g in runs[0][s]['share']}
        res[k][s]=dict(med=summ(med),p90=summ(p90),rework=S.mean(rw),share=sh,hrs=S.mean([r[s]['hrs'] for r in runs]),
                       shapiro=sp.shapiro(med).pvalue)
# comparisons vs base on Integrations median
cmp={}
for k in R['conf']:
    if k=='base':continue
    cmp[k]={}
    for s in ST:
        a=[r[s]['med'] for r in R['conf']['base']];b=[r[s]['med'] for r in R['conf'][k]]
        t=sp.ttest_ind(a,b,equal_var=False);ma,mb=S.mean(a),S.mean(b);sa,sb=S.stdev(a),S.stdev(b)
        d=(ma-mb)/math.sqrt((sa*sa+sb*sb)/2);se=math.sqrt(sa*sa/len(a)+sb*sb/len(b))
        cmp[k][s]=dict(diff=ma-mb,ci=[ma-mb-1.96*se,ma-mb+1.96*se],pct=(ma-mb)/ma,t=t.statistic,p=t.pvalue,d=d)
for k in cmp:
    print(k, {s:(round(cmp[k][s]['diff'],2),round(cmp[k][s]['pct']*100),'p=%.1e'%cmp[k][s]['p'],'d=%.1f'%cmp[k][s]['d']) for s in ST})
for k in res: print(k,'Int med %.2f±%.2f p90 %.2f rework %.3f'%(res[k]['Integrations']['med']['mean'],res[k]['Integrations']['med']['sd'],res[k]['Integrations']['p90']['mean'],res[k]['Integrations']['rework']), {g:round(v,3) for g,v in res[k]['Integrations']['share'].items()}, 'shapiro %.2f'%res[k]['Integrations']['shapiro'])
for s in ST: print(s, 'base med %.2f sd %.2f p90 %.2f ratio %.1f rework %.3f'%(res['base'][s]['med']['mean'],res['base'][s]['med']['sd'],res['base'][s]['p90']['mean'],res['base'][s]['p90']['mean']/res['base'][s]['med']['mean'],res['base'][s]['rework']), {g:round(v,3) for g,v in res['base'][s]['share'].items()})
for d in R['dose']: print(d['d'], summ(d['m']))
print(R['lognorm']['base'])
json.dump(dict(res=res,cmp=cmp),open('stats.json','w'))
