from pathlib import Path
import numpy as np,subprocess as sp,json,re
p=Path(__file__).resolve().parent
r=p.parent
temp=r.parents[1]/'scratch'/'voice';temp.mkdir(parents=True,exist_ok=True)
def run(args,x=None):
 return sp.run(['ffmpeg','-hide_banner','-nostats']+args,input=x,stdout=sp.PIPE,stderr=sp.PIPE,check=True)
raw=['-ar','48000','-ac','1','-f','f32le']
def lufs(x):
 z=run(raw+['-i','-','-af','loudnorm=I=-16:TP=-2:LRA=9:print_format=json','-f','null','-'],x.tobytes())
 return json.loads(re.search(r'{[^{}]+}',z.stderr.decode()).group())
meta={}
for f in sorted([*(r/'голос').glob('?-B*.mp3'),p/'речь'/'1-B01.wav']):
 b=f.stem
 x=np.frombuffer(run(['-i',str(f)]+raw+['-']).stdout,'f')
 a=np.where(np.mean(np.pad(x*x,(0,(-len(x))%480)).reshape(-1,480),axis=1)>1e-4)[0]
 l=max(0,int(a[0])-10)*480;h=min(len(x),int(a[-1]+11)*480)
 y=np.frombuffer(run(raw+['-i','-','-af','atempo=1.1']+raw+['-'],x[l:h].tobytes()).stdout,'f').copy()
 meter=lufs(y);y*=10**((-16-float(meter['input_i']))/20)
 y[:160]*=np.linspace(0,1,160);y[-160:]*=np.linspace(1,0,160)
 y.tofile(temp/(b+'.raw'))
 meta[b]=dict(trim=l/48000,dt=len(y)/48000,scale=len(y)/(h-l),first=(a[0]*480-l)/48000/1.1,last=max(0,(h-(a[-1]+1)*480)/48000/1.1),lufs=-16)
 print(b,len(y)/48000,flush=True)
for i in '123':
 pos=0;out=[];prev=0
 for b,m in sorted(meta.items()):
  if b[0]!=i:continue
  # The pauses include the preserved handles on both sides.
  gap=round(48000*(.45-prev-m['first'])) if out else 0
  out.extend([np.zeros(gap,'f'),np.fromfile(temp/(b+'.raw'),'f')])
  pos+=gap;m['start']=pos/48000;pos+=len(out[-1]);prev=m['last']
 out.append(np.zeros(round((3-prev)*48000),'f'))
 x=np.concatenate(out);y=x*10**((-14-float(lufs(x)['input_i']))/20)
 for n in range(3):
  z=np.frombuffer(run(raw+['-i','-','-af','aresample=192000,alimiter=limit=0.808:attack=5:release=90:level=0:latency=1,aresample=48000']+raw+['-'],y.tobytes()).stdout,'f')
  met=lufs(z)
  if abs(float(met['input_i'])+14)<.08:break
  y*=10**((-14-float(met['input_i']))/20)
 print(i,met,flush=True)
 run(['-y']+raw+['-i','-','-c:a','pcm_s16le',str(p/'речь'/f'{i}.wav')],z.tobytes())
(p/'блоки.json').write_text(json.dumps(meta,indent=1,default=float))
