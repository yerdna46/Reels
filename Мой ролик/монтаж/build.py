from pathlib import Path
import json,re,os,sys,subprocess as sp,wave,math,shutil
p=Path(__file__).resolve().parent
r=p.parent
work=Path(os.environ.get('HF_STAGE','/workspace/scratch/hf'))
def read(f):return f.read_text()
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def link(src,name):
 dst=d/name
 if not dst.exists() or not dst.samefile(src):
  if dst.exists():raise ValueError('staged asset changed '+str(dst))
  os.link(src,dst)
def img(name,src):
 link(src,name);return f'<img id="i{len(tags)}" class="pic" src="{name}" alt="">'
def cue(b,w,n=0):
 a=[v[0] for v in b['w'] if w.lower()==re.sub('[^а-яё-]','',v[1].lower())]
 if not a:raise ValueError((b['id'],w))
 return a[n]
scenes={'1':['hook','01','s1','s1','s1','s1','s1','s1','s1','s2','02','s3','s3','03','04','05','06','s4','08','end'],
'2':['10','11','12','13','14','17','s5','18','s6','s6','19','20','s7','s7','end'],
'3':['s7','04','s8','23','24','25','26','s9','27','26','26','s10','s10','s10','s11','s11','30','25','end']}
for part in '123':
 d=work/part;d.mkdir(parents=True,exist_ok=True)
 data=json.loads(read(p/'тайминг'/(part+'.json')))
 tags=[];times=[];cnt=0
 with wave.open(str(p/'речь'/(part+'.wav'))) as f:dur=f.getnframes()/f.getframerate()
 link(p/'речь'/(part+'.wav'),'voice.wav')
 for f in ['OpenSans-CondBold.ttf','OpenSans-ExtraBold.ttf','DejaVuSerifCondensed-Bold.ttf','gsap.min.js']:link(r/'схема'/f,f)
 for j,(b,key) in enumerate(zip(data,scenes[part],strict=True)):
  bid=b['id'];start=b['start'];b['scene']=key
  b['len']=(data[j+1]['start'] if j+1<len(data) else dur)-start
  clips=[(0,key)]
  if bid=='1-B14':clips.append((cue(b,'коврику')-.25,'07'))
  if bid=='1-B16':clips.append((cue(b,'патроны')-.35,'09'))
  if bid=='2-B05':clips.extend([(cue(b,'магазин'),'15'),(cue(b,'магазин')+.2,'17')])
  if bid=='2-B12':clips.append((cue(b,'передаёт')-.55,'21'))
  if bid=='3-B01':clips.append((cue(b,'судья')-.38,'21'))
  if bid=='3-B02':clips.extend([(cue(b,'первой'),'14'),(cue(b,'судьи'),'s7')])
  if bid=='3-B08':clips.append((cue(b,'уступает'),'26'))
  b['shots']=[]
  for k,(local,src) in enumerate(clips):
   length=(clips[k+1][0] if k+1<len(clips) else b['len'])-local
   shot=dict(s=local,d=length,kind=src,repeat=bid=='3-B16');b['shots'].append(shot)
   if not src.isnumeric():continue
   v=r/'клипы'/(src+'-фрагмент.mp4')
   shot['im']='i'+str(len(tags));tags.append(img('K'+src+'.png',r/'кадры'/('К'+src+'.png')))
   if src in ['01','03','07','09','26','27']:
    shot['depth']=[]
    for name in ['d'+src+'.png','b'+src+'.jpg']:
     shot['depth'].append('i'+str(len(tags)));tags.append(img(name,p/'глубина'/name))
   if v.exists() and not(bid=='2-B05' and src=='17'):
    lengthv=float(sp.check_output(['ffprobe','-v','error','-show_entries','stream=duration','-of','csv=p=0',str(v)]))
    lengthv=min(length,lengthv)
    offs={'1-B08':('первым',.4),'1-B13':('заканчивает',.7),'2-B02':('берёт',.35),'2-B04':('встаёт',.5),'2-B05':('бросает',.08),'2-B06':('снова',.28),'2-B11':('первым',.44),'2-B12':('колене',.65),'3-B02':('бросил',.24),'3-B15':('поблагодарил',.48)}
    t0=0
    if bid in offs and src!='21':
     word,lead=offs[bid];t0=max(0,min(length-lengthv,cue(b,word)-local-lead))
    if src=='21':t0=min(length-lengthv,.15)
    if src=='08':t0=min(length-lengthv,.24)
    if src=='25' and bid=='3-B16':t0=.45
    shot.update(v='v'+str(cnt),t0=t0,vd=lengthv)
    for fnum,num in [('a',0),('z',round(lengthv*24)-1)]:
     name=src+fnum+str(num)+'.jpg'
     if not (d/name).exists():sp.run(['ffmpeg','-loglevel','error','-i',str(v),'-vf',f'select=eq(n\\,{num})','-frames:v','1','-q:v','1',str(d/name)],check=True)
     shot[fnum]='i'+str(len(tags));tags.append(f'<img class="pic" id="{shot[fnum]}" src="{name}" alt="">')
    link(v,'V'+src+'.mp4')
    tags.append(f'<div id="wrap{cnt}" class="pic"><video id="v{cnt}" muted playsinline preload="auto" data-start="{start+local+t0:.6f}" data-duration="{lengthv:.6f}" data-track-index="{cnt+2}" src="V{src}.mp4"></video></div>')
    cnt+=1
  at={'1-B01':14.98,'1-B03a':10,'1-B05a':8.72,'1-B05':5.65,'1-B05b':9,'1-B12':5.65,'1-B16':4,'2-B01':2.8,'2-B13':5.16,'2-B05':cue(b,'бросает')+.28 if bid=='2-B05' else 0,'2-B06':7.2,'2-B07':3.3,'2-B12':9.2,'3-B01':2.37,'3-B02':9.6,'3-B06':2.2,'3-B06a':6.65,'3-B10a':6.92,'3-B11':7.75,'3-B12':7.34,'3-B15':6.2}.get(bid,b['dt']*.62)
  if key=='end':at=b['dt']+.4
  times.append(round(start+at,3))
 (d/'stills.txt').write_text(','.join(map(str,times)))
 (d/'data.json').write_text(js(data))
 frame=read(r/'схема'/'frame.js').split('const playhead=')[0]
 frame=frame.replace('const {list,end}=schedule(variant,window.wordTimes||{})','const {list,end}=schedule(variant,window.wordTimes||{})').replace('hud+=strip(337,cap,45,462,694)','hud+=strip(338,cap,43,464,766)').replace('strip(851,cap,78,id==="range"?441:243,540)','strip(851,cap,72,id==="range"?441:243,460)')
 frame=frame[:frame.index(' if(!title){')]+' svg.innerHTML=body+hud\n}\n'
 frame=frame.replace('if(!b)return c[k]',"if(!b)return c[k]+(k==='width'?c.width*.06*u:0)").replace('hud+=podium(id,u)','hud+=at(455,830,1,at(-455,-830+15*(1-smooth(u)),1,podium(id,u)))')
 html=read(p/'base.html').replace('@DUR@',str(dur)).replace('@MEDIA@',''.join(tags)).replace('@DATA@',js(data)).replace('@PART@',part).replace('@HOOK@','\n'.join(read(r/'схема'/x) for x in ['profile.js','world.js','scenes.js'])+'\n'+frame).replace('@BODY@',read(p/'motion.js'))
 (d/'index.html').write_text(html)
 print(part,dur,times)
