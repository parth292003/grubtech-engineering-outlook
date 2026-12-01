"""Per-run data for the simulation explorer -> explore.json (embedded as window.__EX)."""
import json
R=json.load(open('results2.json'));K=json.load(open('stuck_runs.json'));ST=["Integrations","GC3","Store apps","Support","Other"]
r1=lambda v:None if v is None else round(v,2)
G=[]
# roll-out plans (seeds 5000+r; reference = today plan, same seed)
NAMES={'bigbang':'Everything, everywhere at once','overloaded_first':'Overloaded teams first','drafting_first':'Factory drafting first','flow_by_team':'Free time everywhere, then team by team','integrations_first':'Integrations first','pilot_then_all':'Half-strength pilot, then all','time_first':'Coordination and triage first','tests_first':'Tests and QA first'}
def plan_run(x):return dict(t=[r1(x['team'][s]['m1']) for s in ST],w=[r1(x['wk'][str(w)]) for w in range(12,34)])
G.append(dict(id='plans',name='Roll-out plans',metric='first 90 days after go-live',wk0=12,ref={'name':'No factory (today)','runs':[plan_run(x) for x in R['plans']['today']]},
  items=[dict(id=k,name=v,runs=[plan_run(x) for x in R['plans'][k]]) for k,v in NAMES.items()]))
def exp_run(x):return dict(t=[r1(x['team'][s]['med']) for s in ST],p90=r1(x['team']['Integrations']['p90']),w=[r1(x['wk'][str(w)]) for w in range(12,30)])
RISK=[('full','Full factory, as planned',None),('halfStrength','Factory only half as good',None),('trust','Approvers triple-check for 12 weeks','fac_trust'),('rework15','Factory work loops back 1.5× as often',None),('rework2','… twice as often',None),('rework3','… three times as often',None),('outage','Factory down for two weeks','fac_down'),('surge','Support surge, three times the incidents',None),('pessimistic','Everything at once, and slower partners',None)]
G.append(dict(id='risks',name='What can go wrong',metric='weeks 0 to 16 after go-live',wk0=12,ref={'name':'No factory (today)','runs':[exp_run(x) for x in R['exp']['base']]},
  items=[dict(id=k,name=n,film=f,runs=[exp_run(x) for x in R['exp'][k]]) for k,n,f in RISK]))
BOT=[('grow15','1.5× today\'s work, with the factory',None),('grow2','2× today\'s work, with the factory',None),('grow3','3× today\'s work, with the factory',None),('grow4','4× today\'s work, with the factory',None),('rev1','One approver a team','fac_approvers'),('rev2','Two approvers a team',None),('rev3','Three approvers a team',None),('rev2_grow2','Two approvers a team, twice the work',None),('partner05','Partners twice as fast',None),('partner2','Partners twice as slow','fac_partner'),('finish','Finish before you start, with the factory',None),('finish_today','Finish before you start, no factory',None)]
G.append(dict(id='bottle',name='Bottlenecks and fixes',metric='weeks 0 to 16 after go-live',wk0=12,ref={'name':'No factory (today)','runs':[exp_run(x) for x in R['exp']['base']]},
  items=[dict(id=k,name=n,film=f,runs=[exp_run(x) for x in R['exp'][k]]) for k,n,f in BOT]))
RATE=K['rate'];P=K['runs']['plan']
def st_run(x,p):return dict(t=[r1(x['m1'][s]) for s in ST],cost=round((x['hrs']-p['hrs'])*RATE),rd=round(x['reqDays']-p['reqDays']))
STK=[('plan','The plan, nothing stuck'),('slip','A stage slips six weeks'),('down','The factory goes down mid-roll-out'),('partner','A partner drags its feet on certification'),('approvers','Approvers aren\'t named in time'),('trust','Engineers don\'t trust the factory'),('rework','Factory work keeps coming back'),('leads','Two senior leads leave at go-live'),('surge','An incident surge mid-roll-out')]
G.append(dict(id='stuck',name='If the roll-out gets stuck',metric='first 90 days, "overloaded teams first" plan',ref={'name':'No factory (today)','runs':[st_run(x,p) for x,p in zip(K['runs']['today'],P)]},
  items=[dict(id=k,name=n,film={'down':'fac_down','partner':'fac_partner','approvers':'fac_approvers','trust':'fac_trust'}.get(k),runs=[st_run(x,p) for x,p in zip(K['runs'][k],P)]) for k,n in STK]))
json.dump(dict(teams=ST,groups=G),open('explore.json','w'),separators=(',',':'))
import os;print(os.path.getsize('explore.json'))
