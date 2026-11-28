import json,math,statistics as S
R=json.load(open('results.json'));X=json.load(open('stats.json'));res,cmp=X['res'],X['cmp']
ST=["Integrations","GC3","Store apps","Support","Other"]
r2=lambda v,n=3:round(float(v),n)
P={'reps':R['reps'],'lev':{},'stage':{},'base':{},'hist':{},'dose':[],'bins':R['bins'],'logn':{}}
for k in R['conf']:
    P['lev'][k]={}
    for s in ST:
        means=[r[s]['mean'] for r in R['conf'][k]]
        sh=res[k][s]['share'];ml=S.mean(means)
        P['lev'][k][s]=dict(m=r2(res[k][s]['med']['mean']),sd=r2(res[k][s]['med']['sd']),ci=[r2(x) for x in res[k][s]['med']['ci']],p90=r2(res[k][s]['p90']['mean'],2),rw=r2(res[k][s]['rework']),
          st={g:r2(sh[g]*ml,2) for g in sh},mean=r2(ml,2),
          meds=[r2(r[s]['med'],2) for r in R['conf'][k]] if s=='Integrations' else None)
        if k!='base':
            c=cmp[k][s];P['lev'][k][s].update(diff=r2(c['diff']),dci=[r2(x) for x in c['ci']],pct=r2(c['pct']),p=float('%.2g'%c['p']),d=r2(c['d'],2),t=r2(c['t'],2))
for k in ['base','full','partner']:
    P['hist'][k]={s:R['hist'][k][s] for s in ['Integrations']}
    P['logn'][k]={s:R['lognorm'][k][s] for s in ST}
for d in R['dose']:
    m=S.mean(d['m']);sd=S.stdev(d['m']);n=len(d['m']);P['dose'].append(dict(d=d['d'],m=r2(m),sd=r2(sd),lo=r2(m-2.01*sd/math.sqrt(n)),hi=r2(m+2.01*sd/math.sqrt(n))))
s=json.dumps(P,separators=(',',':')).replace('null','0')
open('pack.json','w').write(s);print(len(s))
print(json.dumps(P['lev']['base']['Integrations']['st']),P['lev']['full']['Integrations']['st'],P['lev']['partner']['Integrations']['st'])
for k in P['lev']: print(k,{s:(P['lev'][k][s]['m'],P['lev'][k][s]['p90'],P['lev'][k][s]['mean']) for s in ST})
