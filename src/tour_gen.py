import json,re,subprocess,soundfile as sf,numpy as np,sys
from kokoro_onnx import Kokoro
k=Kokoro("kokoro.onnx","voices.bin");sr0=24000
T=json.load(open('/tmp/claude-0/ex/tour.json'));out=sys.argv[1];dur=[]
def prep(t):return t.replace("%"," percent").replace("’","'")
for i,st in enumerate(T):
    parts=[x.strip() for x in re.split(r'(?<=[.!?])\s+',prep(st['s'])) if x.strip()];segs=[np.zeros(int(sr0*.15))]
    for p in parts:
        a,sr=k.create(p,voice="af_heart",speed=0.97,lang="en-us");segs.append(a);segs.append(np.zeros(int(sr*.32)))
    a=np.concatenate(segs).astype(np.float32);sf.write('/tmp/claude-0/tts/tour.wav',a,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/claude-0/tts/tour.wav','-ac','1','-ar','24000','-b:a','40k',f'{out}/{i:02d}.mp3'],check=True)
    dur.append(round(len(a)/sr,1));print(i,dur[-1],flush=True)
print("DONE",sum(dur))
