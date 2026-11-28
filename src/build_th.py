import json,os,shutil
sh=open('theatre_shell.html').read()
js=open('theatre.js').read()
for k,f in [('__MODEL__','model.json'),('__KEETA__','keeta.json'),('__SEEDS__','seeds.json'),('__RES__','res.json'),('__STAFF__','staff.json')]:
    js=js.replace(k,open(f).read().strip())
voice={k:'vo/'+k.replace('/','_')+'.mp3' for k in json.load(open('vo_text.json')) if os.path.exists('/tmp/claude-0/sim/vo/'+k.replace('/','_')+'.mp3')}
sh=sh.replace('<script>\n__SIMCORE__','<script>window.VOICE='+json.dumps(voice)+';</script>\n<script>\n__SIMCORE__')
sh=sh.replace('__SIMCORE__',open('simcore2.js').read()).replace('__DEFS__',open('scenedefs.js').read()).replace('__THEATRE__',js)
import os
d='/tmp/claude-0/-home-claude/dfe59767-fac8-5e7d-b372-56d1748361ed/scratchpad/theatre';os.makedirs(d,exist_ok=True)
open(d+'/index.html','w').write(sh);print(len(sh))

vd=d+'/vb';os.makedirs(vd,exist_ok=True)
import base64
B={}
for k in json.load(open('vo_text.json')):
    p='/tmp/claude-0/sim/vo/'+k.replace('/','_')+'.mp3'
    if os.path.exists(p):B.setdefault(k.split('/')[0],{})[k]='data:audio/mpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode()
for sid,m in B.items():json.dump(m,open(vd+'/'+sid+'.json','w'))
print('bundles',len(B),sum(os.path.getsize(vd+'/'+f) for f in os.listdir(vd))//1024,'KB')
print('voice files',len(voice))
