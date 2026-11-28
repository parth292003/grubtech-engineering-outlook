import json,math,re
m=json.load(open('model.json'));D=json.load(open('/tmp/claude-0/-home-claude/dfe59767-fac8-5e7d-b372-56d1748361ed/scratchpad/ceo/scenes.json'))
C=D['meta']['capacity']
def grp(t):
    if re.search(r'Product|Project|Delivery|Business Analyst|Designer',t):return 'prod'
    if 'App Support' in t:return 'sup'
    if 'QA' in t or 'Quality' in t:return 'qa'
    if re.search(r'Architect|Technical Lead',t):return 'lead'
    return 'eng'
mix={'dev':.32,'review':.27,'qa':.41}
out={}
for s in ['Integrations','GC3','Store apps','Support','Other']:
    h=D['autoBase']['hours'][s][10:];load=sum(h)/len(h)/C[s]
    ht=D['base']['hours'][s][8:];lt=sum(ht)/len(ht)/C[s]
    ppl=[(i,p['title'],grp(p['title'])) for i,p in enumerate(m['people']) if p['z']==s]
    tech=[x for x in ppl if x[2]!='prod']
    N=max(1,math.ceil(len(tech)*load/.8))
    out[s]=dict(load=round(load*100),loadToday=round(lt*100),tech=len(tech),prod=len(ppl)-len(tech),N=N)
    print(s,out[s],[x[1] for x in ppl if x[2]=='prod'])
json.dump(out,open('core.json','w'))
def sen(t):
    r=0
    if 'Architect' in t:r+=3
    if t.startswith('Sr '):r+=2
    elif t.startswith('Assoc '):r+=0
    else:r+=1
    if 'Lead' in t and 'QA' in t:r+=1
    if 'part-time' in t:r-=5
    return r
staff={};core=[];free=[]
for s,o in out.items():
    ppl=[(i,p['title'],grp(p['title'])) for i,p in enumerate(m['people']) if p['z']==s]
    N=o['N']
    if s=='Support':need={'sup':1}
    else:
        rv=max(1,round(N*.27));qa=max(1,round(N*.41));need={'lead':rv,'qa':qa,'eng':N-rv-qa}
    pick=[]
    pools={g:sorted([x for x in ppl if x[2]==g],key=lambda x:-sen(x[1])) for g in ['lead','eng','qa','sup']}
    roles={}
    for g,k in need.items():
        for _ in range(k):
            src=pools[g] or (pools['lead'] if g!='lead' else pools['eng']) or pools['qa']
            x=src.pop(0);pick.append(x[0]);role={'lead':'Review and approve','eng':'Build with the factory','qa':'Test and release','sup':'Support'}[g]
            roles.setdefault(role,[]).append(x[1])
    tech=[x for x in ppl if x[2]!='prod'];fr=[x[0] for x in tech if x[0] not in pick]
    core+=pick;free+=fr
    staff[s]=dict(o,roles=roles,freeTitles=[x[1] for x in tech if x[0] not in pick],prodTitles=[x[1] for x in ppl if x[2]=='prod'])
    print(s,N,roles,len(fr))
json.dump({'staff':staff,'core':core,'free':free},open('staff.json','w'))
print(len(core),len(free))
